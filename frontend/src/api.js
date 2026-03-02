import axios from 'axios';

// En K8S, el frontend llama al backend por el Service Name
const BASE_URL = process.env.REACT_APP_API_URL || '/api/v1';

const api = axios.create({ baseURL: BASE_URL });

export const customersApi = {
  getAll: () => api.get('/customers').then(r => r.data),
  getById: (id) => api.get(`/customers/${id}`).then(r => r.data),
  create: (data) => api.post('/customers', data).then(r => r.data),
  update: (id, data) => api.put(`/customers/${id}`, data).then(r => r.data),
  remove: (id) => api.delete(`/customers/${id}`).then(r => r.data),
};
