const express = require('express');
const cors = require('cors');
const customersRouter = require('./routes/customers');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Logging básico ───────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/v1/customers', customersRouter);

// ── Health / Readiness probes para Kubernetes ────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', service: 'customers-api', timestamp: new Date().toISOString() });
});

app.get('/ready', (_req, res) => {
  res.json({ status: 'ready' });
});

// ── 404 catch-all ────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`✅ Customers API corriendo en el puerto ${PORT}`);
});

module.exports = app;
