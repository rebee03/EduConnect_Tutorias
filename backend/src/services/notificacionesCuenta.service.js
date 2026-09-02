const { enviarCorreo } = require('./email.service');
const {
  correoAprobacion,
  correoRechazo,
  correoBaja,
} = require('../utils/templates/cuenta.templates');

// =====================================================================
// Notificaciones por correo de las decisiones del administrador sobre
// una cuenta (HU-024). Cada función devuelve { ok, ... } y nunca lanza,
// para que el cambio de estado se complete aunque el correo falle.
// =====================================================================

const enviarCorreoAprobacion = (usuario) =>
  enviarCorreo({
    para: usuario.correo,
    asunto: 'EduConnect — Tu cuenta ha sido aprobada',
    html: correoAprobacion(usuario),
  });

const enviarCorreoRechazo = (usuario, motivo) =>
  enviarCorreo({
    para: usuario.correo,
    asunto: 'EduConnect — Estado de tu solicitud de registro',
    html: correoRechazo(usuario, motivo),
  });

const enviarCorreoBaja = (usuario, motivo) =>
  enviarCorreo({
    para: usuario.correo,
    asunto: 'EduConnect — Tu cuenta ha sido desactivada',
    html: correoBaja(usuario, motivo),
  });

module.exports = {
  enviarCorreoAprobacion,
  enviarCorreoRechazo,
  enviarCorreoBaja,
};
