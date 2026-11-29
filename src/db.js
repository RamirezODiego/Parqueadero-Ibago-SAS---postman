const Database = require('better-sqlite3');
const db = new Database(process.env.DB_PATH || 'parqueadero.db');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'operario' CHECK (rol IN ('admin','operario'))
);
CREATE TABLE IF NOT EXISTS tipos_vehiculo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  tarifa_hora REAL NOT NULL CHECK (tarifa_hora >= 0)
);
CREATE TABLE IF NOT EXISTS espacios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  tipo_vehiculo_id INTEGER NOT NULL REFERENCES tipos_vehiculo(id),
  estado TEXT NOT NULL DEFAULT 'libre' CHECK (estado IN ('libre','ocupado'))
);
CREATE TABLE IF NOT EXISTS vehiculos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  placa TEXT NOT NULL UNIQUE,
  tipo_vehiculo_id INTEGER NOT NULL REFERENCES tipos_vehiculo(id),
  propietario TEXT,
  telefono TEXT
);
CREATE TABLE IF NOT EXISTS registros (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id),
  espacio_id INTEGER REFERENCES espacios(id),
  usuario_id INTEGER REFERENCES usuarios(id),
  fecha_ingreso TEXT NOT NULL,
  fecha_salida TEXT,
  horas INTEGER,
  valor REAL,
  estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','finalizado'))
);`);
if (!db.prepare('SELECT COUNT(*) c FROM tipos_vehiculo').get().c) {
  const ins = db.prepare('INSERT INTO tipos_vehiculo (nombre,tarifa_hora) VALUES (?,?)');
  [['Carro', 4000], ['Moto', 2000], ['Bicicleta', 1000]].forEach(t => ins.run(...t));
}
module.exports = db;
