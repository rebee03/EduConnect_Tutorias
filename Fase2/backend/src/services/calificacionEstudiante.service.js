// =====================================================================
// calificacionEstudiante.service.js — Servicio de calificación del
// estudiante por parte del tutor (Fase 2 · HU-044)
// Simétrico a calificacion.service.js (estudiante → tutor).
// =====================================================================

const db = require('../config/db');

/**
 * Registra la calificación y comentario opcional que un tutor asigna al
 * estudiante tras una sesión atendida.
 * @param {number} sesionId
 * @param {number} tutorId ID del tutor autenticado (tabla tutores)
 * @param {number} estrellas
 * @param {string|null} comentario
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const registrarCalificacionEstudiante = async (sesionId, tutorId, estrellas, comentario = null) => {
  try {
    // 1. Validar estrellas (entero entre 0 y 5)
    if (estrellas === undefined || estrellas === null || typeof estrellas !== 'number' || !Number.isInteger(estrellas) || estrellas < 0 || estrellas > 5) {
      return {
        ok: false,
        statusCode: 400,
        error: 'La calificación debe ser un número entero entre 0 y 5.'
      };
    }

    // 2. Validar comentario si existe
    let comentarioLimpio = null;
    if (comentario !== undefined && comentario !== null) {
      if (typeof comentario !== 'string') {
        return {
          ok: false,
          statusCode: 400,
          error: 'El comentario debe ser una cadena de texto.'
        };
      }
      comentarioLimpio = comentario.trim();
      if (comentarioLimpio.length > 500) {
        return {
          ok: false,
          statusCode: 400,
          error: 'El comentario no puede exceder los 500 caracteres.'
        };
      }
      if (comentarioLimpio.length === 0) {
        comentarioLimpio = null;
      }
    }

    // 3. Verificar existencia de la sesión
    const sesionResult = await db.query(
      'SELECT id, estudiante_id, tutor_id, estado FROM sesiones WHERE id = $1',
      [sesionId]
    );

    if (sesionResult.rows.length === 0) {
      return {
        ok: false,
        statusCode: 404,
        error: 'Sesión no encontrada.'
      };
    }

    const sesion = sesionResult.rows[0];

    // 4. Validar pertenencia: solo el tutor que dictó la tutoría puede calificarla
    if (sesion.tutor_id !== tutorId) {
      return {
        ok: false,
        statusCode: 403,
        error: 'No tienes permiso para calificar esta sesión.'
      };
    }

    // 5. Validar estado exclusivamente "atendida"
    if (sesion.estado === 'pendiente') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede calificar una sesión que aún está pendiente o activa. La sesión debe estar atendida.'
      };
    }

    if (sesion.estado === 'cancelada_estudiante' || sesion.estado === 'cancelada_tutor') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede calificar una sesión que fue cancelada.'
      };
    }

    if (sesion.estado !== 'atendida') {
      return {
        ok: false,
        statusCode: 400,
        error: 'La funcionalidad de calificación está disponible exclusivamente para sesiones con estado "Atendido".'
      };
    }

    // 6. Validar que no haya sido calificada previamente
    const calificacionPrevia = await db.query(
      'SELECT id FROM calificaciones_estudiante WHERE sesion_id = $1',
      [sesionId]
    );

    if (calificacionPrevia.rows.length > 0) {
      return {
        ok: false,
        statusCode: 409,
        error: 'Esta sesión ya ha sido calificada anteriormente.'
      };
    }

    // 7. Insertar calificación
    const insertResult = await db.query(
      `INSERT INTO calificaciones_estudiante (sesion_id, estudiante_id, tutor_id, estrellas, comentario)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, sesion_id, estrellas, comentario, fecha_creacion`,
      [sesionId, sesion.estudiante_id, tutorId, estrellas, comentarioLimpio]
    );

    return {
      ok: true,
      statusCode: 201,
      data: insertResult.rows[0]
    };

  } catch (error) {
    console.error('[calificacionEstudiante.service] Error en registrarCalificacionEstudiante:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno del servidor al registrar la calificación.'
    };
  }
};

module.exports = {
  registrarCalificacionEstudiante
};
