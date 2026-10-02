// =====================================================================
// tutor.middleware.js — Middleware para verificar rol de tutor
// Se usa después de verifyToken para garantizar que el usuario es tutor
// =====================================================================

const db = require('../config/db');

/**
 * Verifica que el usuario autenticado es un tutor
 * Se usa después de verifyToken
 */
const verifyTutorRole = async (req, res, next) => {
  try {
    const usuarioId = req.user.id;

    const result = await db.query(
      `SELECT t.id FROM tutores t 
       JOIN usuarios u ON u.id = t.usuario_id 
       WHERE u.id = $1`,
      [usuarioId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'No tienes permiso. Solo los tutores pueden acceder a esta función.' });
    }

    // Guardar tutor_id en req para usarlo en el controlador
    req.tutorId = result.rows[0].id;
    next();

  } catch (error) {
    console.error('Error en verifyTutorRole:', error);
    return res.status(500).json({ error: 'Error al verificar permisos.' });
  }
};

module.exports = { verifyTutorRole };
