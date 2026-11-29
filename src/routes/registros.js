const router = require('express').Router();
const db = require('../db');

const BASE = `SELECT r.*, v.placa FROM registros r JOIN vehiculos v ON v.id = r.vehiculo_id`;

router.get('/', (req, res) => {
  const { estado, placa } = req.query;
  let sql = `${BASE} WHERE 1=1`; const p = [];
  if (estado) { sql += ' AND r.estado=?'; p.push(estado); }
  if (placa) { sql += ' AND v.placa LIKE ?'; p.push(`%${String(placa).toUpperCase()}%`); }
  res.json(db.prepare(sql + ' ORDER BY r.id DESC').all(...p));
});

router.get('/activos', (req, res) =>
  res.json(db.prepare(`${BASE} WHERE r.estado='activo' ORDER BY r.fecha_ingreso`).all()));

router.get('/:id', (req, res) => {
  const r = db.prepare(`${BASE} WHERE r.id=?`).get(req.params.id);
  r ? res.json(r) : res.status(404).json({ error: 'Registro no encontrado' });
});

// Ingreso de un vehículo
router.post('/ingreso', (req, res) => {
  const placa = String(req.body.placa || '').trim().toUpperCase();
  const { tipo_vehiculo_id, espacio_id = null } = req.body;
  if (!placa || !tipo_vehiculo_id)
    return res.status(400).json({ error: 'placa y tipo_vehiculo_id son obligatorios' });
  if (!db.prepare('SELECT 1 FROM tipos_vehiculo WHERE id=?').get(tipo_vehiculo_id))
    return res.status(400).json({ error: 'El tipo de vehículo no existe' });

  const tx = db.transaction(() => {
    let v = db.prepare('SELECT * FROM vehiculos WHERE placa=?').get(placa);
    if (!v) {
      const r = db.prepare('INSERT INTO vehiculos (placa,tipo_vehiculo_id) VALUES (?,?)').run(placa, tipo_vehiculo_id);
      v = { id: r.lastInsertRowid };
    }
    if (db.prepare("SELECT 1 FROM registros WHERE vehiculo_id=? AND estado='activo'").get(v.id))
      return { code: 409, error: 'El vehículo ya se encuentra dentro del parqueadero' };
    if (espacio_id) {
      const e = db.prepare('SELECT * FROM espacios WHERE id=?').get(espacio_id);
      if (!e) return { code: 400, error: 'El espacio no existe' };
      if (e.estado !== 'libre') return { code: 409, error: 'El espacio está ocupado' };
      db.prepare("UPDATE espacios SET estado='ocupado' WHERE id=?").run(espacio_id);
    }
    const fecha = new Date().toISOString();
    const r = db.prepare('INSERT INTO registros (vehiculo_id,espacio_id,usuario_id,fecha_ingreso) VALUES (?,?,?,?)')
      .run(v.id, espacio_id, req.usuario.id, fecha);
    return { code: 201, body: { id: r.lastInsertRowid, placa, espacio_id, fecha_ingreso: fecha, estado: 'activo' } };
  });
  const out = tx();
  out.error ? res.status(out.code).json({ error: out.error }) : res.status(201).json(out.body);
});

// Salida y cobro: horas = minutos/60 redondeado hacia arriba (mínimo 1)
router.put('/:id/salida', (req, res) => {
  const reg = db.prepare("SELECT * FROM registros WHERE id=? AND estado='activo'").get(req.params.id);
  if (!reg) return res.status(404).json({ error: 'Registro activo no encontrado' });
  const tarifa = db.prepare(`SELECT t.tarifa_hora FROM vehiculos v
    JOIN tipos_vehiculo t ON t.id = v.tipo_vehiculo_id WHERE v.id=?`).get(reg.vehiculo_id).tarifa_hora;
  const salida = new Date();
  const minutos = (salida - new Date(reg.fecha_ingreso)) / 60000;
  const horas = Math.max(1, Math.ceil(minutos / 60));
  const valor = horas * tarifa;
  db.transaction(() => {
    db.prepare("UPDATE registros SET fecha_salida=?, horas=?, valor=?, estado='finalizado' WHERE id=?")
      .run(salida.toISOString(), horas, valor, reg.id);
    if (reg.espacio_id) db.prepare("UPDATE espacios SET estado='libre' WHERE id=?").run(reg.espacio_id);
  })();
  res.json({ id: reg.id, fecha_ingreso: reg.fecha_ingreso, fecha_salida: salida.toISOString(), horas, tarifa_hora: tarifa, valor });
});

router.delete('/:id', (req, res) => {
  const reg = db.prepare("SELECT * FROM registros WHERE id=?").get(req.params.id);
  if (!reg) return res.status(404).json({ error: 'Registro no encontrado' });
  db.transaction(() => {
    if (reg.estado === 'activo' && reg.espacio_id)
      db.prepare("UPDATE espacios SET estado='libre' WHERE id=?").run(reg.espacio_id);
    db.prepare('DELETE FROM registros WHERE id=?').run(reg.id);
  })();
  res.status(204).end();
});
module.exports = router;
