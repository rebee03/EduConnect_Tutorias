const db = require('../config/db');
const {
  enviarCorreoAprobacion,
  enviarCorreoRechazo,
} = require('../services/notificacionesCuenta.service');

// =====================================================================
// Controlador de gestión de cuentas por el administrador.
// Alcance de este módulo (Integrante 4, Sprint 1): cambiar el estado de
// la cuenta y disparar el correo de notificación correspondiente.
// La vista/listado completo del Módulo Administrador corresponde a otra
// tarjeta del backlog.
// =====================================================================

const CAMPOS_USUARIO =
  'id, nombre, apellido, correo, rol, estado_aprobacion';

const obtenerUsuarioGestionable = async (id) => {
  const { rows } = await db.query(
    `SELECT ${CAMPOS_USUARIO} FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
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

module.exports = { aprobarUsuario, rechazarUsuario };
