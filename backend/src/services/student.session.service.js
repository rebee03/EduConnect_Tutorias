// =====================================================================
// student.session.service.js — Servicio de validación y gestión de sesiones
// =====================================================================

const db = require('../config/db');
const { haySolapamiento } = require('../utils/overlap.helpers');
const { getDayOfWeekFromDate } = require('../utils/schedule.validators');

/**
 * Valida si una sesión puede programarse
 * Realiza 4 validaciones en orden específico
 * @param {number} tutorId
 * @param {number} estudianteId
 * @param {string} fecha - "2026-09-15" (DATE)
 * @param {string} horaInicio - "14:00" (HH:MM)
 * @param {string} horaFin - "15:00" (HH:MM)
 * @param {string} materia
 * @param {string} motivo
 * @returns {Promise<{ok: boolean, error?: string, validacionFallida?: number}>}
 */
const validarProgramacionSesion = async (tutorId, estudianteId, fecha, horaInicio, horaFin, materia, motivo) => {
  try {
    // ===== VALIDACIÓN 1: Día de atención =====
    const diaSemana = getDayOfWeekFromDate(fecha);
    if (!diaSemana) {
      return { ok: false, error: 'Formato de fecha inválido.', validacionFallida: 1 };
    }

    const horarioTutorResult = await db.query(
      `SELECT hora_inicio, hora_fin FROM horarios_tutor 
       WHERE tutor_id = $1 AND dia_semana = $2 
       LIMIT 1`,
      [tutorId, diaSemana]
    );

    if (horarioTutorResult.rows.length === 0) {
      return {
        ok: false,
        error: 'La fecha seleccionada debe estar dentro de los días que atiende el tutor.',
        validacionFallida: 1
      };
    }

    const { hora_inicio: horarioInicio, hora_fin: horarioFin } = horarioTutorResult.rows[0];

    // ===== VALIDACIÓN 2: Hora disponible =====
    // 2a: Verificar que está dentro del rango del tutor
    if (haySolapamiento(horarioInicio, horaFin, horarioInicio, horarioFin) === false) {
      // Convertir TIME a HH:MM
      const horaInicioStr = horarioInicio.substring(0, 5);
      const horaFinStr = horarioFin.substring(0, 5);

      if (haySolapamiento(horaInicio, horaFin, horaInicioStr, horaFinStr) === false) {
        return {
          ok: false,
          error: 'El horario seleccionado no está disponible. Verifique que esté dentro del rango de atención del tutor y que no haya otra sesión en ese horario.',
          validacionFallida: 2
        };
      }
    }

    // 2b: Verificar que no hay otras sesiones en ese horario
    const sesionesConflicto = await db.query(
      `SELECT id, hora FROM sesiones 
       WHERE tutor_id = $1 
       AND fecha = $2 
       AND estado IN ('pendiente', 'atendida')`,
      [tutorId, fecha]
    );

    for (const sesion of sesionesConflicto.rows) {
      const horaSession = sesion.hora.substring(0, 5);
      // Asumir duración de 1 hora para sesiones existentes (o consultar duración si está guardada)
      const minutosFin = parseInt(horaSession.split(':')[1]) + 60;
      const horaSessionFin = `${String(parseInt(horaSession.split(':')[0]) + Math.floor(minutosFin / 60)).padStart(2, '0')}:${String(minutosFin % 60).padStart(2, '0')}`;

      if (haySolapamiento(horaInicio, horaFin, horaSession, horaSessionFin)) {
        return {
          ok: false,
          error: 'El horario seleccionado no está disponible. Verifique que esté dentro del rango de atención del tutor y que no haya otra sesión en ese horario.',
          validacionFallida: 2
        };
      }
    }

    // ===== VALIDACIÓN 3: No duplicar con mismo tutor =====
    const sesionDuplicada = await db.query(
      `SELECT id FROM sesiones 
       WHERE estudiante_id = $1 
       AND tutor_id = $2 
       AND estado IN ('pendiente', 'atendida')`,
      [estudianteId, tutorId]
    );

    if (sesionDuplicada.rows.length > 0) {
      return {
        ok: false,
        error: 'Ya tienes una sesión activa programada con este tutor. No puedes agendar otra.',
        validacionFallida: 3
      };
    }

    // ===== VALIDACIÓN 4: Sin traslape con otras tutorías =====
    const sesionesEstudiante = await db.query(
      `SELECT id, hora FROM sesiones 
       WHERE estudiante_id = $1 
       AND fecha = $2 
       AND estado IN ('pendiente', 'atendida')`,
      [estudianteId, fecha]
    );

    for (const sesion of sesionesEstudiante.rows) {
      const horaSession = sesion.hora.substring(0, 5);
      // Asumir duración de 1 hora
      const minutosFin = parseInt(horaSession.split(':')[1]) + 60;
      const horaSessionFin = `${String(parseInt(horaSession.split(':')[0]) + Math.floor(minutosFin / 60)).padStart(2, '0')}:${String(minutosFin % 60).padStart(2, '0')}`;

      if (haySolapamiento(horaInicio, horaFin, horaSession, horaSessionFin)) {
        return {
          ok: false,
          error: 'Tienes otra tutoría agendada en este horario. No puedes agendar dos sesiones el mismo día a la misma hora.',
          validacionFallida: 4
        };
      }
    }

    // ===== TODAS LAS VALIDACIONES PASARON =====
    return { ok: true };

  } catch (error) {
    console.error('[student.session.service] Error en validarProgramacionSesion:', error);
    return { ok: false, error: 'Error al validar la programación de sesión.' };
  }
};

/**
 * Crea una nueva sesión después de pasar validaciones
 * @param {number} tutorId
 * @param {number} estudianteId
 * @param {string} fecha
 * @param {string} horaInicio
 * @param {string} horaFin
 * @param {string} materia
 * @param {string} motivo
 * @returns {Promise<{ok: boolean, data?: any, error?: string}>}
 */
const crearSesion = async (tutorId, estudianteId, fecha, horaInicio, horaFin, materia, motivo) => {
  try {
    const result = await db.query(
      `INSERT INTO sesiones (estudiante_id, tutor_id, fecha, hora, materia, motivo, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 'pendiente')
       RETURNING id, estudiante_id, tutor_id, fecha, hora, materia, motivo, estado, fecha_creacion`,
      [estudianteId, tutorId, fecha, horaInicio, materia, motivo]
    );

    return { ok: true, data: result.rows[0] };
  } catch (error) {
    console.error('[student.session.service] Error en crearSesion:', error);
    return { ok: false, error: 'Error al crear la sesión.' };
  }
};

/**
 * Cancela una sesión (cambia estado, no borra)
 * @param {number} sesionId
 * @param {string} quienCancela - "estudiante" o "tutor"
 * @returns {Promise<{ok: boolean, data?: any, error?: string}>}
 */
const cancelarSesion = async (sesionId, quienCancela) => {
  try {
    const nuevoEstado = quienCancela === 'tutor' ? 'cancelada_tutor' : 'cancelada_estudiante';

    const result = await db.query(
      `UPDATE sesiones 
       SET estado = $1 
       WHERE id = $2 
       RETURNING id, estudiante_id, tutor_id, fecha, hora, estado`,
      [nuevoEstado, sesionId]
    );

    if (result.rows.length === 0) {
      return { ok: false, error: 'Sesión no encontrada.' };
    }

    // Si quien cancela es el tutor, guardar evento para notificaciones
    if (quienCancela === 'tutor') {
      // Aquí el módulo de notificaciones puede leer y procesar
      console.log(`[EVENTO] Sesión ${sesionId} cancelada por tutor - disparar correo al estudiante`);
    }

    return { ok: true, data: result.rows[0] };
  } catch (error) {
    console.error('[student.session.service] Error en cancelarSesion:', error);
    return { ok: false, error: 'Error al cancelar la sesión.' };
  }
};

module.exports = {
  validarProgramacionSesion,
  crearSesion,
  cancelarSesion
};
