const express = require('express');
const router = express.Router();
const { uploadRegistro, upload2FA } = require('../middlewares/upload.middleware');
const {
  registerEstudiante,
  registerTutor,
  login,
  verifyAdmin2FA,
  solicitarTokenVerificacion
} = require('../controllers/auth.controller');

// 1. Registro de Estudiante (Foto opcional -> guardado en disco, PDF obligatorio)
router.post('/register/estudiante', uploadRegistro.fields([{ name: 'foto', maxCount: 1 }, { name: 'archivo_pdf', maxCount: 1 }]), registerEstudiante);

// 2. Registro de Tutor (Foto obligatoria -> guardado en disco, PDF obligatorio)
router.post('/register/tutor', uploadRegistro.fields([{ name: 'foto', maxCount: 1 }, { name: 'archivo_pdf', maxCount: 1 }]), registerTutor);

// 3. Inicio de Sesión Estándar / 1FA (Todos los roles)
router.post('/login', login);

// 4. Autenticación 2FA Administrador (Guardado en disco)
router.post('/login/2fa', upload2FA.single('auth2-ayd1'), verifyAdmin2FA);

// 5. Generar token y enviar correo con plantilla HTML
router.post('/solicitar-token', solicitarTokenVerificacion);

module.exports = router;