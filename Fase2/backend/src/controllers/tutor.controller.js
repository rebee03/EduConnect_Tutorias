// =====================================================================
// tutor.controller.js — Controladores para endpoints de horarios
// Maneja las peticiones HTTP y delega lógica al service
// =====================================================================

const { crearHorarios, actualizarHorarios, obtenerHorarios } = require('../services/tutor.schedule.service');
const { registrarPlanEstudio } = require('../services/plan.estudio.service');
const { enviarCorreoCancelacionTutor } = require('../services/notificacionesSesion.service');
const { obtenerEstadisticasTutor } = require('../services/calificacion.service');
const { registrarReporteEstudiante } = require('../services/reporteEstudiante.service');
const { registrarCalificacionEstudiante } = require('../services/calificacionEstudiante.service');
const db = require('../config/db');

/**
 * POST /api/tutor/horarios
 * Establecer horarios iniciales
 */
const setHorarios = async (req, res) => {
  try {
    const { dias_semana, hora_inicio, hora_fin } = req.body;
    const tutorId = req.tutorId; // Viene del middleware verifyTutorRole

    if (!dias_semana || !hora_inicio || !hora_fin) {
      return res.status(400).json({
        error: 'Todos los campos (dias_semana, hora_inicio, hora_fin) son obligatorios.'
      });
    }

    const result = await crearHorarios(tutorId, dias_semana, hora_inicio, hora_fin);

    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    return res.status(201).json({
      message: 'Horarios establecidos exitosamente.',
      ...result.data
    });

  } catch (error) {
    console.error('[tutor.controller] Error en setHorarios:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * PUT /api/tutor/horarios
 * Actualizar horarios (con validación de sesiones activas)
 */
const updateHorarios = async (req, res) => {
  try {
    const { dias_semana, hora_inicio, hora_fin } = req.body;
    const tutorId = req.tutorId;

    if (!dias_semana || !hora_inicio || !hora_fin) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    const result = await actualizarHorarios(tutorId, dias_semana, hora_inicio, hora_fin);

    if (!result.ok) {
      // Si hay conflictos de sesiones, devolver 409
      if (result.conflictingSessions) {
        return res.status(409).json({
          error: result.error,
          conflictingSessions: result.conflictingSessions
        });
      }
      return res.status(400).json({ error: result.error });
    }

    return res.status(200).json({
      message: 'Horarios actualizados exitosamente.',
      ...result.data
    });

  } catch (error) {
    console.error('[tutor.controller] Error en updateHorarios:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/tutor/horarios
 * Obtener mis horarios (del tutor autenticado)
 */
const getHorarios = async (req, res) => {
  try {
    const tutorId = req.tutorId;

    const result = await obtenerHorarios(tutorId);

    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    return res.status(200).json({
      message: 'Horarios obtenidos exitosamente.',
      tutor_id: tutorId,
      horarios: result.data
    });

  } catch (error) {
    console.error('[tutor.controller] Error en getHorarios:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/tutor/sesiones/pendientes
 */
const getSesionesPendientes = async (req, res) => {
  try {
    const tutorId = req.tutorId;

    const query = `
      SELECT s.id, s.fecha, s.hora, s.materia, s.motivo, s.estado,
             json_build_object('nombre', u.nombre, 'apellido', u.apellido, 'correo', u.correo) as estudiante
      FROM sesiones s
      JOIN usuarios u ON s.estudiante_id = u.id
      WHERE s.tutor_id = $1 AND s.estado = 'pendiente'
      ORDER BY s.fecha ASC, s.hora ASC
    `;
    const result = await db.query(query, [tutorId]);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('[tutor.controller] Error en getSesionesPendientes:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * PATCH /api/tutor/sesiones/:id/atender
 * [HU-015] resumen de la sesión + [HU-043] plan de estudio estructurado
 * (dificultades identificadas y recursos recomendados).
 */
const atenderSesion = async (req, res) => {
  try {
    const { id } = req.params;
    const { resumen, dificultades, recursos } = req.body;
    const tutorId = req.tutorId;

    if (!resumen) {
      return res.status(400).json({ error: 'El resumen es obligatorio' });
    }
    if (!dificultades || typeof dificultades !== 'string' || !dificultades.trim()) {
      return res.status(400).json({ error: 'Las dificultades identificadas son obligatorias.' });
    }

    const result = await registrarPlanEstudio(id, tutorId, resumen, dificultades, recursos);

    if (!result.ok) {
      return res.status(result.notFound ? 404 : 400).json({ error: result.error });
    }

    return res.status(200).json({
      message: 'Sesión atendida correctamente',
      planEstudio: result.data
    });
  } catch (error) {
    console.error('[tutor.controller] Error en atenderSesion:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * PATCH /api/tutor/sesiones/:id/cancelar
 */
const cancelarSesionTutor = async (req, res) => {
  try {
    const { id } = req.params;
    const tutorId = req.tutorId;

    const updateResult = await db.query(
      "UPDATE sesiones SET estado = 'cancelada_tutor' WHERE id = $1 AND tutor_id = $2 RETURNING *",
      [id, tutorId]
    );

    if (updateResult.rowCount === 0) return res.status(404).json({ error: 'Sesión no encontrada o no pertenece al tutor' });

    // Obtener info para correo
    const sesionInfo = await db.query(
      `SELECT s.fecha, s.hora, s.materia,
              e.nombre AS est_nombre, e.apellido AS est_apellido, e.correo AS est_correo,
              t.nombre AS tut_nombre, t.apellido AS tut_apellido
       FROM sesiones s
       JOIN usuarios e ON s.estudiante_id = e.id
       JOIN tutores t_obj ON s.tutor_id = t_obj.id
       JOIN usuarios t ON t_obj.usuario_id = t.id
       WHERE s.id = $1`,
      [id]
    );

    if (sesionInfo.rows.length > 0) {
      const d = sesionInfo.rows[0];
      await enviarCorreoCancelacionTutor({
        estudiante: { nombre: d.est_nombre, apellido: d.est_apellido, correo: d.est_correo },
        tutor: { nombre: d.tut_nombre, apellido: d.tut_apellido },
        sesion: { fecha: d.fecha, hora: d.hora, materia: d.materia },
        motivo: 'Cancelada por el tutor.'
      });
    }

    return res.status(200).json({ message: 'Sesión cancelada' });
  } catch (error) {
    console.error('[tutor.controller] Error en cancelarSesionTutor:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/tutor/sesiones/historial
 */
const getHistorialSesiones = async (req, res) => {
  try {
    const tutorId = req.tutorId;

    const query = `
      SELECT s.id, s.fecha, s.hora, s.materia, s.motivo, s.estado, s.resumen,
             json_build_object('nombre', u.nombre, 'apellido', u.apellido, 'correo', u.correo) as estudiante,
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
               WHEN re.id IS NOT NULL THEN json_build_object(
                 'id', re.id,
                 'categoria', re.categoria,
                 'motivo_detalle', re.motivo_detalle,
                 'estado', re.estado,
                 'fecha_creacion', re.fecha_creacion
               )
               ELSE NULL
             END as reporte_estudiante,
             CASE
               WHEN ce.id IS NOT NULL THEN json_build_object(
                 'id', ce.id,
                 'estrellas', ce.estrellas,
                 'comentario', ce.comentario,
                 'fecha_creacion', ce.fecha_creacion
               )
               ELSE NULL
             END as calificacion_estudiante
      FROM sesiones s
      JOIN usuarios u ON s.estudiante_id = u.id
      LEFT JOIN calificaciones_sesion cs ON cs.sesion_id = s.id
      LEFT JOIN reportes_estudiantes re ON re.sesion_id = s.id
      LEFT JOIN calificaciones_estudiante ce ON ce.sesion_id = s.id
      WHERE s.tutor_id = $1 AND s.estado != 'pendiente'
      ORDER BY s.fecha DESC, s.hora DESC
    `;
    const result = await db.query(query, [tutorId]);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('[tutor.controller] Error en getHistorialSesiones:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * GET /api/tutor/estadisticas
 * Obtener estadísticas globales y calificaciones del tutor autenticado
 */
const getEstadisticasTutor = async (req, res) => {
  try {
    const tutorId = req.tutorId;
    const result = await obtenerEstadisticasTutor(tutorId);

    if (!result.ok) {
      return res.status(500).json({ error: result.error });
    }

    return res.status(200).json(result.data);
  } catch (error) {
    console.error('[tutor.controller] Error en getEstadisticasTutor:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * POST /api/tutor/sesiones/:id/reportar-estudiante
 * [HU-045] Registrar un reporte/denuncia del tutor hacia el estudiante
 * de una sesión atendida.
 */
const reportarEstudianteSesion = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoria, motivo_detalle } = req.body;
    const tutorId = req.tutorId;

    const result = await registrarReporteEstudiante(
      Number(id),
      tutorId,
      categoria,
      motivo_detalle
    );

    if (!result.ok) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    return res.status(201).json({
      message: 'Reporte enviado exitosamente a la administración.',
      reporte: result.data
    });
  } catch (error) {
    console.error('[tutor.controller] Error en reportarEstudianteSesion:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

/**
 * POST /api/tutor/sesiones/:id/calificar-estudiante
 * [HU-044] Registrar valoración por estrellas y comentario opcional
 * del tutor hacia el estudiante tras una sesión atendida.
 */
const calificarEstudianteSesion = async (req, res) => {
  try {
    const { id } = req.params;
    const { estrellas, comentario } = req.body;
    const tutorId = req.tutorId;

    const result = await registrarCalificacionEstudiante(
      Number(id),
      tutorId,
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
    console.error('[tutor.controller] Error en calificarEstudianteSesion:', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

module.exports = {
  setHorarios,
  updateHorarios,
  getHorarios,
  getSesionesPendientes,
  atenderSesion,
  cancelarSesionTutor,
  getHistorialSesiones,
  getEstadisticasTutor,
  reportarEstudianteSesion,
  calificarEstudianteSesion
};
