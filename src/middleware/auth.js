const jwt = require('jsonwebtoken');
const auth = (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};
auth.soloAdmin = (req, res, next) =>
  req.usuario && req.usuario.rol === 'admin'
    ? next()
    : res.status(403).json({ error: 'Se requiere rol admin' });
module.exports = auth;
