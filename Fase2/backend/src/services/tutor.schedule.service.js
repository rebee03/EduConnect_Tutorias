// =====================================================================
// tutor.schedule.service.js — Lógica de negocio para horarios de tutores
// Maneja BD, validaciones y conflictos con sesiones activas
// =====================================================================

const db = require('../config/db');
const {
  isValidDaysOfWeek,
  isValidTimeFormat,
  isTimeRangeValid,
  formatTimeToSQL,
  timeIsInRange,
  getDayOfWeekFromDate
} = require('../utils/schedule.validators');

/**
 * Crea horarios iniciales para un tutor
 * @param {number} tutorId
 * @param {string[]} diasSemana ej: ["lunes", "martes", "miercoles", "jueves", "viernes"]
 * @param {string} horaInicio ej: "08:00"
 * @param {string} horaFin ej: "17:00"
 * @returns {Promise<{ok: boolean, data?: any, error?: string}>}
 */
const crearHorarios = async (tutorId, diasSemana, horaInicio, horaFin) => {
  // 1. Validar días
  if (!Array.isArray(diasSemana) || diasSemana.length === 0) {
    return { ok: false, error: 'diasSemana debe ser un array no vacío.' };
  }
  if (!isValidDaysOfWeek(diasSemana)) {
    return {
      ok: false,
      error: 'Día(s) inválido(s). Permitidos: lunes, martes, miercoles, jueves, viernes, sabado, domingo.'
    };
  }

  // 2. Validar horas
  if (!isValidTimeFormat(horaInicio) || !isValidTimeFormat(horaFin)) {
    return { ok: false, error: 'Formato de hora inválido. Use HH:MM (24h).' };
  }
  if (!isTimeRangeValid(horaInicio, horaFin)) {
    return { ok: false, error: 'La hora de inicio debe ser menor que la hora de fin.' };
  }

  // 3. Verificar que el tutor existe
  const tutorCheck = await db.query('SELECT id FROM tutores WHERE id = $1', [tutorId]);
  if (tutorCheck.rows.length === 0) {
    return { ok: false, error: `Tutor con ID ${tutorId} no encontrado.` };
  }

  // 4. Borrar horarios previos (si existen) y crear los nuevos
  try {
    await db.query('BEGIN');

    // Borrar horarios anteriores
    await db.query('DELETE FROM horarios_tutor WHERE tutor_id = $1', [tutorId]);

    // Insertar nuevos horarios
    const horarios = [];
    for (const dia of diasSemana) {
      const result = await db.query(
        `INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
         VALUES ($1, $2, $3, $4)
         RETURNING id, tutor_id, dia_semana, hora_inicio, hora_fin`,
        [tutorId, dia.toLowerCase(), formatTimeToSQL(horaInicio), formatTimeToSQL(horaFin)]
      );
      horarios.push(result.rows[0]);
    }

    await db.query('COMMIT');

    return { ok: true, data: { tutor_id: tutorId, horarios } };
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('[tutor.schedule.service] Error en crearHorarios:', error);
    return { ok: false, error: 'Error al guardar los horarios en la base de datos.' };
  }
};

/**
 * Actualiza horarios de un tutor con validación de sesiones activas
 * @param {number} tutorId
 * @param {string[]} diasSemana
 * @param {string} horaInicio
 * @param {string} horaFin
 * @returns {Promise<{ok: boolean, data?: any, conflictingSessions?: any[], error?: string}>}
 */
const actualizarHorarios = async (tutorId, diasSemana, horaInicio, horaFin) => {
  // 1. Validaciones básicas (igual que crearHorarios)
  if (!Array.isArray(diasSemana) || diasSemana.length === 0) {
    return { ok: false, error: 'diasSemana debe ser un array no vacío.' };
  }
  if (!isValidDaysOfWeek(diasSemana)) {
    return {
      ok: false,
      error: 'Día(s) inválido(s). Permitidos: lunes, martes, miercoles, jueves, viernes, sabado, domingo.'
    };
  }
  if (!isValidTimeFormat(horaInicio) || !isValidTimeFormat(horaFin)) {
    return { ok: false, error: 'Formato de hora inválido. Use HH:MM (24h).' };
  }
  if (!isTimeRangeValid(horaInicio, horaFin)) {
    return { ok: false, error: 'La hora de inicio debe ser menor que la hora de fin.' };
  }

  // 2. Verificar que el tutor existe
  const tutorCheck = await db.query('SELECT id FROM tutores WHERE id = $1', [tutorId]);
  if (tutorCheck.rows.length === 0) {
    return { ok: false, error: `Tutor con ID ${tutorId} no encontrado.` };
  }

  try {
    // 3. BLOQUEO CRÍTICO: Buscar sesiones activas que NO estarían en el nuevo horario
    const sesionesActivas = await db.query(
      `SELECT s.id, s.fecha, s.hora, s.estudiante_id, s.materia, s.motivo
       FROM sesiones s
       WHERE s.tutor_id = $1 AND s.estado = 'pendiente'
       ORDER BY s.fecha, s.hora`,
      [tutorId]
    );

    const conflictingSessions = [];
    const diasSemanaLower = diasSemana.map(d => d.toLowerCase());

    for (const sesion of sesionesActivas.rows) {
      // Obtener el día de la semana de la sesión
      const diaSesion = getDayOfWeekFromDate(sesion.fecha);

      // Verificar si ese día está en los nuevos días
      if (!diasSemanaLower.includes(diaSesion)) {
        conflictingSessions.push(sesion);
        continue;
      }

      // Verificar si la hora de la sesión está dentro del nuevo rango
      const horaSession = sesion.hora.substring(0, 5); // Extraer HH:MM
      if (!timeIsInRange(horaSession, horaInicio, horaFin)) {
        conflictingSessions.push(sesion);
      }
    }

    // Si hay conflictos, devolver 409
    if (conflictingSessions.length > 0) {
      return {
        ok: false,
        error: 'No puedes actualizar los horarios porque tienes sesiones activas que quedarían fuera del nuevo rango.',
        conflictingSessions
      };
    }

    // 4. Si no hay conflictos, actualizar
    await db.query('BEGIN');

    // Borrar horarios anteriores
    await db.query('DELETE FROM horarios_tutor WHERE tutor_id = $1', [tutorId]);

    // Insertar nuevos
    const horarios = [];
    for (const dia of diasSemanaLower) {
      const result = await db.query(
        `INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
         VALUES ($1, $2, $3, $4)
         RETURNING id, tutor_id, dia_semana, hora_inicio, hora_fin`,
        [tutorId, dia, formatTimeToSQL(horaInicio), formatTimeToSQL(horaFin)]
      );
      horarios.push(result.rows[0]);
    }

    await db.query('COMMIT');

    return { ok: true, data: { tutor_id: tutorId, horarios } };

  } catch (error) {
    await db.query('ROLLBACK');
    console.error('[tutor.schedule.service] Error en actualizarHorarios:', error);
    return { ok: false, error: 'Error al actualizar los horarios.' };
  }
};

/**
 * Obtiene los horarios de un tutor
 * @param {number} tutorId
 * @returns {Promise<{ok: boolean, data?: any, error?: string}>}
 */
const obtenerHorarios = async (tutorId) => {
  try {
    const result = await db.query(
      'SELECT id, tutor_id, dia_semana, hora_inicio, hora_fin FROM horarios_tutor WHERE tutor_id = $1 ORDER BY id',
      [tutorId]
    );
    return { ok: true, data: result.rows };
  } catch (error) {
    console.error('[tutor.schedule.service] Error en obtenerHorarios:', error);
    return { ok: false, error: 'Error al obtener los horarios.' };
  }
};

module.exports = {
  crearHorarios,
  actualizarHorarios,
  obtenerHorarios
};
