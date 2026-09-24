// =====================================================================
// Middleware de autorización por rol.
// Debe usarse SIEMPRE después de verifyToken (necesita req.user).
// =====================================================================

const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.rol !== 'administrador') {
    return res.status(403).json({ error: 'Acceso restringido a administradores.' });
  }
  next();
};

module.exports = { verifyAdmin };
