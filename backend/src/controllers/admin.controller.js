const db = require('../config/db');
const {
  enviarCorreoAprobacion,
  enviarCorreoRechazo,
  enviarCorreoBaja,
} = require('../services/notificacionesCuenta.service');

// =====================================================================
// Controlador de gestión de cuentas por el administrador.
// Alcance de este módulo (Integrante 4, Sprint 1): cambiar el estado de
// la cuenta y disparar el correo de notificación correspondiente.
// La vista/listado completo del Módulo Administrador corresponde a otra
// tarjeta del backlog.
// =====================================================================

const CAMPOS_USUARIO = 'id, nombre, apellido, correo, rol, estado_aprobacion';
const ESTADOS_VALIDOS = ['pendiente', 'aprobado', 'rechazado', 'inactivo'];

const obtenerUsuarioGestionable = async (id) => {
  const { rows } = await db.query(
    `SELECT ${CAMPOS_USUARIO} FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

// ---------------------------------------------------------------------
// GET /api/admin/usuarios?estado=pendiente
// Listado de cuentas por estado (por defecto, solicitudes pendientes).
// ---------------------------------------------------------------------
const listarUsuariosPorEstado = async (req, res) => {
  try {
    const estado = req.query.estado || 'pendiente';

    if (!ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({
        error: `Estado inválido. Usa uno de: ${ESTADOS_VALIDOS.join(', ')}.`,
      });
    }

    const { rows } = await db.query(
      `SELECT id, nombre, apellido, correo, carnet_id, rol, estado_aprobacion, fecha_registro
       FROM usuarios
       WHERE estado_aprobacion = $1 AND rol <> 'administrador'
       ORDER BY fecha_registro ASC`,
      [estado]
    );

    return res.status(200).json({ estado, total: rows.length, usuarios: rows });
  } catch (error) {
    console.error('Error en listarUsuariosPorEstado:', error);
    return res.status(500).json({ error: 'Error interno al listar las cuentas.' });
  }
};

// ---------------------------------------------------------------------
// PATCH /api/admin/usuarios/:id/aprobar
// ---------------------------------------------------------------------
const aprobarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await obtenerUsuarioGestionable(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    if (usuario.rol === 'administrador') {
      return res.status(400).json({ error: 'No se gestionan cuentas de administrador.' });
    }
    if (usuario.estado_aprobacion !== 'pendiente') {
      return res.status(409).json({
        error: `Solo se pueden aprobar cuentas en estado "pendiente" (estado actual: "${usuario.estado_aprobacion}").`,
      });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET estado_aprobacion = 'aprobado'
       WHERE id = $1 RETURNING ${CAMPOS_USUARIO}`,
      [id]
    );
    const actualizado = rows[0];

    // El envío es tolerante a fallos: si falla, el cambio de estado ya se completó.
    const correo = await enviarCorreoAprobacion(actualizado);

    return res.status(200).json({
      message: 'Cuenta aprobada. El usuario ya puede iniciar sesión.',
      usuario: actualizado,
      correo_enviado: correo.ok,
    });
  } catch (error) {
    console.error('Error en aprobarUsuario:', error);
    return res.status(500).json({ error: 'Error interno al aprobar la cuenta.' });
  }
};

// ---------------------------------------------------------------------
// PATCH /api/admin/usuarios/:id/rechazar   body: { motivo }
// ---------------------------------------------------------------------
const rechazarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const motivo = (req.body.motivo || '').trim();

    if (!motivo) {
      return res.status(400).json({ error: 'Debes indicar el motivo del rechazo.' });
    }

    const usuario = await obtenerUsuarioGestionable(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    if (usuario.rol === 'administrador') {
      return res.status(400).json({ error: 'No se gestionan cuentas de administrador.' });
    }
    if (usuario.estado_aprobacion !== 'pendiente') {
      return res.status(409).json({
        error: `Solo se pueden rechazar cuentas en estado "pendiente" (estado actual: "${usuario.estado_aprobacion}").`,
      });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET estado_aprobacion = 'rechazado'
       WHERE id = $1 RETURNING ${CAMPOS_USUARIO}`,
      [id]
    );
    const actualizado = rows[0];

    const correo = await enviarCorreoRechazo(actualizado, motivo);

    return res.status(200).json({
      message: 'Solicitud rechazada.',
      usuario: actualizado,
      correo_enviado: correo.ok,
    });
  } catch (error) {
    console.error('Error en rechazarUsuario:', error);
    return res.status(500).json({ error: 'Error interno al rechazar la solicitud.' });
  }
};

// ---------------------------------------------------------------------
// PATCH /api/admin/usuarios/:id/baja   body: { motivo? }
// Da de baja una cuenta activa (aprobado -> inactivo).
// ---------------------------------------------------------------------
const darDeBajaUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const motivo = (req.body.motivo || '').trim();

    const usuario = await obtenerUsuarioGestionable(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    if (usuario.rol === 'administrador') {
      return res.status(400).json({ error: 'No se gestionan cuentas de administrador.' });
    }
    if (usuario.estado_aprobacion !== 'aprobado') {
      return res.status(409).json({
        error: `Solo se pueden dar de baja cuentas activas (estado "aprobado"; estado actual: "${usuario.estado_aprobacion}").`,
      });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET estado_aprobacion = 'inactivo'
       WHERE id = $1 RETURNING ${CAMPOS_USUARIO}`,
      [id]
    );
    const actualizado = rows[0];

    const correo = await enviarCorreoBaja(actualizado, motivo);

    return res.status(200).json({
      message: 'Cuenta dada de baja. El usuario ya no puede iniciar sesión.',
      usuario: actualizado,
      correo_enviado: correo.ok,
    });
  } catch (error) {
    console.error('Error en darDeBajaUsuario:', error);
    return res.status(500).json({ error: 'Error interno al dar de baja la cuenta.' });
  }
};

module.exports = {
  listarUsuariosPorEstado,
  aprobarUsuario,
  rechazarUsuario,
  darDeBajaUsuario,
};
