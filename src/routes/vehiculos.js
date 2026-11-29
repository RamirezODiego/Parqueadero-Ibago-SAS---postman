const router = require('express').Router();
const db = require('../db');

const placa = p => String(p || '').trim().toUpperCase();

router.get('/', (req, res) => {
  const { placa: q } = req.query;
  const rows = q
    ? db.prepare('SELECT * FROM vehiculos WHERE placa LIKE ?').all(`%${placa(q)}%`)
    : db.prepare('SELECT * FROM vehiculos').all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const v = db.prepare('SELECT * FROM vehiculos WHERE id=?').get(req.params.id);
  v ? res.json(v) : res.status(404).json({ error: 'Vehículo no encontrado' });
});

router.post('/', (req, res) => {
  const { tipo_vehiculo_id, propietario = null, telefono = null } = req.body;
  const p = placa(req.body.placa);
  if (!p || !tipo_vehiculo_id)
    return res.status(400).json({ error: 'placa y tipo_vehiculo_id son obligatorios' });
  try {
    const r = db.prepare('INSERT INTO vehiculos (placa,tipo_vehiculo_id,propietario,telefono) VALUES (?,?,?,?)')
      .run(p, tipo_vehiculo_id, propietario, telefono);
    res.status(201).json({ id: r.lastInsertRowid, placa: p, tipo_vehiculo_id, propietario, telefono });
  } catch {
    res.status(409).json({ error: 'La placa ya existe o el tipo de vehículo no es válido' });
  }
});

router.put('/:id', (req, res) => {
  const { tipo_vehiculo_id, propietario = null, telefono = null } = req.body;
  const p = placa(req.body.placa);
  if (!p || !tipo_vehiculo_id)
    return res.status(400).json({ error: 'placa y tipo_vehiculo_id son obligatorios' });
  try {
    const r = db.prepare('UPDATE vehiculos SET placa=?,tipo_vehiculo_id=?,propietario=?,telefono=? WHERE id=?')
      .run(p, tipo_vehiculo_id, propietario, telefono, req.params.id);
    r.changes ? res.json({ id: +req.params.id, placa: p, tipo_vehiculo_id, propietario, telefono })
              : res.status(404).json({ error: 'Vehículo no encontrado' });
  } catch {
    res.status(409).json({ error: 'La placa ya existe o el tipo de vehículo no es válido' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const r = db.prepare('DELETE FROM vehiculos WHERE id=?').run(req.params.id);
    r.changes ? res.status(204).end() : res.status(404).json({ error: 'Vehículo no encontrado' });
  } catch {
    res.status(409).json({ error: 'El vehículo tiene registros de parqueo asociados' });
  }
});
module.exports = router;
