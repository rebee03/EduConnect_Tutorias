const express = require('express');

const router = express.Router();

const { enviarCorreo, verificarConexion } = require('../services/email.service');
const { baseTemplate } = require('../utils/templates/base.template');

// =====================================================================
// Rutas de apoyo para desarrollo y QA del servicio de correo.
// Se montan únicamente cuando NODE_ENV !== 'production' (ver index.js).
// =====================================================================

// GET /api/dev/email/health — comprueba la conexión con el servidor SMTP
router.get('/email/health', async (req, res) => {
  const estado = await verificarConexion();
  return res.status(estado.ok ? 200 : 503).json(estado);
});

// POST /api/dev/email/test — envío de prueba end-to-end
// body: { "para": "destinatario@correo.com" }
router.post('/email/test', async (req, res) => {
  const { para } = req.body;

  if (!para) {
    return res.status(400).json({ error: 'Debes indicar el campo "para" con el correo destino.' });
  }

  const html = baseTemplate({
    titulo: 'Correo de prueba',
    cuerpo: `
      <p>Este es un correo de prueba del servicio transaccional de <strong>EduConnect</strong>.</p>
      <p>Si lo estás viendo, el transporte SMTP quedó configurado correctamente.</p>
    `,
  });

  const resultado = await enviarCorreo({
    para,
    asunto: 'EduConnect — Correo de prueba',
    html,
  });

  return res.status(resultado.ok ? 200 : 502).json(resultado);
});

module.exports = router;
