const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload.middleware');
const {
  registerEstudiante,
  registerTutor,
  login,
  verifyAdmin2FA
} = require('../controllers/auth.controller');

// 1. Registro de Estudiante (Foto opcional)
router.post('/register/estudiante', upload.single('foto'), registerEstudiante);

// 2. Registro de Tutor (Foto obligatoria)
router.post('/register/tutor', upload.single('foto'), registerTutor);

// 3. Inicio de Sesión Estándar / 1FA (Todos los roles)
router.post('/login', login);

// 4. Autenticación 2FA Administrador (Subida del archivo auth2-ayd1.txt)
router.post('/login/2fa', upload.single('auth2_file'), verifyAdmin2FA);

module.exports = router;