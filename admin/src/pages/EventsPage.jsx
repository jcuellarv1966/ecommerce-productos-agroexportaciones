import { useState, useEffect } from 'react';
import { Plus, Calendar } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { eventsService } from '../services';

const initialForm = { title: '', description: '', location: '', start_date: '', end_date: '', url: '' };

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
      title: row.title || '',
      description: row.description || '',
      location: row.location || '',
      start_date: row.start_date ? row.start_date.split('T')[0] : '',
      end_date: row.end_date ? row.end_date.split('T')[0] : '',
      url: row.url || '',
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
    if (window.confirm(`¿Eliminar evento "${row.title}"?`)) {
      await eventsService.delete(row.id);
      loadEvents();
    }
  }

  const columns = [
    { header: 'Título', accessor: 'title', render: (r) => <span className="font-medium">{r.title}</span> },
    { header: 'Ubicación', accessor: 'location' },
    { header: 'Inicio', accessor: 'start_date', render: (r) => r.start_date ? new Date(r.start_date).toLocaleDateString('es-ES') : '-' },
    { header: 'Fin', accessor: 'end_date', render: (r) => r.end_date ? new Date(r.end_date).toLocaleDateString('es-ES') : '-' },
    { header: 'URL', accessor: 'url', render: (r) => r.url ? (
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">Enlace</a>
    ) : '-' },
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
            <label className="admin-label">Título *</label>
            <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="col-span-2">
            <label className="admin-label">Descripción</label>
            <textarea className="admin-input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="admin-label">Ubicación</label>
            <input className="admin-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Fecha Inicio</label>
            <input type="date" className="admin-input" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Fecha Fin</label>
            <input type="date" className="admin-input" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="admin-label">URL</label>
            <input className="admin-input" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
