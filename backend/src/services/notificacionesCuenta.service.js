const { enviarCorreo } = require('./email.service');
const {
  correoSolicitudRecibida,
  correoAprobacion,
  correoRechazo,
  correoBaja,
} = require('../utils/templates/cuenta.templates');

// =====================================================================
// Notificaciones por correo de los eventos de una cuenta: acuse de la
// solicitud de registro recibida (HU-001) y las decisiones del
// administrador (HU-024). Cada función devuelve { ok, ... } y nunca
// lanza, para que el flujo de negocio se complete aunque el correo falle.
// =====================================================================

const enviarCorreoSolicitudRecibida = (usuario) =>
  enviarCorreo({
    para: usuario.correo,
    asunto: 'EduConnect — Recibimos tu solicitud de registro',
    html: correoSolicitudRecibida(usuario),
  });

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
  enviarCorreoSolicitudRecibida,
  enviarCorreoAprobacion,
  enviarCorreoRechazo,
  enviarCorreoBaja,
};
