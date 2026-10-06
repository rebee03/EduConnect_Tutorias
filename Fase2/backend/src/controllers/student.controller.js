// =====================================================================
// student.controller.js — Controladores para sesiones de estudiante
// =====================================================================

const { validarProgramacionSesion, crearSesion, cancelarSesion } = require('../services/student.session.service');
const {
  obtenerPlanEstudioDetalle,
  obtenerPlanesEstudioEstudiante,
  obtenerUltimoPlanEstudioEstudiante
} = require('../services/plan.estudio.service');
const { escribirConstanciaPdf } = require('../utils/planEstudioExport');
// [HU-016] Integrante 4 — notificación por correo cuando el tutor cancela.
const { enviarCorreoCancelacionTutor } = require('../services/notificacionesSesion.service');
const { registrarCalificacion } = require('../services/calificacion.service');
const { registrarReporteTutor } = require('../services/reporteTutor.service');
const db = require('../config/db');

/**
 * GET /api/student/tutores/:tutor_id/horarios
 * Obtiene los horarios configurados y sesiones activas del tutor
 */
const obtenerDisponibilidadTutor = async (req, res) => {
  try {
    const { tutor_id } = req.params; // Este es el usuario_id

    // Obtener el ID real del tutor en la tabla tutores
    const tutorResult = await db.query('SELECT id FROM tutores WHERE usuario_id = $1', [tutor_id]);
    if (tutorResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tutor no encontrado.' });
    }
    const realTutorId = tutorResult.rows[0].id;

    // 1. Obtener horarios configurados del tutor
    const horariosResult = await db.query(
      'SELECT dia_semana, hora_inicio, hora_fin FROM horarios_tutor WHERE tutor_id = $1',
      [realTutorId]
    );

    // 2. Obtener sesiones activas del tutor
    const sesionesResult = await db.query(
      `SELECT fecha, hora 
       FROM sesiones 
       WHERE tutor_id = $1 AND estado = 'pendiente'`,
      [realTutorId]
    );

    return res.status(200).json({
      horarios: horariosResult.rows,
      sesionesOcupadas: sesionesResult.rows
    });
  } catch (error) {
    console.error('[student.controller] Error en obtenerDisponibilidadTutor:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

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

    // Obtener el ID real del tutor en la tabla tutores
    const tutorResult = await db.query('SELECT id FROM tutores WHERE usuario_id = $1', [tutor_id]);
    if (tutorResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tutor no encontrado.' });
    }
    const realTutorId = tutorResult.rows[0].id;

    // Validar
    const validacion = await validarProgramacionSesion(
      realTutorId,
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
    const crearResult = await crearSesion(realTutorId, estudianteId, fecha, hora_inicio, hora_fin, materia, motivo);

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

/**
 * GET /api/student/sesiones
 * Obtiene todas las sesiones del estudiante autenticado (activas e historial)
 */
const getMisSesionesEstudiante = async (req, res) => {
  try {
    const estudianteId = req.user.id;

    const query = `
      SELECT s.id, s.fecha, s.hora, s.materia, s.motivo, s.estado, s.resumen,
             EXISTS (SELECT 1 FROM planes_estudio pe WHERE pe.sesion_id = s.id) AS tiene_plan,
             json_build_object(
               'nombre', u.nombre, 
               'apellido', u.apellido, 
               'correo', u.correo,
               'foto_url', u.foto_url,
               'especialidad', t.especialidad,
               'direccion_tutoria', t.direccion_tutoria
             ) as tutor,
             CASE 
               WHEN cs.id IS NOT NULL THEN json_build_object(
                 'id', cs.id,
                 'estrellas', cs.estrellas,
                 'comentario', cs.comentario,
                 'fecha_creacion', cs.fecha_creacion
               )
               ELSE NULL
             END as calificacion,
             CASE 
               WHEN rt.id IS NOT NULL THEN json_build_object(
                 'id', rt.id,
                 'categoria', rt.categoria,
                 'motivo_detalle', rt.motivo_detalle,
                 'estado', rt.estado,
                 'fecha_creacion', rt.fecha_creacion
               )
               ELSE NULL
             END as reporte
      FROM sesiones s
      JOIN tutores t ON s.tutor_id = t.id
      JOIN usuarios u ON t.usuario_id = u.id
      LEFT JOIN calificaciones_sesion cs ON cs.sesion_id = s.id
      LEFT JOIN reportes_tutores rt ON rt.sesion_id = s.id
      WHERE s.estudiante_id = $1
      ORDER BY s.fecha DESC, s.hora DESC
    `;
    const result = await db.query(query, [estudianteId]);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('[student.controller] Error en getMisSesionesEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/student/planes-estudio
 * Obtiene todos los planes de estudio registrados para las sesiones del estudiante
 */
const getPlanesEstudioEstudiante = async (req, res) => {
  try {
    const estudianteId = req.user.id;
    const result = await obtenerPlanesEstudioEstudiante(estudianteId);

    if (!result.ok) {
      return res.status(500).json({ error: result.error });
    }

    return res.status(200).json(result.data);
  } catch (error) {
    console.error('[student.controller] Error en getPlanesEstudioEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/student/plan-estudio/ultimo
 * Obtiene el detalle completo del último plan de estudio del estudiante
 */
const getUltimoPlanEstudioEstudiante = async (req, res) => {
  try {
    const estudianteId = req.user.id;
    const result = await obtenerUltimoPlanEstudioEstudiante(estudianteId);

    if (!result.ok) {
      return res.status(result.notFound ? 404 : 500).json({ error: result.error });
    }

    return res.status(200).json(result.data);
  } catch (error) {
    console.error('[student.controller] Error en getUltimoPlanEstudioEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/student/sesiones/:sesion_id/plan-estudio
 * [HU-039] Detalle del plan de estudio (dificultades + recursos) de una
 * sesión atendida, con los datos del tutor que la generó.
 */
const getPlanEstudioSesion = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const estudianteId = req.user.id;

    const result = await obtenerPlanEstudioDetalle(sesion_id, estudianteId);

    if (!result.ok) {
      return res.status(404).json({ error: result.error });
    }

    return res.status(200).json(result.data);
  } catch (error) {
    console.error('[student.controller] Error en getPlanEstudioSesion:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/student/sesiones/:sesion_id/plan-estudio.pdf
 * [HU-040] Descarga la constancia en PDF del plan de estudio de una
 * sesión atendida (membrete, tabla de recursos y firma del tutor).
 */
const getPlanEstudioPdf = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const estudianteId = req.user.id;

    const result = await obtenerPlanEstudioDetalle(sesion_id, estudianteId);

    if (!result.ok) {
      return res.status(404).json({ error: result.error });
    }

    escribirConstanciaPdf(res, result.data);
  } catch (error) {
    console.error('[student.controller] Error en getPlanEstudioPdf:', error);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Error al generar la constancia en PDF.' });
    }
    res.end();
  }
};

/**
 * POST /api/student/sesiones/:sesion_id/calificar
 * Registrar valoración por estrellas y comentario opcional
 */
const calificarSesionEstudiante = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const { estrellas, comentario } = req.body;
    const estudianteId = req.user.id;

    const result = await registrarCalificacion(
      Number(sesion_id),
      estudianteId,
      estrellas,
      comentario
    );

    if (!result.ok) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    return res.status(201).json({
      message: 'Calificación registrada exitosamente.',
      calificacion: result.data
    });
  } catch (error) {
    console.error('[student.controller] Error en calificarSesionEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * POST /api/student/sesiones/:sesion_id/reportar
 * Reportar a un tutor tras haber recibido una sesión atendida
 */
const reportarTutorEstudiante = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const { categoria, motivo_detalle } = req.body;
    const estudianteId = req.user.id;

    const result = await registrarReporteTutor(
      Number(sesion_id),
      estudianteId,
      categoria,
      motivo_detalle
    );

    if (!result.ok) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    return res.status(201).json({
      message: 'Reporte registrado y enviado exitosamente al panel de administración.',
      reporte: result.data
    });
  } catch (error) {
    console.error('[student.controller] Error en reportarTutorEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

module.exports = {
  obtenerDisponibilidadTutor,
  crearSesionEstudiante,
  cancelarSesionEstudiante,
  getMisSesionesEstudiante,
  getPlanesEstudioEstudiante,
  getUltimoPlanEstudioEstudiante,
  getPlanEstudioSesion,
  getPlanEstudioPdf,
  calificarSesionEstudiante,
  reportarTutorEstudiante
};

