const { enviarCorreo } = require('./email.service');
const { correoCancelacionSesionTutor } = require('../utils/templates/sesion.templates');

// =====================================================================
// Notificaciones por correo relacionadas con las sesiones de tutoría.
// [HU-016] Aviso al estudiante cuando el tutor cancela una sesión.
//
// Igual que notificacionesCuenta.service.js: cada función devuelve
// { ok, ... } y NUNCA lanza, para que la cancelación se complete aunque
// el correo falle (regla de rúbrica).
// =====================================================================

/**
 * Envía al estudiante el aviso de que el tutor canceló su sesión.
 *
 * @param {Object} datos
 * @param {Object} datos.estudiante  { nombre, apellido, correo }
 * @param {Object} datos.tutor       { nombre, apellido }
 * @param {Object} datos.sesion      { fecha, hora, materia }
 * @param {string} datos.motivo      Motivo de la cancelación.
 * @returns {Promise<{ok: boolean, messageId?: string, error?: string}>}
 */
const enviarCorreoCancelacionTutor = ({ estudiante, tutor, sesion, motivo }) =>
  enviarCorreo({
    para: estudiante.correo,
    asunto: 'EduConnect — Tu sesión de tutoría fue cancelada',
    html: correoCancelacionSesionTutor({ estudiante, tutor, sesion, motivo }),
  });

module.exports = { enviarCorreoCancelacionTutor };
