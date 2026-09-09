const { baseTemplate } = require('./base.template');

// =====================================================================
// Plantillas de correo para los eventos del ciclo de vida de una cuenta:
// acuse de la solicitud de registro recibida, y las decisiones del
// administrador (aprobación, rechazo y baja de una cuenta).
// =====================================================================

const formatearFecha = (fecha = new Date()) =>
  fecha.toLocaleDateString('es-GT', { year: 'numeric', month: 'long', day: 'numeric' });

const correoSolicitudRecibida = (usuario) =>
  baseTemplate({
    titulo: `Recibimos tu solicitud de registro, ${usuario.nombre}`,
    cuerpo: `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Tu solicitud de registro como <strong>${usuario.rol}</strong> en EduConnect fue
         recibida el ${formatearFecha()} y quedó en estado
         <strong>pendiente de aprobación</strong>.</p>
      <p>Un administrador revisará tus datos. Te avisaremos por este mismo medio cuando tu
         cuenta sea aprobada o rechazada. Mientras tanto no podrás iniciar sesión.</p>
    `,
  });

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

const correoBaja = (usuario, motivo) =>
  baseTemplate({
    titulo: 'Tu cuenta ha sido desactivada',
    cuerpo: `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Te informamos que tu cuenta de <strong>${usuario.rol}</strong> en EduConnect fue
         <strong>dada de baja</strong> por el administrador el ${formatearFecha()} y ya no
         tiene acceso a la plataforma.</p>
      ${motivo ? `<p><strong>Motivo:</strong> ${motivo}</p>` : ''}
      <p>Si necesitas más información, comunícate con la administración de EduConnect.</p>
    `,
  });

module.exports = {
  correoSolicitudRecibida,
  correoAprobacion,
  correoRechazo,
  correoBaja,
  formatearFecha,
};
