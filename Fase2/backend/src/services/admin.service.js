const db = require('../config/db');

const CAMPOS_USUARIO = 'id, nombre, apellido, correo, carnet_id, rol, estado_aprobacion, telefono, direccion, fecha_nacimiento, genero, foto_url, documento_pdf_url, fecha_registro';

// =====================================================================
// obtenerUsuarioDetalle(id)
// Retorna un usuario específico con todos sus campos
// =====================================================================
const obtenerUsuarioDetalle = async (id) => {
  const { rows } = await db.query(
    `SELECT ${CAMPOS_USUARIO} FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

// =====================================================================
// actualizarPerfil(id, datos)
// Actualiza campos permitidos del perfil (NO correo, carnet_id, rol, estado)
// Valida que el usuario exista y no sea admin
// =====================================================================
const actualizarPerfil = async (id, datos) => {
  // Campos permitidos para editar
  const CAMPOS_PERMITIDOS = ['nombre', 'apellido', 'telefono', 'direccion', 'fecha_nacimiento', 'genero'];
  
  // Filtrar solo campos permitidos
  const camposActualizar = {};
  CAMPOS_PERMITIDOS.forEach(campo => {
    if (datos.hasOwnProperty(campo) && datos[campo] !== undefined) {
      camposActualizar[campo] = datos[campo];
    }
  });

  if (Object.keys(camposActualizar).length === 0) {
    return { ok: false, error: 'No hay campos válidos para actualizar.' };
  }

  // Validar que el usuario exista y no sea admin
  const usuario = await obtenerUsuarioDetalle(id);
  if (!usuario) {
    return { ok: false, error: 'Usuario no encontrado.' };
  }
  if (usuario.rol === 'administrador') {
    return { ok: false, error: 'No se pueden editar cuentas de administrador.' };
  }

  // Validar formatos específicos
  if (camposActualizar.telefono) {
    // Formato básico: debe contener dígitos
    if (!/^\+?[0-9\s\-()]+$/.test(camposActualizar.telefono)) {
      return { ok: false, error: 'Formato de teléfono inválido.' };
    }
  }

  if (camposActualizar.fecha_nacimiento) {
    const fecha = new Date(camposActualizar.fecha_nacimiento);
    if (isNaN(fecha.getTime())) {
      return { ok: false, error: 'Formato de fecha inválido (YYYY-MM-DD).' };
    }
    // Validar que no sea en el futuro
    if (fecha > new Date()) {
      return { ok: false, error: 'La fecha de nacimiento no puede ser en el futuro.' };
    }
  }

  // Construir query dinámica
  const campos = Object.keys(camposActualizar);
  const valores = Object.values(camposActualizar);
  const setClause = campos.map((campo, idx) => `${campo} = $${idx + 1}`).join(', ');

  try {
    const { rows } = await db.query(
      `UPDATE usuarios SET ${setClause} WHERE id = $${campos.length + 1} RETURNING ${CAMPOS_USUARIO}`,
      [...valores, id]
    );
    return { ok: true, usuario: rows[0] };
  } catch (error) {
    console.error('Error en actualizarPerfil:', error);
    return { ok: false, error: 'Error al actualizar el perfil.' };
  }
};

// =====================================================================
// buscarUsuarios(filtros)
// Filtros: nombre, rol, estado, carnet_id, limit, offset
// Busca por nombre/apellido (ILIKE), rol exacto, estado exacto, carnet_id
// =====================================================================
const buscarUsuarios = async (filtros = {}) => {
  const { nombre = '', rol, estado, carnet_id, limit = 10, offset = 0 } = filtros;

  // Validar límites
  const limitVal = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const offsetVal = Math.max(parseInt(offset) || 0, 0);

  // Construir cláusulas WHERE dinámicamente
  const condiciones = [];
  const valores = [];
  let paramCount = 1;

  // Excluir administradores
  condiciones.push(`rol <> 'administrador'`);

  // Búsqueda por nombre o apellido (case-insensitive)
  if (nombre.trim()) {
    condiciones.push(`(nombre ILIKE $${paramCount} OR apellido ILIKE $${paramCount} OR correo ILIKE $${paramCount} OR carnet_id ILIKE $${paramCount})`);
    valores.push(`%${nombre}%`);
    paramCount++;
  }

  // Filtro por rol
  if (rol) {
    condiciones.push(`rol = $${paramCount}`);
    valores.push(rol);
    paramCount++;
  }

  // Filtro por estado
  if (estado) {
    condiciones.push(`estado_aprobacion = $${paramCount}`);
    valores.push(estado);
    paramCount++;
  }

  // Filtro por carnet_id exacto
  if (carnet_id) {
    condiciones.push(`carnet_id = $${paramCount}`);
    valores.push(carnet_id);
    paramCount++;
  }

  const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  try {
    // Contar total de registros
    const { rows: countRows } = await db.query(
      `SELECT COUNT(*) as total FROM usuarios ${whereClause}`,
      valores
    );
    const total = parseInt(countRows[0].total);

    // Obtener registros paginados
    const { rows } = await db.query(
      `SELECT ${CAMPOS_USUARIO} FROM usuarios ${whereClause} ORDER BY fecha_registro DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
      [...valores, limitVal, offsetVal]
    );

    return { ok: true, total, limit: limitVal, offset: offsetVal, usuarios: rows };
  } catch (error) {
    console.error('Error en buscarUsuarios:', error);
    return { ok: false, error: 'Error al buscar usuarios.' };
  }
};

module.exports = {
  obtenerUsuarioDetalle,
  actualizarPerfil,
  buscarUsuarios,
};
