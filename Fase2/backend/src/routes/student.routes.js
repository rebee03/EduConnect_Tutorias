// =====================================================================
// student.routes.js — Rutas para endpoints de sesiones de estudiante
// =====================================================================

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  obtenerDisponibilidadTutor,
  crearSesionEstudiante,
  cancelarSesionEstudiante,
  getMisSesionesEstudiante,
  getPlanesEstudioEstudiante,
  getUltimoPlanEstudioEstudiante,
  getPlanEstudioSesion,
  getPlanEstudioPdf,
  calificarSesionEstudiante,
  reportarTutorEstudiante
} = require('../controllers/student.controller');

// 1. Obtener disponibilidad de un tutor
router.get('/tutores/:tutor_id/horarios', verifyToken, obtenerDisponibilidadTutor);

// 2. Obtener mis sesiones
router.get('/sesiones', verifyToken, getMisSesionesEstudiante);

// 3. Crear sesión
router.post('/sesiones', verifyToken, crearSesionEstudiante);

// 4. Cancelar sesión
router.delete('/sesiones/:sesion_id', verifyToken, cancelarSesionEstudiante);

// 5. Listar todos los planes de estudio del estudiante
router.get('/planes-estudio', verifyToken, getPlanesEstudioEstudiante);

// 6. Obtener último plan de estudio del estudiante
router.get('/plan-estudio/ultimo', verifyToken, getUltimoPlanEstudioEstudiante);

// 7. Detalle del plan de estudio de una sesión atendida [HU-039]
router.get('/sesiones/:sesion_id/plan-estudio', verifyToken, getPlanEstudioSesion);

// 8. Constancia en PDF del plan de estudio [HU-040]
router.get('/sesiones/:sesion_id/plan-estudio.pdf', verifyToken, getPlanEstudioPdf);

// 9. Calificar una sesión atendida (Fase 2)
router.post('/sesiones/:sesion_id/calificar', verifyToken, calificarSesionEstudiante);

// 10. Reportar a un tutor tras sesión atendida (Fase 2)
router.post('/sesiones/:sesion_id/reportar', verifyToken, reportarTutorEstudiante);

module.exports = router;

