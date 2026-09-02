const express = require('express');

const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyAdmin } = require('../middlewares/role.middleware');
const {
  aprobarUsuario,
  rechazarUsuario,
} = require('../controllers/admin.controller');

// Todas las rutas de este módulo requieren token válido y rol administrador.
router.use(verifyToken, verifyAdmin);

// Gestión de solicitudes de registro
router.patch('/usuarios/:id/aprobar', aprobarUsuario);
router.patch('/usuarios/:id/rechazar', rechazarUsuario);

module.exports = router;
