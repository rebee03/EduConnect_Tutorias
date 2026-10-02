const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// =====================================================================
// reportesExport.js — Generación de los archivos de exportación del
// listado de sesiones (HU-021 / RF-024).
//
// Cada función escribe directamente sobre el `res` de Express (stream):
// fija los headers de descarga y vuelca el archivo. No devuelve nada.
// El controlador solo se encarga de validar el rango y traer los datos.
// =====================================================================

const ETIQUETA_ESTADO = {
  pendiente: 'Pendiente',
  atendida: 'Atendida',
  cancelada_tutor: 'Cancelada (tutor)',
  cancelada_estudiante: 'Cancelada (estudiante)',
};

const etiquetaEstado = (estado) => ETIQUETA_ESTADO[estado] || estado;

/** Marca de tiempo legible para el pie de página ('YYYY-MM-DD HH:MI:SS'). */
const ahora = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

/** Nombre del archivo según el rango: incluye el tramo o 'historico'. */
const nombreArchivo = (ext, { desde, hasta }) => {
  const tramo = desde || hasta ? `_${desde || 'inicio'}_a_${hasta || 'hoy'}` : '_historico';
  return `sesiones${tramo}.${ext}`;
};

/** Texto del rango para el encabezado del documento. */
const subtituloRango = ({ desde, hasta }) => {
  if (!desde && !hasta) return 'Rango: histórico completo';
  return `Rango: ${desde || 'inicio'} — ${hasta || 'hoy'}`;
};

// ---------------------------------------------------------------------
// Excel (.xlsx)
// ---------------------------------------------------------------------
const escribirExcel = async (res, { rango, sesiones }) => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'EduConnect';
  wb.created = new Date();

  const ws = wb.addWorksheet('Sesiones');

  ws.mergeCells('A1:H1');
  ws.getCell('A1').value = 'EduConnect — Listado de sesiones';
  ws.getCell('A1').font = { bold: true, size: 14 };

  ws.mergeCells('A2:H2');
  ws.getCell('A2').value = subtituloRango(rango);

  ws.mergeCells('A3:H3');
  ws.getCell('A3').value = `Generado: ${ahora()}  ·  ${sesiones.length} sesiones`;

  const encabezado = ws.addRow(['#', 'Fecha', 'Hora', 'Materia', 'Estudiante', 'Tutor', 'Estado', 'Resumen']);
  encabezado.font = { bold: true };
  encabezado.eachCell((celda) => {
    celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9ECEF' } };
  });

  sesiones.forEach((s) => {
    ws.addRow([s.id, s.fecha, s.hora, s.materia, s.estudiante, s.tutor, etiquetaEstado(s.estado), s.resumen]);
  });

  [6, 12, 8, 18, 26, 26, 22, 70].forEach((ancho, i) => {
    ws.getColumn(i + 1).width = ancho;
  });
  ws.views = [{ state: 'frozen', ySplit: 4 }];

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo('xlsx', rango)}"`);

  await wb.xlsx.write(res);
  res.end();
};

// ---------------------------------------------------------------------
// PDF (.pdf) — tabla dibujada a mano (pdfkit no trae componente de tabla)
// ---------------------------------------------------------------------
const COLUMNAS_PDF = [
  { key: 'id', label: '#', w: 26 },
  { key: 'fecha', label: 'Fecha', w: 58 },
  { key: 'hora', label: 'Hora', w: 34 },
  { key: 'materia', label: 'Materia', w: 80 },
  { key: 'estudiante', label: 'Estudiante', w: 108 },
  { key: 'tutor', label: 'Tutor', w: 108 },
  { key: 'estado', label: 'Estado', w: 96 },
  { key: 'resumen', label: 'Resumen', w: 152 },
];
const FILA_ALTURA = 16;

const escribirPdf = (res, { rango, sesiones }) => {
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 36 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo('pdf', rango)}"`);
  doc.pipe(res);

  const x0 = doc.page.margins.left;
  const anchoTabla = COLUMNAS_PDF.reduce((total, c) => total + c.w, 0);

  doc.font('Helvetica-Bold').fontSize(15)
    .text('EduConnect — Listado de sesiones', x0, doc.page.margins.top);
  doc.font('Helvetica').fontSize(9).fillColor('#555555')
    .text(subtituloRango(rango))
    .text(`Generado: ${ahora()}  ·  ${sesiones.length} sesiones`);
  doc.fillColor('#000000').moveDown(0.5);

  const dibujarEncabezado = () => {
    const y = doc.y;
    doc.rect(x0, y, anchoTabla, FILA_ALTURA).fill('#e9ecef');
    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(8);
    let x = x0;
    COLUMNAS_PDF.forEach((c) => {
      doc.text(c.label, x + 3, y + 4, { width: c.w - 6, ellipsis: true, lineBreak: false });
      x += c.w;
    });
    doc.font('Helvetica').fontSize(8);
    doc.y = y + FILA_ALTURA;
  };

  const limiteInferior = () => doc.page.height - doc.page.margins.bottom;

  dibujarEncabezado();

  sesiones.forEach((s, i) => {
    if (doc.y + FILA_ALTURA > limiteInferior()) {
      doc.addPage();
      dibujarEncabezado();
    }
    const y = doc.y;
    if (i % 2 === 1) {
      doc.rect(x0, y, anchoTabla, FILA_ALTURA).fill('#f5f5f5');
    }
    doc.fillColor('#000000');
    let x = x0;
    COLUMNAS_PDF.forEach((c) => {
      const valor = c.key === 'estado' ? etiquetaEstado(s.estado) : s[c.key];
      doc.text(String(valor ?? ''), x + 3, y + 4, {
        width: c.w - 6,
        height: FILA_ALTURA - 4,
        ellipsis: true,
        lineBreak: false,
      });
      x += c.w;
    });
    doc.y = y + FILA_ALTURA;
  });

  if (sesiones.length === 0) {
    doc.moveDown(1).font('Helvetica-Oblique').fontSize(10)
      .text('No hay sesiones en el rango seleccionado.', x0, doc.y);
  }

  doc.end();
};

module.exports = { escribirExcel, escribirPdf };
