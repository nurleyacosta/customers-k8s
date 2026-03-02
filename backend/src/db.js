// Base de datos en memoria (simula persistencia para el ejercicio)
let customers = [
  {
    id: '1',
    name: 'Juan García',
    email: 'juan.garcia@example.com',
    phone: '+57 300 123 4567',
    address: 'Calle 100 #15-20, Bogotá',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    name: 'María López',
    email: 'maria.lopez@example.com',
    phone: '+57 301 987 6543',
    address: 'Carrera 7 #72-41, Bogotá',
    status: 'active',
    createdAt: '2024-01-15T00:00:00.000Z',
  },
  {
    id: '3',
    name: 'Carlos Rodríguez',
    email: 'carlos.rod@example.com',
    phone: '+57 315 555 0001',
    address: 'Av. El Dorado #90-10, Bogotá',
    status: 'inactive',
    createdAt: '2024-02-01T00:00:00.000Z',
  },
];

module.exports = {
  getAll: () => customers,
  getById: (id) => customers.find((c) => c.id === id),
  create: (data) => {
    const customer = { ...data, createdAt: new Date().toISOString() };
    customers.push(customer);
    return customer;
  },
  update: (id, data) => {
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    customers[idx] = { ...customers[idx], ...data, id };
    return customers[idx];
  },
  remove: (id) => {
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    customers.splice(idx, 1);
    return true;
  },
};
