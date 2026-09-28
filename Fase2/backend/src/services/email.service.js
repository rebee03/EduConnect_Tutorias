const nodemailer = require('nodemailer');

/**
 * Configuración del transporte SMTP utilizando Mailhog (desarrollo).
 */
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'mailhog',
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 1025,
    secure: false,
    auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    } : undefined
});

/**
 * Función genérica para enviar correos electrónicos.
 */
const enviarCorreo = async ({ para, asunto, html, texto }) => {
    try {
        const mailOptions = {
            from: process.env.SMTP_FROM || '"EduConnect Soporte" <no-reply@educonnect.edu>',
            to: para,
            subject: asunto,
            text: texto,
            html: html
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

module.exports = {
    enviarCorreo
};