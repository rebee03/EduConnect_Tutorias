// =====================================================================
// calificacion.service.js — Servicio de calificaciones y estadísticas
// =====================================================================

const db = require('../config/db');

/**
 * Registra la calificación y comentario opcional de una sesión atendida
 * @param {number} sesionId 
 * @param {number} estudianteId 
 * @param {number} estrellas 
 * @param {string|null} comentario 
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const registrarCalificacion = async (sesionId, estudianteId, estrellas, comentario = null) => {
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

    // 4. Validar pertenencia: solo el estudiante que recibió la tutoría puede calificarla
    if (sesion.estudiante_id !== estudianteId) {
      return {
        ok: false,
        statusCode: 403,
        error: 'No tienes permiso para calificar esta sesión.'
      };
    }

    // 5. Validar estado exclusivamente "atendida" (Criterio 2)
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
      'SELECT id FROM calificaciones_sesion WHERE sesion_id = $1',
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
      `INSERT INTO calificaciones_sesion (sesion_id, estrellas, comentario)
       VALUES ($1, $2, $3)
       RETURNING id, sesion_id, estrellas, comentario, fecha_creacion`,
      [sesionId, estrellas, comentarioLimpio]
    );

    return {
      ok: true,
      statusCode: 201,
      data: insertResult.rows[0]
    };

  } catch (error) {
    console.error('[calificacion.service] Error en registrarCalificacion:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno del servidor al registrar la calificación.'
    };
  }
};

/**
 * Obtiene las estadísticas globales de calificación de un tutor
 * @param {number} tutorId ID del tutor (en tabla tutores)
 * @returns {Promise<{ok: boolean, data?: object, error?: string}>}
 */
const obtenerEstadisticasTutor = async (tutorId) => {
  try {
    const statsQuery = `
      SELECT
        COUNT(cs.id)::int AS total_calificaciones,
        COALESCE(ROUND(AVG(cs.estrellas), 1), 0.0)::float AS calificacion_promedio,
        COUNT(DISTINCT s.id) FILTER (WHERE s.estado = 'atendida')::int AS sesiones_atendidas,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 5)::int AS estrellas_5,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 4)::int AS estrellas_4,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 3)::int AS estrellas_3,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 2)::int AS estrellas_2,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 1)::int AS estrellas_1,
        COUNT(cs.id) FILTER (WHERE cs.estrellas = 0)::int AS estrellas_0
      FROM sesiones s
      LEFT JOIN calificaciones_sesion cs ON cs.sesion_id = s.id
      WHERE s.tutor_id = $1
    `;

    const statsResult = await db.query(statsQuery, [tutorId]);
    const r = statsResult.rows[0] || {};

    // Obtener los últimos comentarios con texto
    const resenasQuery = `
      SELECT
        cs.estrellas,
        cs.comentario,
        to_char(cs.fecha_creacion, 'YYYY-MM-DD') AS fecha,
        s.materia,
        u.nombre AS estudiante_nombre
      FROM calificaciones_sesion cs
      JOIN sesiones s ON s.id = cs.sesion_id
      JOIN usuarios u ON u.id = s.estudiante_id
      WHERE s.tutor_id = $1 AND cs.comentario IS NOT NULL AND TRIM(cs.comentario) != ''
      ORDER BY cs.fecha_creacion DESC
      LIMIT 10
    `;

    const resenasResult = await db.query(resenasQuery, [tutorId]);

    return {
      ok: true,
      data: {
        tutor_id: tutorId,
        resumen: {
          calificacion_promedio: Number(r.calificacion_promedio || 0),
          total_calificaciones: Number(r.total_calificaciones || 0),
          sesiones_atendidas: Number(r.sesiones_atendidas || 0)
        },
        distribucion: {
          estrellas_5: Number(r.estrellas_5 || 0),
          estrellas_4: Number(r.estrellas_4 || 0),
          estrellas_3: Number(r.estrellas_3 || 0),
          estrellas_2: Number(r.estrellas_2 || 0),
          estrellas_1: Number(r.estrellas_1 || 0),
          estrellas_0: Number(r.estrellas_0 || 0)
        },
        ultimas_resenas: resenasResult.rows
      }
    };
  } catch (error) {
    console.error('[calificacion.service] Error en obtenerEstadisticasTutor:', error);
    return {
      ok: false,
      error: 'Error al obtener las estadísticas del tutor.'
    };
  }
};

module.exports = {
  registrarCalificacion,
  obtenerEstadisticasTutor
};
