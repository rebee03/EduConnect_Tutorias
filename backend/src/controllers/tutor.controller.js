// =====================================================================
// tutor.controller.js — Controladores para endpoints de horarios
// Maneja las peticiones HTTP y delega lógica al service
// =====================================================================

const { crearHorarios, actualizarHorarios, obtenerHorarios } = require('../services/tutor.schedule.service');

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

module.exports = {
  setHorarios,
  updateHorarios,
  getHorarios
};
