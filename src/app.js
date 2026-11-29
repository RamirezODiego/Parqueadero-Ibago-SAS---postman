require('dotenv').config();
const express = require('express');
const auth = require('./middleware/auth');
const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({ api: 'API Parqueadero Ibago SAS', version: '1.0.0' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tipos-vehiculo', auth, require('./routes/tipos'));
app.use('/api/espacios', auth, require('./routes/espacios'));
app.use('/api/vehiculos', auth, require('./routes/vehiculos'));
app.use('/api/registros', auth, require('./routes/registros'));
app.use('/api/reportes', auth, require('./routes/reportes'));

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
module.exports = app;
