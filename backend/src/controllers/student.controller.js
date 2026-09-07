// =====================================================================
// student.controller.js — Controladores para sesiones de estudiante
// =====================================================================

const { validarProgramacionSesion, crearSesion, cancelarSesion } = require('../services/student.session.service');
// [HU-016] Integrante 4 — notificación por correo cuando el tutor cancela.
const { enviarCorreoCancelacionTutor } = require('../services/notificacionesSesion.service');
const db = require('../config/db');

/**
 * POST /api/student/sesiones
 * Crear una nueva sesión
 */
const crearSesionEstudiante = async (req, res) => {
  try {
    const { tutor_id, fecha, hora_inicio, hora_fin, materia, motivo } = req.body;
    const estudianteId = req.user.id;

    if (!tutor_id || !fecha || !hora_inicio || !hora_fin || !materia || !motivo) {
      return res.status(400).json({
        error: 'Todos los campos son obligatorios (tutor_id, fecha, hora_inicio, hora_fin, materia, motivo).'
      });
    }

    // Validar
    const validacion = await validarProgramacionSesion(
      tutor_id,
      estudianteId,
      fecha,
      hora_inicio,
      hora_fin,
      materia,
      motivo
    );

    if (!validacion.ok) {
      // Determinar código HTTP: 409 para conflictos, 400 para validaciones generales
      const statusCode = validacion.validacionFallida ? 400 : 400;
      return res.status(statusCode).json({
        error: validacion.error,
        validationFailedAt: validacion.validacionFallida
      });
    }

    // Crear sesión
    const crearResult = await crearSesion(tutor_id, estudianteId, fecha, hora_inicio, hora_fin, materia, motivo);

    if (!crearResult.ok) {
      return res.status(500).json({ error: crearResult.error });
    }

    return res.status(201).json({
      message: 'Sesión programada exitosamente.',
      sesion: crearResult.data
    });

  } catch (error) {
    console.error('[student.controller] Error en crearSesionEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * DELETE /api/student/sesiones/:sesion_id
 * Cancelar una sesión
 */
const cancelarSesionEstudiante = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const { quien_cancela } = req.body;
    const usuarioId = req.user.id;

    if (!sesion_id || !quien_cancela) {
      return res.status(400).json({ error: 'Se requiere sesion_id y quien_cancela.' });
    }

    if (!['estudiante', 'tutor'].includes(quien_cancela)) {
      return res.status(400).json({ error: 'quien_cancela debe ser "estudiante" o "tutor".' });
    }

    // Verificar que la sesión existe y que el usuario tiene permiso
    const sesionResult = await db.query(
      'SELECT id, estudiante_id, tutor_id FROM sesiones WHERE id = $1',
      [sesion_id]
    );

    if (sesionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada.' });
    }

    const sesion = sesionResult.rows[0];

    // Verificar permisos
    if (quien_cancela === 'estudiante' && sesion.estudiante_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permiso para cancelar esta sesión.' });
    }

    if (quien_cancela === 'tutor') {
      // Verificar que el usuario autenticado es tutor y es el tutor de la sesión
      const tutorResult = await db.query(
        'SELECT id FROM tutores WHERE usuario_id = $1',
        [usuarioId]
      );

      if (tutorResult.rows.length === 0 || tutorResult.rows[0].id !== sesion.tutor_id) {
        return res.status(403).json({ error: 'No tienes permiso para cancelar esta sesión.' });
      }
    }

    // Cancelar
    const cancelResult = await cancelarSesion(sesion_id, quien_cancela);

    if (!cancelResult.ok) {
      return res.status(500).json({ error: cancelResult.error });
    }

    // [HU-016] Si canceló el TUTOR, se avisa al estudiante por correo.
    // El envío es tolerante a fallos: la cancelación ya se completó, así que
    // un correo fallido nunca tumba la respuesta (regla de rúbrica).
    // `motivo` es opcional en el body; mientras el modal del tutor (Int 5) no
    // lo envíe, se usa un texto de respaldo.
    let correoEnviado = null;
    if (quien_cancela === 'tutor') {
      try {
        const motivo = (req.body.motivo || '').trim() || 'El tutor no especificó un motivo.';

        const datosResult = await db.query(
          `SELECT s.fecha, s.hora, s.materia,
                  est.nombre AS est_nombre, est.apellido AS est_apellido, est.correo AS est_correo,
                  tut.nombre AS tut_nombre, tut.apellido AS tut_apellido
             FROM sesiones s
             JOIN usuarios est ON est.id = s.estudiante_id
             JOIN tutores  t   ON t.id = s.tutor_id
             JOIN usuarios tut ON tut.id = t.usuario_id
            WHERE s.id = $1`,
          [sesion_id]
        );

        if (datosResult.rows.length > 0) {
          const d = datosResult.rows[0];
          const envio = await enviarCorreoCancelacionTutor({
            estudiante: { nombre: d.est_nombre, apellido: d.est_apellido, correo: d.est_correo },
            tutor: { nombre: d.tut_nombre, apellido: d.tut_apellido },
            sesion: { fecha: d.fecha, hora: d.hora, materia: d.materia },
            motivo
          });
          correoEnviado = envio.ok;
        }
      } catch (errCorreo) {
        // La cancelación ya se completó; un fallo aquí no debe tumbar la respuesta.
        console.error('[student.controller] Error al notificar la cancelación por tutor:', errCorreo);
        correoEnviado = false;
      }
    }

    return res.status(200).json({
      message: 'Sesión cancelada exitosamente.',
      sesion_id: sesion_id,
      estado: cancelResult.data.estado,
      cancelada_por: quien_cancela,
      ...(correoEnviado !== null && { correo_enviado: correoEnviado })
    });

  } catch (error) {
    console.error('[student.controller] Error en cancelarSesionEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

module.exports = {
  crearSesionEstudiante,
  cancelarSesionEstudiante
};
