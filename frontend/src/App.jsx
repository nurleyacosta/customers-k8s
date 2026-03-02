import React, { useState, useEffect, useCallback } from 'react';
import { customersApi } from './api';
import './App.css';

// ── Iconos SVG inline ─────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" d="M12 5v14M5 12h14"/>
  </svg>
);
const EditIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path strokeLinecap="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6"/><path strokeLinecap="round" d="M19 6l-1 14H6L5 6"/>
    <path strokeLinecap="round" d="M10 11v6M14 11v6"/><path strokeLinecap="round" d="M9 6V4h6v2"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const UserIcon = () => (
  <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

// ── Modal de Formulario ───────────────────────────────────────────────────────
function CustomerModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
    status: customer?.status || 'active',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError('Nombre y correo son obligatorios.');
      return;
    }
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      setError('Error al guardar. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{customer ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre completo *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Ej: Juan García" required />
            </div>
            <div className="form-group">
              <label>Correo electrónico *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="juan@ejemplo.com" required />
            </div>
            <div className="form-group">
              <label>Teléfono</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+57 300 000 0000" />
            </div>
            <div className="form-group">
              <label>Estado</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>Dirección</label>
              <input name="address" value={form.address} onChange={handleChange} placeholder="Calle 100 #15-20, Bogotá" />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : customer ? 'Actualizar' : 'Crear Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Tarjeta de cliente ────────────────────────────────────────────────────────
function CustomerCard({ customer, onEdit, onDelete }) {
  const initials = customer.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <div className="customer-card">
      <div className="card-avatar">{initials}</div>
      <div className="card-body">
        <div className="card-name">{customer.name}</div>
        <div className="card-email">{customer.email}</div>
        {customer.phone && <div className="card-detail">📞 {customer.phone}</div>}
        {customer.address && <div className="card-detail">📍 {customer.address}</div>}
      </div>
      <div className="card-footer">
        <span className={`status-badge ${customer.status}`}>
          {customer.status === 'active' ? 'Activo' : 'Inactivo'}
        </span>
        <div className="card-actions">
          <button className="icon-btn edit" onClick={() => onEdit(customer)} title="Editar"><EditIcon /></button>
          <button className="icon-btn delete" onClick={() => onDelete(customer)} title="Eliminar"><TrashIcon /></button>
        </div>
      </div>
    </div>
  );
}

// ── App Principal ─────────────────────────────────────────────────────────────
export default function App() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [modal, setModal] = useState(null); // null | { mode: 'create' | 'edit', customer? }
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await customersApi.getAll();
      setCustomers(res.data);
    } catch {
      showToast('Error al cargar los clientes.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleSave = async (formData) => {
    if (modal?.customer) {
      await customersApi.update(modal.customer.id, formData);
      showToast('Cliente actualizado correctamente.');
    } else {
      await customersApi.create(formData);
      showToast('Cliente creado correctamente.');
    }
    fetchCustomers();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await customersApi.remove(confirmDelete.id);
      showToast('Cliente eliminado.');
      setConfirmDelete(null);
      fetchCustomers();
    } catch {
      showToast('Error al eliminar.', 'error');
    }
  };

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const activeCount = customers.filter(c => c.status === 'active').length;
  const inactiveCount = customers.filter(c => c.status === 'inactive').length;

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="header-icon"><UserIcon /></div>
            <div>
              <h1>Gestión de Clientes</h1>
              <p>Microservicio K8S · Node.js + React</p>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({ mode: 'create' })}>
            <PlusIcon /> Nuevo Cliente
          </button>
        </div>
      </header>

      <main className="app-main">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-number">{customers.length}</div>
            <div className="stat-label">Total Clientes</div>
          </div>
          <div className="stat-card active">
            <div className="stat-number">{activeCount}</div>
            <div className="stat-label">Activos</div>
          </div>
          <div className="stat-card inactive">
            <div className="stat-number">{inactiveCount}</div>
            <div className="stat-label">Inactivos</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {['all', 'active', 'inactive'].map(s => (
              <button
                key={s}
                className={`filter-tab ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s === 'all' ? 'Todos' : s === 'active' ? 'Activos' : 'Inactivos'}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="empty-state"><div className="spinner" /><p>Cargando clientes...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <UserIcon />
            <p>{search ? 'No se encontraron resultados.' : 'No hay clientes registrados.'}</p>
            {!search && (
              <button className="btn btn-primary" onClick={() => setModal({ mode: 'create' })}>
                <PlusIcon /> Crear el primero
              </button>
            )}
          </div>
        ) : (
          <div className="customers-grid">
            {filtered.map(c => (
              <CustomerCard
                key={c.id}
                customer={c}
                onEdit={customer => setModal({ mode: 'edit', customer })}
                onDelete={setConfirmDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal crear/editar */}
      {modal && (
        <CustomerModal
          customer={modal.customer}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {/* Confirm delete */}
      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal confirm-modal" onClick={e => e.stopPropagation()}>
            <h3>¿Eliminar cliente?</h3>
            <p>Esta acción no se puede deshacer. Se eliminará a <strong>{confirmDelete.name}</strong>.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={handleDelete}>Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
