const {
  metricasDashboard,
  tutoresMasAtienden,
  materiasMasDemanda,
  rendimientoPorTutor,
  listadoSesiones,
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

// ---------------------------------------------------------------------
// GET /api/admin/reportes/dashboard
// ---------------------------------------------------------------------
const getDashboard = async (req, res) => {
  const resultado = await metricasDashboard();
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json(resultado.data);
};

// ---------------------------------------------------------------------
// GET /api/admin/reportes/tutores-mas-atienden?desde=&hasta=
// ---------------------------------------------------------------------
const getTutoresMasAtienden = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await tutoresMasAtienden(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

// ---------------------------------------------------------------------
// GET /api/admin/reportes/materias-demanda?desde=&hasta=
// ---------------------------------------------------------------------
const getMateriasDemanda = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await materiasMasDemanda(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

// ---------------------------------------------------------------------
// GET /api/admin/reportes/rendimiento-tutores?desde=&hasta=
// ---------------------------------------------------------------------
const getRendimientoTutores = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await rendimientoPorTutor(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, reporte: resultado.data });
};

// ---------------------------------------------------------------------
// GET /api/admin/reportes/export.xlsx?desde=&hasta=
// GET /api/admin/reportes/export.pdf?desde=&hasta=
// Descarga del listado de sesiones filtrado por rango. Si el archivo ya
// empezó a transmitirse (headers enviados) no se puede responder JSON,
// así que el error solo se registra en consola.
// ---------------------------------------------------------------------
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

// ---------------------------------------------------------------------
// GET /api/admin/reportes/sesiones?desde=&hasta=
// Previsualización del listado de sesiones en formato JSON.
// ---------------------------------------------------------------------
const getListadoSesiones = async (req, res) => {
  const r = parseRango(req.query);
  if (!r.ok) return res.status(400).json({ error: r.error });

  const resultado = await listadoSesiones(r.rango);
  if (!resultado.ok) {
    return res.status(500).json({ error: resultado.error });
  }
  return res.status(200).json({ rango: r.rango, sesiones: resultado.data });
};

module.exports = {
  parseRango,
  getDashboard,
  getTutoresMasAtienden,
  getMateriasDemanda,
  getRendimientoTutores,
  getExportExcel,
  getExportPdf,
  getListadoSesiones,
};
