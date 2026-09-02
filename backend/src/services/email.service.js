const { transporter, MAIL_FROM } = require('../config/mailer');

// =====================================================================
// Servicio de envío de correos transaccionales.
// ---------------------------------------------------------------------
// Regla clave (rúbrica): el envío NUNCA debe tumbar el flujo de negocio.
// Por eso todas las funciones capturan la excepción y devuelven un
// objeto { ok, ... } en lugar de lanzar el error.
// =====================================================================

/**
 * Envía un correo electrónico.
 * @param {Object} opciones
 * @param {string} opciones.para    Destinatario.
 * @param {string} opciones.asunto  Asunto del correo.
 * @param {string} opciones.html    Cuerpo en HTML.
 * @param {string} [opciones.texto] Cuerpo alternativo en texto plano.
 * @returns {Promise<{ok: boolean, messageId?: string, error?: string}>}
 */
const enviarCorreo = async ({ para, asunto, html, texto }) => {
  try {
    const info = await transporter.sendMail({
      from: MAIL_FROM,
      to: para,
      subject: asunto,
      html,
      text: texto,
    });

    console.log(`[email] Enviado a ${para} — "${asunto}" (id: ${info.messageId})`);
    return { ok: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[email] Fallo al enviar a ${para} — "${asunto}": ${error.message}`);
    return { ok: false, error: error.message };
  }
};

/**
 * Verifica la conexión con el servidor SMTP.
 * Útil para el endpoint de salud y la prueba end-to-end.
 * @returns {Promise<{ok: boolean, error?: string}>}
 */
const verificarConexion = async () => {
  try {
    await transporter.verify();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

module.exports = { enviarCorreo, verificarConexion };
