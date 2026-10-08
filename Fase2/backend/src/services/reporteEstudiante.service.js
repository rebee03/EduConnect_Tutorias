// =====================================================================
// reporteEstudiante.service.js — Servicio de gestión de reportes/denuncias
// de tutores hacia estudiantes (EduConnect - Fase 2 · HU-045)
// Simétrico a reporteTutor.service.js (estudiante → tutor).
// =====================================================================

const db = require('../config/db');

// Categorías predefinidas acordadas por el equipo de desarrollo
const CATEGORIAS_VALIDAS = [
  'Conducta inapropiada',
  'Falsificación de documentos',
  'Agresión verbal o física',
  'Robo o daño a las instalaciones'
];

const ESTADOS_VALIDOS = ['pendiente', 'en_revision', 'resuelto', 'desestimado'];

/**
 * Registra un reporte o denuncia de un tutor hacia un estudiante
 * @param {number} sesionId
 * @param {number} tutorId ID del tutor autenticado (tabla tutores)
 * @param {string} categoria
 * @param {string} motivoDetalle
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const registrarReporteEstudiante = async (sesionId, tutorId, categoria, motivoDetalle) => {
  try {
    // 1. Validar ID de sesión
    const sId = Number(sesionId);
    if (!sId || !Number.isInteger(sId) || sId <= 0) {
      return {
        ok: false,
        statusCode: 400,
        error: 'El ID de la sesión debe ser un número entero positivo válido.'
      };
    }

    // 2. Validar categoría contra lista predefinida
    if (!categoria || typeof categoria !== 'string') {
      return {
        ok: false,
        statusCode: 400,
        error: 'Debe especificar una categoría válida de la lista predefinida.'
      };
    }

    const categoriaLimpia = categoria.trim();
    const categoriaCoincidente = CATEGORIAS_VALIDAS.find(
      (cat) => cat.toLowerCase() === categoriaLimpia.toLowerCase()
    );

    if (!categoriaCoincidente) {
      return {
        ok: false,
        statusCode: 400,
        error: `Categoría inválida. Opciones permitidas: ${CATEGORIAS_VALIDAS.join(', ')}.`
      };
    }

    // 3. Validar explicación del motivo (mínimo 15 caracteres, máximo 2000)
    if (!motivoDetalle || typeof motivoDetalle !== 'string') {
      return {
        ok: false,
        statusCode: 400,
        error: 'Debe proporcionar una explicación detallada del motivo del reporte.'
      };
    }

    const motivoLimpio = motivoDetalle.trim();
    if (motivoLimpio.length < 15) {
      return {
        ok: false,
        statusCode: 400,
        error: 'La explicación del motivo debe contener al menos 15 caracteres.'
      };
    }

    if (motivoLimpio.length > 2000) {
      return {
        ok: false,
        statusCode: 400,
        error: 'La explicación del motivo no puede exceder los 2000 caracteres.'
      };
    }

    // 4. Verificar existencia de la sesión
    const sesionResult = await db.query(
      'SELECT id, estudiante_id, tutor_id, estado FROM sesiones WHERE id = $1',
      [sId]
    );

    if (sesionResult.rows.length === 0) {
      return {
        ok: false,
        statusCode: 404,
        error: 'Sesión no encontrada.'
      };
    }

    const sesion = sesionResult.rows[0];

    // 5. Validar pertenencia: solo el tutor que dictó la tutoría puede reportarla
    if (Number(sesion.tutor_id) !== Number(tutorId)) {
      return {
        ok: false,
        statusCode: 403,
        error: 'No tienes permiso para reportar esta sesión.'
      };
    }

    // 6. Restricciones de estado de sesión
    if (sesion.estado === 'pendiente') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede reportar una sesión pendiente o activa. La sesión debe haber sido atendida.'
      };
    }

    if (sesion.estado === 'cancelada_estudiante' || sesion.estado === 'cancelada_tutor') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede reportar una sesión que fue cancelada.'
      };
    }

    if (sesion.estado !== 'atendida') {
      return {
        ok: false,
        statusCode: 400,
        error: 'El reporte solo puede realizarse para sesiones con estado "Atendido".'
      };
    }

    // 7. Validar si ya existe un reporte registrado para esta sesión
    const reportePrevio = await db.query(
      'SELECT id FROM reportes_estudiantes WHERE sesion_id = $1',
      [sId]
    );

    if (reportePrevio.rows.length > 0) {
      return {
        ok: false,
        statusCode: 409,
        error: 'Esta sesión ya cuenta con un reporte registrado previamente.'
      };
    }

    // 8. Insertar el nuevo reporte con estado 'pendiente' para revisión del administrador
    const insertResult = await db.query(
      `INSERT INTO reportes_estudiantes (sesion_id, estudiante_id, tutor_id, categoria, motivo_detalle, estado, fecha_creacion)
       VALUES ($1, $2, $3, $4, $5, 'pendiente', NOW())
       RETURNING id, sesion_id, estudiante_id, tutor_id, categoria, motivo_detalle, estado, fecha_creacion`,
      [sId, sesion.estudiante_id, tutorId, categoriaCoincidente, motivoLimpio]
    );

    return {
      ok: true,
      statusCode: 201,
      data: insertResult.rows[0]
    };

  } catch (error) {
    console.error('[reporteEstudiante.service] Error en registrarReporteEstudiante:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno del servidor al procesar el reporte.'
    };
  }
};

module.exports = {
  CATEGORIAS_VALIDAS,
  ESTADOS_VALIDOS,
  registrarReporteEstudiante
};
