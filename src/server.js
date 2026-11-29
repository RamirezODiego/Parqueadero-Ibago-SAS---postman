const app = require('./app');
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API Parqueadero Ibago SAS en http://localhost:${PORT}`));
