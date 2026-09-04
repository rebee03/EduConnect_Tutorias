// =====================================================================
// student.routes.js — Rutas para endpoints de sesiones de estudiante
// =====================================================================

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  crearSesionEstudiante,
  cancelarSesionEstudiante
} = require('../controllers/student.controller');

// 1. Crear sesión
router.post('/sesiones', verifyToken, crearSesionEstudiante);

// 2. Cancelar sesión
router.delete('/sesiones/:sesion_id', verifyToken, cancelarSesionEstudiante);

module.exports = router;
