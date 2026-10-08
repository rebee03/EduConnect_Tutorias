// =====================================================================
// tutor.routes.js — Rutas para endpoints de horarios de tutor
// =====================================================================

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyTutorRole } = require('../middlewares/tutor.middleware');
const {
  setHorarios,
  updateHorarios,
  getHorarios,
  getSesionesPendientes,
  atenderSesion,
  cancelarSesionTutor,
  getHistorialSesiones,
  getEstadisticasTutor,
  reportarEstudianteSesion,
  calificarEstudianteSesion
} = require('../controllers/tutor.controller');

// 1. Establecer horarios iniciales
router.post('/horarios', verifyToken, verifyTutorRole, setHorarios);

// 2. Actualizar horarios
router.put('/horarios', verifyToken, verifyTutorRole, updateHorarios);

// 3. Obtener mis horarios
router.get('/horarios', verifyToken, verifyTutorRole, getHorarios);

// 4. Obtener sesiones pendientes
router.get('/sesiones/pendientes', verifyToken, verifyTutorRole, getSesionesPendientes);

// 5. Obtener historial de sesiones
router.get('/sesiones/historial', verifyToken, verifyTutorRole, getHistorialSesiones);

// 6. Atender sesión
router.patch('/sesiones/:id/atender', verifyToken, verifyTutorRole, atenderSesion);

// 7. Cancelar sesión
router.patch('/sesiones/:id/cancelar', verifyToken, verifyTutorRole, cancelarSesionTutor);

// 8. Estadísticas globales del tutor (Fase 2)
router.get('/estadisticas', verifyToken, verifyTutorRole, getEstadisticasTutor);

// 9. Calificar al estudiante de una sesión atendida (Fase 2 · HU-044)
router.post('/sesiones/:id/calificar-estudiante', verifyToken, verifyTutorRole, calificarEstudianteSesion);

// 10. Reportar al estudiante de una sesión atendida (Fase 2 · HU-045)
router.post('/sesiones/:id/reportar-estudiante', verifyToken, verifyTutorRole, reportarEstudianteSesion);

module.exports = router;

