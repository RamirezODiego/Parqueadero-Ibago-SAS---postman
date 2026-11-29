const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

router.post('/registro', (req, res) => {
  const { nombre, email, password, rol = 'operario' } = req.body;
  if (!nombre || !email || !password)
    return res.status(400).json({ error: 'nombre, email y password son obligatorios' });
  if (!['admin', 'operario'].includes(rol))
    return res.status(400).json({ error: "rol debe ser 'admin' u 'operario'" });
  try {
    const r = db.prepare('INSERT INTO usuarios (nombre,email,password,rol) VALUES (?,?,?,?)')
      .run(nombre, email, bcrypt.hashSync(password, 10), rol);
    res.status(201).json({ id: r.lastInsertRowid, nombre, email, rol });
  } catch {
    res.status(409).json({ error: 'El email ya está registrado' });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.prepare('SELECT * FROM usuarios WHERE email=?').get(email);
  if (!u || !bcrypt.compareSync(password || '', u.password))
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  const token = jwt.sign({ id: u.id, email: u.email, rol: u.rol }, process.env.JWT_SECRET || 'dev', { expiresIn: '8h' });
  res.json({ token, rol: u.rol });
});
module.exports = router;
