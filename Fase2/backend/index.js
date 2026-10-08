const express = require('express');
const cors = require('cors');
const path = require('path');
const { verifyMailer } = require('./src/config/mailer');
const { transporter, MAIL_FROM } = require('./src/config/mailer');
require('dotenv').config();

const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');
const adminRoutes = require('./src/routes/admin.routes');
const reportesRoutes = require('./src/routes/reportes.routes');
const tutorRoutes = require('./src/routes/tutor.routes');
const studentRoutes = require('./src/routes/student.routes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (fotografías de perfil subidas)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Enrutamiento de la API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/reportes', reportesRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/student', studentRoutes);

// Rutas de apoyo para desarrollo/QA (servicio de correo)
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/dev', require('./src/routes/dev.routes'));
}

// Ruta de comprobación de estado (Health Check)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EduConnect Backend Running' });
});

// Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

const PORT = process.env.PORT || 4000;
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
  verifyMailer();
});


const enviarCorreo = async ({ para, asunto, html, texto, attachments }) => {
  try {
    const info = await transporter.sendMail({
      from: MAIL_FROM,
      to: para,
      subject: asunto,
      text: texto,
      html,
      attachments, // opcional, sirve para el logo con cid
    });
    console.log(`[email-service] Correo enviado a ${para}. ID: ${info.messageId}`);
    return { ok: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[email-service] Error al enviar a ${para}:`, error.message);
    return { ok: false, error: error.message };
  }
};

module.exports = { enviarCorreo };