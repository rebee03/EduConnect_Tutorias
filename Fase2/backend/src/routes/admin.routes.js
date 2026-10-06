const express = require('express');

const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyAdmin } = require('../middlewares/role.middleware');
const {
  listarUsuarios,
  listarUsuariosPorEstado,
  obtenerUsuario,
  editarUsuario,
  aprobarUsuario,
  rechazarUsuario,
  darDeBajaUsuario,
} = require('../controllers/admin.controller');

// Todas las rutas de este módulo requieren token válido y rol administrador.
router.use(verifyToken, verifyAdmin);

// Búsqueda y listado paginado (puede usar estado como query param)
router.get('/usuarios', listarUsuarios);

// Detalle de un usuario específico
router.get('/usuarios/:id', obtenerUsuario);

// Editar perfil de un usuario
router.patch('/usuarios/:id', editarUsuario);

// Gestión de solicitudes de registro
router.patch('/usuarios/:id/aprobar', aprobarUsuario);
router.patch('/usuarios/:id/rechazar', rechazarUsuario);

// Baja de una cuenta activa
router.patch('/usuarios/:id/baja', darDeBajaUsuario);

module.exports = router;
