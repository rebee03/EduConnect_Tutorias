const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_educonnect_ayd1';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ error: 'Acceso denegado. No se proporcionó un token de autenticación.' });
  }

  // Soporta formato: "Bearer <token>"
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Evitar que usen el token temporal de la Fase 1 del Admin para consumir endpoints protegidos
    if (decoded.step === '2fa_pending') {
      return res.status(403).json({ error: 'Debes completar la autenticación 2FA para acceder a este recurso.' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Token inválido o expirado.' });
  }
};

module.exports = { verifyToken };