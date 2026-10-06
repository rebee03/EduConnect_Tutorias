const express = require('express');

const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { verifyAdmin } = require('../middlewares/role.middleware');
const {
  listarUsuariosPorEstado,
  aprobarUsuario,
  rechazarUsuario,
  darDeBajaUsuario,
  listarReportesTutores,
  obtenerDetalleReporteAdmin,
  resolverReporteTutorAdmin,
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

// Gestión de denuncias y reportes de tutores (Fase 2)
router.get('/reportes-tutores', listarReportesTutores);
router.get('/reportes-tutores/:id', obtenerDetalleReporteAdmin);
router.patch('/reportes-tutores/:id/resolver', resolverReporteTutorAdmin);

module.exports = router;
