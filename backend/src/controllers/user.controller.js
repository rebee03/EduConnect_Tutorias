const db = require('../config/db');
const { hashPassword } = require('../utils/hash');
const { isValidPassword, isValidPhone } = require('../utils/validators');

// =====================================================================
// GET /api/users/profile — Obtener perfil del usuario autenticado
// =====================================================================
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT id, nombre, apellido, carnet_id, correo, telefono, direccion, 
             fecha_nacimiento, genero, foto_url, rol, estado_aprobacion, fecha_registro
      FROM usuarios 
      WHERE id = $1
    `;
    const result = await db.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    const usuario = result.rows[0];

    // Si es tutor, adjuntar datos adicionales
    if (usuario.rol === 'tutor') {
      const tutorQuery = `
        SELECT numero_identificacion_tutor, especialidad, direccion_tutoria, 
               anio_inicio_tutorias, universidad_graduacion
        FROM tutores WHERE usuario_id = $1
      `;
      const tutorResult = await db.query(tutorQuery, [userId]);
      usuario.datos_tutor = tutorResult.rows[0] || null;
    }

    return res.status(200).json({ usuario });

  } catch (error) {
    console.error('Error en getProfile:', error);
    return res.status(500).json({ error: 'Error interno al obtener la información del perfil.' });
  }
};

// =====================================================================
// PUT /api/users/profile — Actualizar perfil (Correo bloqueado)
// =====================================================================
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { nombre, apellido, telefono, direccion, fecha_nacimiento, genero, contrasena, correo } = req.body;

    // REGLA DE NEGOCIO: El correo no debe ser modificable
    if (correo) {
      return res.status(400).json({ error: 'El correo electrónico no se puede editar desde la actualización de perfil.' });
    }

    // Validar teléfono si viene en la petición
    if (telefono && !isValidPhone(telefono)) {
      return res.status(400).json({ error: 'Formato de teléfono inválido.' });
    }

    // Obtener foto actual por si sube una nueva
    let fotoUrl = req.file ? req.file.path : null;

    // Si viene cambio de contraseña, se valida complejidad y re-encripta
    let newPasswordHash = null;
    if (contrasena) {
      if (!isValidPassword(contrasena)) {
        return res.status(400).json({ 
          error: 'La nueva contraseña debe tener mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número.' 
        });
      }
      newPasswordHash = await hashPassword(contrasena);
    }

    // Construcción de actualización dinámica
    const currentQuery = await db.query('SELECT contrasena_hash, foto_url FROM usuarios WHERE id = $1', [userId]);
    if (currentQuery.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    const currentData = currentQuery.rows[0];
    const finalPasswordHash = newPasswordHash || currentData.contrasena_hash;
    const finalFotoUrl = fotoUrl || currentData.foto_url;

    const updateQuery = `
      UPDATE usuarios 
      SET nombre = COALESCE($1, nombre),
          apellido = COALESCE($2, apellido),
          telefono = COALESCE($3, telefono),
          direccion = COALESCE($4, direccion),
          fecha_nacimiento = COALESCE($5, fecha_nacimiento),
          genero = COALESCE($6, genero),
          contrasena_hash = $7,
          foto_url = $8
      WHERE id = $9
      RETURNING id, nombre, apellido, carnet_id, correo, telefono, direccion, fecha_nacimiento, genero, foto_url, rol
    `;

    const result = await db.query(updateQuery, [
      nombre, apellido, telefono, direccion, fecha_nacimiento, genero,
      finalPasswordHash, finalFotoUrl, userId
    ]);

    return res.status(200).json({
      message: 'Perfil actualizado exitosamente.',
      usuario: result.rows[0]
    });

  } catch (error) {
    console.error('Error en updateProfile:', error);
    return res.status(500).json({ error: 'Error interno al actualizar el perfil.' });
  }
};

module.exports = {
  getProfile,
  updateProfile
};