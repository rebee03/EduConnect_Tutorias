const nodemailer = require('nodemailer');
const path = require('path');

/**
 * Configuración del transporte SMTP.
 * Soporta variables de entorno o usa Mailhog por defecto en desarrollo.
 */
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'mailhog',
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 1025,
    secure: false, // true para puerto 465, false para 587 u otros
    auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    } : undefined,
    tls: {
        // Evita errores de certificados autofirmados al usar puertos como el 587 (Gmail/otros)
        rejectUnauthorized: false
    }
});

/**
 * Función genérica para enviar correos electrónicos con soporte para plantillas y logo incrustado (CID).
 * @param {Object} opciones
 * @param {string} opciones.para    Destinatario.
 * @param {string} opciones.asunto  Asunto del correo.
 * @param {string} opciones.html    Cuerpo en HTML.
 * @param {string} [opciones.texto] Cuerpo alternativo en texto plano.
 * @param {Array}  [opciones.attachments] Archivos adjuntos personalizados (opcional).
 */
const enviarCorreo = async ({ para, asunto, html, texto, attachments }) => {
    try {
        // Inyecta automáticamente el logo corporativo para las plantillas que usen <img src="cid:logo_educonnect">
        const defaultAttachments = attachments || [
            {
                filename: 'logo.png',
                path: path.join(__dirname, '../../assets/logo.png'), // Sube desde /src/services a /src y luego a /backend/assets/logo.png
                cid: 'logo_educonnect'
            }
        ];

        const mailOptions = {
            from: process.env.SMTP_FROM || '"EduConnect Soporte" <no-reply@educonnect.edu>',
            to: para,
            subject: asunto,
            text: texto,
            html: html,
            attachments: defaultAttachments
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`[email-service] Correo enviado exitosamente a ${para}. ID: ${info.messageId}`);
        
        return { 
            ok: true, 
            messageId: info.messageId 
        };
    } catch (error) {
        console.error(`[email-service] Error al enviar el correo a ${para}:`, error.message);
        return { 
            ok: false, 
            error: error.message 
        };
    }
};

/**
 * Verifica la conexión con el servidor SMTP.
 */
const verificarConexion = async () => {
    try {
        await transporter.verify();
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error.message };
    }
};

module.exports = {
    enviarCorreo,
    verificarConexion
};