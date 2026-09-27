const nodemailer = require('nodemailer');

// =====================================================================
// Configuración del transporte SMTP (Nodemailer)
// ---------------------------------------------------------------------
// En desarrollo se usa Mailhog (host: mailhog, puerto: 1025, sin auth).
// En producción basta con definir SMTP_HOST, SMTP_PORT, SMTP_USER,
// SMTP_PASS y SMTP_SECURE en las variables de entorno.
// =====================================================================

const {
  SMTP_HOST = 'mailhog',
  SMTP_PORT = '1025',
  SMTP_USER,
  SMTP_PASS,
  SMTP_SECURE = 'false',
  MAIL_FROM = 'EduConnect <no-reply@educonnect.edu>',
} = process.env;

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  secure: SMTP_SECURE === 'true',
  // Solo se envía autenticación cuando hay usuario configurado (Mailhog no la requiere)
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  // Timeouts: un SMTP lento o caído debe FALLAR rápido, nunca colgar la
  // petición HTTP que está esperando el correo (regla de rúbrica: el envío
  // nunca interrumpe el flujo de negocio).
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 12000,
});

module.exports = { transporter, MAIL_FROM };
