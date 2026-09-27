const express = require('express');
const router = express.Router();
const { uploadFoto, upload2FA } = require('../middlewares/upload.middleware');
const {
  registerEstudiante,
  registerTutor,
  login,
  verifyAdmin2FA,
  solicitarTokenVerificacion
} = require('../controllers/auth.controller');

// 1. Registro de Estudiante (Foto opcional -> guardado en disco)
router.post('/register/estudiante', uploadFoto.single('foto'), registerEstudiante);

// 2. Registro de Tutor (Foto obligatoria -> guardado en disco)
router.post('/register/tutor', uploadFoto.single('foto'), registerTutor);

// 3. Inicio de Sesión Estándar / 1FA (Todos los roles)
router.post('/login', login);

// 4. Autenticación 2FA Administrador (Guardado en disco)
router.post('/login/2fa', upload2FA.single('auth2-ayd1'), verifyAdmin2FA);

// 5. Generar token y enviar correo con plantilla HTML
router.post('/solicitar-token', solicitarTokenVerificacion);

module.exports = router;