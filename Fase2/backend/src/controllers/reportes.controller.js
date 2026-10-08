const {
  metricasDashboard,
  tutoresMasAtienden,
  materiasMasDemanda,
  rendimientoPorTutor,
  listadoSesiones,
  obtenerDatosEstudiantes,
  obtenerDatosTutores,
  calcularEficienciaTutorias,
  analizarRegistros,
} = require('../services/reportes.service');
const { escribirExcel, escribirPdf } = require('../utils/reportesExport');

// =====================================================================
// reportes.controller.js — Módulo de Reportes Analíticos del Admin.
// Todas las rutas ya pasan por verifyToken + verifyAdmin (ver
// reportes.routes.js), así que aquí solo se validan los parámetros y se
// delega en el servicio.
// =====================================================================

const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Lee y valida ?desde=YYYY-MM-DD&hasta=YYYY-MM-DD (ambos opcionales).
 * @returns {{ok: true, rango: {desde: string|null, hasta: string|null}}
 *          | {ok: false, error: string}}
 */
const parseRango = (query) => {
  const desde = query.desde ? String(query.desde).trim() : null;
  const hasta = query.hasta ? String(query.hasta).trim() : null;

  if (desde && !RE_FECHA.test(desde)) {
    return { ok: false, error: 'El parámetro "desde" debe tener el formato YYYY-MM-DD.' };
  }
  if (hasta && !RE_FECHA.test(hasta)) {
    return { ok: false, error: 'El parámetro "hasta" debe tener el formato YYYY-MM-DD.' };
  }
  for (const [nombre, valor] of [['desde', desde], ['hasta', hasta]]) {
    if (valor && Number.isNaN(Date.parse(valor))) {
      return { ok: false, error: `El parámetro "${nombre}" no es una fecha válida.` };
    }
  }
  if (desde && hasta && desde > hasta) {
    return { ok: false, error: 'El parámetro "desde" no puede ser posterior a "hasta".' };
  }

  return { ok: true, rango: { desde, hasta } };
};

// =====================================================================
// CONTROLADORES EXISTENTES (SIN CAMBIOS)
// =====================================================================

const getDashboard = async (req, res) => {
  const resultado = await metricasDashboard();
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json(resultado.data);
};

const getTutoresMasAtienden = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await tutoresMasAtienden(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

const getMateriasDemanda = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await materiasMasDemanda(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

const getRendimientoTutores = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await rendimientoPorTutor(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

const exportarListado = (generar) => async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await listadoSesiones(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }

  try {
    await generar(res, { rango: r.rango, sesiones: resultado.data });
  } catch (error) {
    console.error('[reportes.controller] Error al generar el archivo de exportación:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error al generar el archivo de exportación.' });
    } else {
      res.end();
    }
  }
};

const getExportExcel = exportarListado(escribirExcel);
const getExportPdf = exportarListado(escribirPdf);

const getListadoSesiones = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await listadoSesiones(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, sesiones: resultado.data });
};

// =====================================================================
// NUEVOS CONTROLADORES SPRINT 2 (sin afectar los existentes)
// =====================================================================

/**
 * GET /api/admin/reportes/estudiantes
 * Reporte de estudiantes con filtrado y paginación
 */
const generarReporteEstudiantes = async (req, res) => {
  try {
    const { estado, fecha_inicio, fecha_fin, limit = 100, offset = 0 } = req.query;

    const resultado = await obtenerDatosEstudiantes({
      estado,
      fecha_inicio,
      fecha_fin,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json({
      total: resultado.total,
      limit: resultado.limit,
      offset: resultado.offset,
      estudiantes: resultado.data,
    });
  } catch (error) {
    console.error('[reportes.controller] Error en generarReporteEstudiantes:', error);
    return res.status(500).json({ error: 'Error interno al generar reporte.' });
  }
};

/**
 * GET /api/admin/reportes/estudiantes-detalle
 * Reporte detallado de estudiantes (alternativa con nombre diferente)
 */
const generarReporteTutores = async (req, res) => {
  try {
    const { estado, especialidad, limit = 100, offset = 0 } = req.query;

    const resultado = await obtenerDatosTutores({
      estado,
      especialidad,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json({
      total: resultado.total,
      limit: resultado.limit,
      offset: resultado.offset,
      tutores: resultado.data,
    });
  } catch (error) {
    console.error('[reportes.controller] Error en generarReporteTutores:', error);
    return res.status(500).json({ error: 'Error interno al generar reporte.' });
  }
};

/**
 * GET /api/admin/reportes/eficiencia-tutorias
 * Análisis de eficiencia de tutorías
 */
const generarReporteEficiencia = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    const resultado = await calcularEficienciaTutorias({
      fecha_inicio,
      fecha_fin,
    });

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json(resultado.data);
  } catch (error) {
    console.error('[reportes.controller] Error en generarReporteEficiencia:', error);
    return res.status(500).json({ error: 'Error interno al generar reporte.' });
  }
};

/**
 * GET /api/admin/reportes/analisis-registros
 * Análisis de registros y rechazos
 */
const generarReporteRegistros = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    const resultado = await analizarRegistros({
      fecha_inicio,
      fecha_fin,
    });

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json(resultado.data);
  } catch (error) {
    console.error('[reportes.controller] Error en generarReporteRegistros:', error);
    return res.status(500).json({ error: 'Error interno al generar reporte.' });
  }
};

module.exports = {
  // Existentes
  parseRango,
  getDashboard,
  getTutoresMasAtienden,
  getMateriasDemanda,
  getRendimientoTutores,
  getExportExcel,
  getExportPdf,
  getListadoSesiones,
  // Nuevos Sprint 2
  generarReporteEstudiantes,
  generarReporteTutores,
  generarReporteEficiencia,
  generarReporteRegistros,
};
