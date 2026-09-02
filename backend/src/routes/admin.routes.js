const express = require('express');

const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyAdmin } = require('../middlewares/role.middleware');
const {
  listarUsuariosPorEstado,
  aprobarUsuario,
  rechazarUsuario,
  darDeBajaUsuario,
} = require('../controllers/admin.controller');

// Todas las rutas de este módulo requieren token válido y rol administrador.
router.use(verifyToken, verifyAdmin);

// Listado de cuentas por estado (por defecto: solicitudes pendientes)
router.get('/usuarios', listarUsuariosPorEstado);

// Gestión de solicitudes de registro
router.patch('/usuarios/:id/aprobar', aprobarUsuario);
router.patch('/usuarios/:id/rechazar', rechazarUsuario);

// Baja de una cuenta activa
router.patch('/usuarios/:id/baja', darDeBajaUsuario);

module.exports = router;
