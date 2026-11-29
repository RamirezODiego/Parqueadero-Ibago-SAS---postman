const router = require('express').Router();
const db = require('../db');
const { soloAdmin } = require('../middleware/auth');

// Recaudo de un día (por defecto hoy, formato YYYY-MM-DD)
router.get('/recaudo', soloAdmin, (req, res) => {
  const fecha = req.query.fecha || new Date().toISOString().slice(0, 10);
  const r = db.prepare(`SELECT COUNT(*) vehiculos, COALESCE(SUM(valor),0) total
    FROM registros WHERE estado='finalizado' AND substr(fecha_salida,1,10)=?`).get(fecha);
  res.json({ fecha, vehiculos_atendidos: r.vehiculos, total_recaudado: r.total });
});

// Ocupación actual del parqueadero
router.get('/ocupacion', (req, res) => {
  const rows = db.prepare('SELECT estado, COUNT(*) cantidad FROM espacios GROUP BY estado').all();
  const o = { libre: 0, ocupado: 0 };
  rows.forEach(x => (o[x.estado] = x.cantidad));
  res.json({ ...o, total: o.libre + o.ocupado,
    vehiculos_dentro: db.prepare("SELECT COUNT(*) c FROM registros WHERE estado='activo'").get().c });
});
module.exports = router;
