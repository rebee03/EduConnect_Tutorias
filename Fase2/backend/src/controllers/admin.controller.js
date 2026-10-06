const crypto = require('crypto');
const db = require('../config/db');
const {
  enviarCorreoAprobacion,
  enviarCorreoRechazo,
  enviarCorreoBaja,
} = require('../services/notificacionesCuenta.service');
const {
  obtenerUsuarioDetalle,
  actualizarPerfil,
  buscarUsuarios,
} = require('../services/admin.service');

// =====================================================================
// Controlador de gestión de cuentas por el administrador.
// Alcance: cambiar estado, ver detalles, editar perfiles, buscar/filtrar
// =====================================================================

const CAMPOS_USUARIO = 'id, nombre, apellido, correo, rol, estado_aprobacion';
const ESTADOS_VALIDOS = ['pendiente', 'aprobado', 'rechazado', 'inactivo'];

// Función auxiliar para validar que no sea admin
const obtenerUsuarioGestionable = async (id) => {
  const { rows } = await db.query(
    `SELECT ${CAMPOS_USUARIO} FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

// =====================================================================
// GET /api/admin/usuarios
// Búsqueda, filtrado y listado paginado
// Query params: nombre, rol, estado, carnet_id, limit, offset
// =====================================================================
const listarUsuarios = async (req, res) => {
  try {
    const { nombre, rol, estado, carnet_id, limit, offset } = req.query;

    const resultado = await buscarUsuarios({
      nombre: nombre || '',
      rol,
      estado,
      carnet_id,
      limit: limit || 10,
      offset: offset || 0,
    });

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json({
      total: resultado.total,
      limit: resultado.limit,
      offset: resultado.offset,
      usuarios: resultado.usuarios,
    });
  } catch (error) {
    console.error('Error en listarUsuarios:', error);
    return res.status(500).json({ error: 'Error interno al listar las cuentas.' });
  }
};

// =====================================================================
// GET /api/admin/usuarios?estado=pendiente
// DEPRECADO: Mantener para backwards compatibility
// Redirige a listarUsuarios con estado=pendiente
// =====================================================================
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

// =====================================================================
// GET /api/admin/usuarios/:id
// Obtener detalle completo de un usuario
// =====================================================================
const obtenerUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    // Validar que sea número
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID de usuario inválido.' });
    }

    const usuario = await obtenerUsuarioDetalle(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    if (usuario.rol === 'administrador') {
      return res.status(403).json({ error: 'No se pueden ver detalles de cuentas de administrador.' });
    }

    return res.status(200).json(usuario);
  } catch (error) {
    console.error('Error en obtenerUsuario:', error);
    return res.status(500).json({ error: 'Error interno al obtener el usuario.' });
  }
};

// =====================================================================
// PATCH /api/admin/usuarios/:id
// Editar perfil de un usuario (nombre, apellido, teléfono, etc.)
// =====================================================================
const editarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    // Validar que sea número
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID de usuario inválido.' });
    }

    const resultado = await actualizarPerfil(id, req.body);

    if (!resultado.ok) {
      return res.status(400).json({ error: resultado.error });
    }

    return res.status(200).json({
      message: 'Perfil actualizado correctamente.',
      usuario: resultado.usuario,
    });
  } catch (error) {
    console.error('Error en editarUsuario:', error);
    return res.status(500).json({ error: 'Error interno al editar el usuario.' });
  }
};

// =====================================================================
// PATCH /api/admin/usuarios/:id/aprobar
// =====================================================================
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

    const tokenActivacion = crypto.randomBytes(32).toString('hex');
    const tokenExpiracion = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const { rows } = await db.query(
      `UPDATE usuarios 
       SET estado_aprobacion = 'aprobado',
           token_recuperacion = $1,
           token_expiracion = $2
       WHERE id = $3 
       RETURNING ${CAMPOS_USUARIO}, token_recuperacion`,
      [tokenActivacion, tokenExpiracion, id]
    );
    const actualizado = rows[0];

    const correo = await enviarCorreoAprobacion(actualizado);

    return res.status(200).json({
      message: 'Cuenta aprobada y token generado. El usuario ya puede iniciar sesión.',
      usuario: actualizado,
      correo_enviado: correo.ok,
    });
  } catch (error) {
    console.error('Error en aprobarUsuario:', error);
    return res.status(500).json({ error: 'Error interno al aprobar la cuenta.' });
  }
};

// =====================================================================
// PATCH /api/admin/usuarios/:id/rechazar
// =====================================================================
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

// =====================================================================
// PATCH /api/admin/usuarios/:id/baja
// =====================================================================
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
  listarUsuarios,
  listarUsuariosPorEstado,
  obtenerUsuario,
  editarUsuario,
  aprobarUsuario,
  rechazarUsuario,
  darDeBajaUsuario,
};
