const PDFDocument = require('pdfkit');

// =====================================================================
// planEstudioExport.js — Constancia en PDF del plan de estudio de una
// sesión atendida (HU-040 / RF asociado).
//
// Igual que reportesExport.js: la función escribe directamente sobre el
// `res` de Express (stream), fija los headers de descarga y vuelca el
// archivo. El controlador solo valida y trae los datos del plan.
// =====================================================================

const CONTACTO_TELEFONO = process.env.EDUCONNECT_CONTACT_PHONE || '+502 0000-0000';

/** Fecha de emisión legible ('YYYY-MM-DD'). */
const fechaEmision = () => new Date().toISOString().slice(0, 10);

const nombreArchivo = (sesionId) => `constancia_plan_estudio_sesion_${sesionId}.pdf`;

const COLUMNAS_RECURSOS = [
  { key: 'nombre', label: 'Recurso', w: 170 },
  { key: 'tipo', label: 'Tipo', w: 70 },
  { key: 'descripcion', label: 'Descripción de uso', w: 283 },
];
const FILA_ALTURA = 20;

/**
 * Genera y transmite la constancia en PDF del plan de estudio.
 * @param {import('express').Response} res
 * @param {{
 *   sesion_id: number,
 *   fecha: string,
 *   tutor: { nombre_completo: string, especialidad: string, numero_identificacion: string },
 *   dificultades: string,
 *   recursos: Array<{ nombre: string, tipo: string, descripcion: string }>
 * }} plan
 */
const escribirConstanciaPdf = (res, plan) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo(plan.sesion_id)}"`);
  doc.pipe(res);

  const x0 = doc.page.margins.left;
  const anchoUtil = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  // --- Encabezado ---
  doc.font('Helvetica-Bold').fontSize(18).text('EduConnect', x0, doc.page.margins.top);
  doc.font('Helvetica').fontSize(10).fillColor('#555555')
    .text('Constancia de Plan de Estudio')
    .text(`Fecha de emisión: ${fechaEmision()}`)
    .text(`Contacto: ${CONTACTO_TELEFONO}`);
  doc.fillColor('#000000').moveDown(1);
  doc.moveTo(x0, doc.y).lineTo(x0 + anchoUtil, doc.y).strokeColor('#cccccc').stroke();
  doc.moveDown(1);

  // --- Cuerpo: datos de la sesión y dificultades identificadas ---
  doc.font('Helvetica-Bold').fontSize(12).text('Sesión de tutoría');
  doc.font('Helvetica').fontSize(10)
    .text(`Fecha de la sesión: ${plan.fecha}`)
    .text(`Tutor: ${plan.tutor.nombre_completo} — ${plan.tutor.especialidad}`);
  doc.moveDown(1);

  doc.font('Helvetica-Bold').fontSize(12).text('Dificultades identificadas');
  doc.font('Helvetica').fontSize(10).text(plan.dificultades, { align: 'justify' });
  doc.moveDown(1);

  // --- Tabla de recursos recomendados ---
  doc.font('Helvetica-Bold').fontSize(12).text('Recursos recomendados');
  doc.moveDown(0.3);

  const anchoTabla = COLUMNAS_RECURSOS.reduce((total, c) => total + c.w, 0);

  const dibujarEncabezadoTabla = () => {
    const y = doc.y;
    doc.rect(x0, y, anchoTabla, FILA_ALTURA).fill('#e9ecef');
    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(9);
    let x = x0;
    COLUMNAS_RECURSOS.forEach((c) => {
      doc.text(c.label, x + 4, y + 5, { width: c.w - 8, ellipsis: true, lineBreak: false });
      x += c.w;
    });
    doc.font('Helvetica').fontSize(9);
    doc.y = y + FILA_ALTURA;
  };

  const limiteInferior = () => doc.page.height - doc.page.margins.bottom;

  dibujarEncabezadoTabla();

  plan.recursos.forEach((r, i) => {
    if (doc.y + FILA_ALTURA > limiteInferior()) {
      doc.addPage();
      dibujarEncabezadoTabla();
    }
    const y = doc.y;
    if (i % 2 === 1) {
      doc.rect(x0, y, anchoTabla, FILA_ALTURA).fill('#f5f5f5');
    }
    doc.fillColor('#000000');
    let x = x0;
    COLUMNAS_RECURSOS.forEach((c) => {
      doc.text(String(r[c.key] ?? ''), x + 4, y + 5, {
        width: c.w - 8,
        height: FILA_ALTURA - 6,
        ellipsis: true,
        lineBreak: false,
      });
      x += c.w;
    });
    doc.y = y + FILA_ALTURA;
  });

  // --- Pie: firma / sello del tutor ---
  if (doc.y + 70 > limiteInferior()) {
    doc.addPage();
  }
  doc.moveDown(3);
  const yFirma = doc.y;
  doc.moveTo(x0, yFirma).lineTo(x0 + 220, yFirma).strokeColor('#000000').stroke();
  doc.font('Helvetica-Bold').fontSize(10).text(plan.tutor.nombre_completo, x0, yFirma + 4);
  doc.font('Helvetica').fontSize(9)
    .text(plan.tutor.especialidad)
    .text(`No. identificación: ${plan.tutor.numero_identificacion}`);

  doc.end();
};

module.exports = { escribirConstanciaPdf };
