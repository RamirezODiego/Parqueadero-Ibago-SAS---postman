const router = require('express').Router();
const db = require('../db');
const { soloAdmin } = require('../middleware/auth');

router.get('/', (req, res) => res.json(db.prepare('SELECT * FROM tipos_vehiculo').all()));

router.get('/:id', (req, res) => {
  const t = db.prepare('SELECT * FROM tipos_vehiculo WHERE id=?').get(req.params.id);
  t ? res.json(t) : res.status(404).json({ error: 'Tipo de vehículo no encontrado' });
});

router.post('/', soloAdmin, (req, res) => {
  const { nombre, tarifa_hora } = req.body;
  if (!nombre || !(Number(tarifa_hora) >= 0) || tarifa_hora === undefined)
    return res.status(400).json({ error: 'nombre y tarifa_hora (>=0) son obligatorios' });
  try {
    const r = db.prepare('INSERT INTO tipos_vehiculo (nombre,tarifa_hora) VALUES (?,?)').run(nombre, tarifa_hora);
    res.status(201).json({ id: r.lastInsertRowid, nombre, tarifa_hora });
  } catch {
    res.status(409).json({ error: 'El tipo de vehículo ya existe' });
  }
});

router.put('/:id', soloAdmin, (req, res) => {
  const { nombre, tarifa_hora } = req.body;
  if (!nombre || !(Number(tarifa_hora) >= 0) || tarifa_hora === undefined)
    return res.status(400).json({ error: 'nombre y tarifa_hora (>=0) son obligatorios' });
  try {
    const r = db.prepare('UPDATE tipos_vehiculo SET nombre=?, tarifa_hora=? WHERE id=?').run(nombre, tarifa_hora, req.params.id);
    r.changes ? res.json({ id: +req.params.id, nombre, tarifa_hora }) : res.status(404).json({ error: 'Tipo de vehículo no encontrado' });
  } catch {
    res.status(409).json({ error: 'Ya existe un tipo con ese nombre' });
  }
});

router.delete('/:id', soloAdmin, (req, res) => {
  try {
    const r = db.prepare('DELETE FROM tipos_vehiculo WHERE id=?').run(req.params.id);
    r.changes ? res.status(204).end() : res.status(404).json({ error: 'Tipo de vehículo no encontrado' });
  } catch {
    res.status(409).json({ error: 'El tipo tiene vehículos o espacios asociados' });
  }
});
module.exports = router;
