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
  getHorarios
} = require('../controllers/tutor.controller');

// 1. Establecer horarios iniciales
router.post('/horarios', verifyToken, verifyTutorRole, setHorarios);

// 2. Actualizar horarios
router.put('/horarios', verifyToken, verifyTutorRole, updateHorarios);

// 3. Obtener mis horarios
router.get('/horarios', verifyToken, verifyTutorRole, getHorarios);

module.exports = router;
