const router = require('express').Router();
const db = require('../db');
const { soloAdmin } = require('../middleware/auth');

router.get('/', (req, res) => {
  const { estado } = req.query;
  const rows = estado
    ? db.prepare('SELECT * FROM espacios WHERE estado=?').all(estado)
    : db.prepare('SELECT * FROM espacios').all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const e = db.prepare('SELECT * FROM espacios WHERE id=?').get(req.params.id);
  e ? res.json(e) : res.status(404).json({ error: 'Espacio no encontrado' });
});

router.post('/', soloAdmin, (req, res) => {
  const { codigo, tipo_vehiculo_id } = req.body;
  if (!codigo || !tipo_vehiculo_id)
    return res.status(400).json({ error: 'codigo y tipo_vehiculo_id son obligatorios' });
  try {
    const r = db.prepare('INSERT INTO espacios (codigo,tipo_vehiculo_id) VALUES (?,?)').run(codigo, tipo_vehiculo_id);
    res.status(201).json({ id: r.lastInsertRowid, codigo, tipo_vehiculo_id, estado: 'libre' });
  } catch {
    res.status(409).json({ error: 'El código ya existe o el tipo de vehículo no es válido' });
  }
});

router.put('/:id', soloAdmin, (req, res) => {
  const { codigo, tipo_vehiculo_id } = req.body;
  if (!codigo || !tipo_vehiculo_id)
    return res.status(400).json({ error: 'codigo y tipo_vehiculo_id son obligatorios' });
  try {
    const r = db.prepare('UPDATE espacios SET codigo=?, tipo_vehiculo_id=? WHERE id=?').run(codigo, tipo_vehiculo_id, req.params.id);
    r.changes ? res.json({ id: +req.params.id, codigo, tipo_vehiculo_id }) : res.status(404).json({ error: 'Espacio no encontrado' });
  } catch {
    res.status(409).json({ error: 'El código ya existe o el tipo de vehículo no es válido' });
  }
});

router.delete('/:id', soloAdmin, (req, res) => {
  try {
    const r = db.prepare('DELETE FROM espacios WHERE id=?').run(req.params.id);
    r.changes ? res.status(204).end() : res.status(404).json({ error: 'Espacio no encontrado' });
  } catch {
    res.status(409).json({ error: 'El espacio tiene registros asociados' });
  }
});
module.exports = router;
