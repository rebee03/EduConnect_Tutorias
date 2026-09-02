const { baseTemplate } = require('./base.template');

// =====================================================================
// Plantillas de correo para las decisiones del administrador sobre una
// cuenta: aprobación y rechazo de solicitudes de registro.
// =====================================================================

const formatearFecha = (fecha = new Date()) =>
  fecha.toLocaleDateString('es-GT', { year: 'numeric', month: 'long', day: 'numeric' });

const correoAprobacion = (usuario) =>
  baseTemplate({
    titulo: `¡Tu cuenta fue aprobada, ${usuario.nombre}!`,
    cuerpo: `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Nos alegra informarte que tu cuenta de <strong>${usuario.rol}</strong> fue
         <strong>aprobada</strong> por el administrador el ${formatearFecha()}.</p>
      <p>Ya puedes iniciar sesión en EduConnect con tu correo y contraseña y comenzar
         a usar la plataforma.</p>
    `,
  });

const correoRechazo = (usuario, motivo) =>
  baseTemplate({
    titulo: 'Estado de tu solicitud de registro',
    cuerpo: `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Lamentamos informarte que tu solicitud de registro como <strong>${usuario.rol}</strong>
         fue <strong>rechazada</strong> por el administrador el ${formatearFecha()}.</p>
      <p><strong>Motivo:</strong> ${motivo}</p>
      <p>Si consideras que se trata de un error, comunícate con la administración de EduConnect.</p>
    `,
  });

module.exports = { correoAprobacion, correoRechazo, formatearFecha };
