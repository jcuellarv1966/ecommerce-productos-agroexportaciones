import { useState, useEffect } from 'react';
import { Plus, Calendar } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { eventsService } from '../services';

const initialForm = { name: '', slug: '', organizer: '', location: '', country: '', sector: '', date: '', end_date: '', contact: '', image: '', featured: false };

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadEvents(); }, []);

  async function loadEvents() {
    setLoading(true);
    const { data } = await eventsService.getAll();
    setEvents(data);
    setLoading(false);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      name: row.name || '',
      slug: row.slug || '',
      organizer: row.organizer || '',
      location: row.location || '',
      country: row.country || '',
      sector: row.sector || '',
      date: row.date ? row.date.split('T')[0] : '',
      end_date: row.end_date ? row.end_date.split('T')[0] : '',
      contact: row.contact || '',
      image: row.image || '',
      featured: row.featured ?? false,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    if (editing) {
      await eventsService.update(editing.id, form);
    } else {
      await eventsService.create(form);
    }
    setModalOpen(false);
    setSaving(false);
    loadEvents();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar evento "${row.name}"?`)) {
      await eventsService.delete(row.id);
      loadEvents();
    }
  }

  const columns = [
    { header: 'Nombre', accessor: 'name', render: (r) => <span className="font-medium">{r.name}</span> },
    { header: 'Organizador', accessor: 'organizer' },
    { header: 'Ubicación', accessor: 'location' },
    { header: 'Inicio', accessor: 'date', render: (r) => r.date ? new Date(r.date).toLocaleDateString('es-ES') : '-' },
    { header: 'Fin', accessor: 'end_date', render: (r) => r.end_date ? new Date(r.end_date).toLocaleDateString('es-ES') : '-' },
    { header: 'País', accessor: 'country' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            Eventos
          </h1>
          <p className="text-ink-muted text-sm mt-1">{events.length} eventos registrados</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nuevo Evento
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={events} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Evento' : 'Nuevo Evento'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="admin-label">Nombre *</label>
            <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Slug</label>
            <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Organizador</label>
            <input className="admin-input" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="admin-label">Ubicación</label>
            <input className="admin-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">País</label>
            <input className="admin-input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Sector</label>
            <input className="admin-input" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Fecha Inicio</label>
            <input type="date" className="admin-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Fecha Fin</label>
            <input type="date" className="admin-input" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Contacto</label>
            <input className="admin-input" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL Imagen</label>
            <input className="admin-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </div>
          <div className="col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded" />
              Destacado
            </label>
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
