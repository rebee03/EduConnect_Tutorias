const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { enviarCorreo } = require('./email.service');

/**
 * Genera un token único seguro y aleatorio.
 * @returns {string} Token en formato hexadecimal.
 */
const generarTokenUnico = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Envía el correo de verificación utilizando una plantilla HTML estructurada.
 * @param {string} destinatario Correo del usuario.
 * @param {string} token Token único generado.
 * @param {string} [tituloCustom] Título opcional para el correo.
 * @param {string} [instruccionesCustom] Instrucciones personalizadas opcionales.
 * @returns {Promise<{ok: boolean, messageId?: string, error?: string}>}
 */
const enviarCorreoToken = async (destinatario, token, tituloCustom, instruccionesCustom) => {
    try {
        // Ruta genérica o específica para plantillas de tokens
        const templatePath = path.join(__dirname, '../utils/templates/token-email.html');
        
        let htmlTemplate;
        
        // Verificamos si existe un archivo HTML físico para la plantilla, de lo contrario construimos una estructura limpia
        if (fs.existsSync(templatePath)) {
            htmlTemplate = fs.readFileSync(templatePath, 'utf-8');
            htmlTemplate = htmlTemplate
                .replace(/{{token}}/g, token)
                .replace(/{{instrucciones}}/g, instruccionesCustom || 'Usa este código único para completar tu validación o restablecer tu contraseña.');
        } else {
            // Plantilla de respaldo embebida por si el archivo físico no se encuentra
            const titulo = tituloCustom || 'Código de Verificación';
            const instrucciones = instruccionesCustom || 'Usa este código único para completar tu validación o restablecer tu contraseña.';
            
            htmlTemplate = `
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
          <tr>
            <td style="background-color: #c4ffe4; padding: 20px 32px;">
              <img src="cid:logo_educonnect" alt="EduConnect Logo" style="max-width: 130px; display: block; height: auto;" />
            </td>
          </tr>
          <tr>
            <td style="padding: 32px; color: #374151; font-size: 16px; line-height: 1.5;">
              <h2 style="color: #111827; margin-top: 0; font-size: 22px;">${titulo}</h2>
              <p>${instrucciones}</p>
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; text-align: center; margin: 24px 0;">
                <span style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #059669;">${token}</span>
              </div>
              <p style="font-size: 14px; color: #6b7280;">Si no solicitaste este código, puedes ignorar este mensaje.</p>
            </td>
          </tr>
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
</html>`;
        }

        const resultado = await enviarCorreo({
            para: destinatario,
            asunto: tituloCustom || 'Código de Verificación / Token Único',
            html: htmlTemplate,
            texto: `Tu token de verificación es: ${token}`
        });

        return resultado;
    } catch (error) {
        console.error(`[auth-service] Error al preparar el correo de token: ${error.message}`);
        return { ok: false, error: error.message };
    }
};

module.exports = {
    generarTokenUnico,
    enviarCorreoToken
};