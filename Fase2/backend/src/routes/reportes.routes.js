const express = require('express');

const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyAdmin } = require('../middlewares/role.middleware');
const {
  getDashboard,
  getTutoresMasAtienden,
  getMateriasDemanda,
  getRendimientoTutores,
  getExportExcel,
  getExportPdf,
  getListadoSesiones,
  generarReporteEstudiantes,
  generarReporteTutores,
  generarReporteEficiencia,
  generarReporteRegistros,
} = require('../controllers/reportes.controller');

// =====================================================================
// Módulo de Reportes Analíticos del Administrador.
// Todas las rutas requieren token válido + rol administrador (login + 2FA).
// =====================================================================
router.use(verifyToken, verifyAdmin);

// [HU-020] Métricas generales del panel del administrador.
router.get('/dashboard', getDashboard);

// [HU-022 · Reporte 1] Tutores que más estudiantes han atendido.
router.get('/tutores-mas-atienden', getTutoresMasAtienden);

// [HU-022 · Reporte 2] Materias con mayor demanda.
router.get('/materias-demanda', getMateriasDemanda);

// [HU-022 / RF-025] Rendimiento por tutor (atendidas / canceladas).
router.get('/rendimiento-tutores', getRendimientoTutores);

// [HU-021 / RF-024] Exportación del listado de sesiones filtrado por rango.
router.get('/export.xlsx', getExportExcel);
router.get('/export.pdf', getExportPdf);

// Previsualización JSON del listado de sesiones
router.get('/sesiones', getListadoSesiones);

// =====================================================================
// NUEVAS RUTAS SPRINT 2 (sin afectar las existentes)
// =====================================================================

// Reporte de estudiantes con filtrado y paginación
router.get('/estudiantes', generarReporteEstudiantes);

// Reporte de tutores con filtrado y paginación (alternativa)
router.get('/estudiantes-detalle', generarReporteTutores);

// Análisis de eficiencia de tutorías
router.get('/eficiencia-tutorias', generarReporteEficiencia);

// Análisis de registros y rechazos
router.get('/analisis-registros', generarReporteRegistros);

module.exports = router;
