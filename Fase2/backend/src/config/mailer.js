const nodemailer = require('nodemailer');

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
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 12000,
});

// Se llama una vez al arrancar para detectar credenciales malas de inmediato
const verifyMailer = async () => {
  try {
    await transporter.verify();
    console.log(`[mailer] SMTP listo (${SMTP_HOST}:${SMTP_PORT})`);
  } catch (err) {
    console.error(`[mailer] SMTP NO disponible (${SMTP_HOST}:${SMTP_PORT}):`, err.message);
  }
};

module.exports = { transporter, MAIL_FROM, verifyMailer };