// =====================================================================
// Plantillas de correo para los eventos del ciclo de vida de una cuenta:
// acuse de la solicitud de registro recibida, y las decisiones del
// administrador (aprobación, rechazo y baja de una cuenta).
// =====================================================================

const formatearFecha = (fecha = new Date()) =>
  fecha.toLocaleDateString('es-GT', { year: 'numeric', month: 'long', day: 'numeric' });

const envolverEnBase = (titulo, cuerpo) => `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${titulo}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6; padding: 40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <!-- Cabecera con el logo integrado -->
          <tr>
            <td style="background-color: #c4ffe4; padding: 20px 32px;">
              <img src="cid:logo_educonnect" alt="EduConnect Logo" style="max-width: 130px; display: block; height: auto;" />
            </td>
          </tr>
          <!-- Contenido principal -->
          <tr>
            <td style="padding: 32px; color: #374151; font-size: 16px; line-height: 1.5;">
              <h2 style="color: #111827; margin-top: 0; font-size: 22px;">${titulo}</h2>
              ${cuerpo}
            </td>
          </tr>
          <!-- Pie de página -->
          <tr>
            <td style="background-color: #f9fafb; padding: 16px 32px; text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb;">
              Este es un mensaje automático de EduConnect. Por favor, no respondas a este correo.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const correoSolicitudRecibida = (usuario) =>
  envolverEnBase(
    `Recibimos tu solicitud de registro, ${usuario.nombre}`,
    `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Tu solicitud de registro como <strong>${usuario.rol}</strong> en EduConnect fue
         recibida el ${formatearFecha()} y quedó en estado
         <strong>pendiente de aprobación</strong>.</p>
      <p>Un administrador revisará tus datos. Te avisaremos por este mismo medio cuando tu
         cuenta sea aprobada o rechazada. Mientras tanto no podrás iniciar sesión.</p>
    `
  );

const correoAprobacion = (usuario) =>
  envolverEnBase(
    `¡Tu cuenta fue aprobada, ${usuario.nombre}!`,
    `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Nos alegra informarte que tu cuenta de <strong>${usuario.rol}</strong> fue
         <strong>aprobada</strong> por el administrador el ${formatearFecha()}.</p>
      <p>Para tu primer inicio de sesión, utiliza el siguiente token de activación:</p>
      
      <div style="background-color: #f3f4f6; border: 1px dashed #d1d5db; padding: 12px; text-align: center; font-size: 18px; font-family: monospace; font-weight: bold; color: #111827; margin: 20px 0; border-radius: 6px;">
        ${usuario.token_recuperacion || 'N/A'}
      </div>

      <p>Selecciona la opción <em>"Es mi primer inicio de sesión (Tengo un token)"</em> en la plataforma e ingresa este código junto con tu correo.</p>
    `
  );

const correoRechazo = (usuario, motivo) =>
  envolverEnBase(
    'Estado de tu solicitud de registro',
    `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Lamentamos informarte que tu solicitud de registro como <strong>${usuario.rol}</strong>
         fue <strong>rechazada</strong> por el administrador el ${formatearFecha()}.</p>
      <p><strong>Motivo:</strong> ${motivo}</p>
      <p>Si consideras que se trata de un error, comunícate con la administración de EduConnect.</p>
    `
  );

const correoBaja = (usuario, motivo) =>
  envolverEnBase(
    'Tu cuenta ha sido desactivada',
    `
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Te informamos que tu cuenta de <strong>${usuario.rol}</strong> en EduConnect fue
         <strong>dada de baja</strong> por el administrador el ${formatearFecha()} y ya no
         tiene acceso a la plataforma.</p>
      ${motivo ? `<p><strong>Motivo:</strong> ${motivo}</p>` : ''}
      <p>Si necesitas más información, comunícate con la administración de EduConnect.</p>
    `
  );

module.exports = {
  correoSolicitudRecibida,
  correoAprobacion,
  correoRechazo,
  correoBaja,
  formatearFecha,
};