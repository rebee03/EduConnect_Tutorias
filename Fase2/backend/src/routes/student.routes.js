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
  getMisSesionesEstudiante
} = require('../controllers/student.controller');

// 1. Obtener disponibilidad de un tutor
router.get('/tutores/:tutor_id/horarios', verifyToken, obtenerDisponibilidadTutor);

// 2. Obtener mis sesiones
router.get('/sesiones', verifyToken, getMisSesionesEstudiante);

// 3. Crear sesión
router.post('/sesiones', verifyToken, crearSesionEstudiante);

// 4. Cancelar sesión
router.delete('/sesiones/:sesion_id', verifyToken, cancelarSesionEstudiante);

module.exports = router;
