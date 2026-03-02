const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

// GET /api/v1/customers
router.get('/', (_req, res) => {
  const customers = db.getAll();
  res.json({ data: customers, total: customers.length });
});

// GET /api/v1/customers/:id
router.get('/:id', (req, res) => {
  const customer = db.getById(req.params.id);
  if (!customer) return res.status(404).json({ error: 'Cliente no encontrado' });
  res.json({ data: customer });
});

// POST /api/v1/customers
router.post('/', (req, res) => {
  const { name, email, phone = '', address = '', status = 'active' } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Los campos name y email son requeridos' });
  }
  const customer = db.create({ id: uuidv4().slice(0, 8), name, email, phone, address, status });
  res.status(201).json({ data: customer, message: 'Cliente creado exitosamente' });
});

// PUT /api/v1/customers/:id
router.put('/:id', (req, res) => {
  const customer = db.update(req.params.id, req.body);
  if (!customer) return res.status(404).json({ error: 'Cliente no encontrado' });
  res.json({ data: customer, message: 'Cliente actualizado exitosamente' });
});

// DELETE /api/v1/customers/:id
router.delete('/:id', (req, res) => {
  const deleted = db.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Cliente no encontrado' });
  res.json({ message: `Cliente ${req.params.id} eliminado exitosamente` });
});

module.exports = router;
