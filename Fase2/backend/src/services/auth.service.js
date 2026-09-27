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
 * Envía el correo de verificación utilizando una plantilla HTML.
 * @param {string} destinatario Correo del usuario.
 * @param {string} token Token único generado.
 * @returns {Promise<{ok: boolean, messageId?: string, error?: string}>}
 */
const enviarCorreoToken = async (destinatario, token) => {
    try {
        const templatePath = path.join(__dirname, '../utils/templates/token-email.html');
        let htmlTemplate = fs.readFileSync(templatePath, 'utf-8');

        htmlTemplate = htmlTemplate
            .replace('{{token}}', token)
            .replace('{{instrucciones}}', 'Usa este código único para completar tu validación o restablecer tu contraseña.');

        const resultado = await enviarCorreo({
            para: destinatario,
            asunto: 'Código de Verificación / Token Único',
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