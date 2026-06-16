import { useState, useEffect } from 'react';
import { Plus, Award } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { certificationsService } from '../services';

const initialForm = { name: '', description: '', logo_url: '' };

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadCertifications(); }, []);

  async function loadCertifications() {
    setLoading(true);
    const { data } = await certificationsService.getAll();
    setCertifications(data);
    setLoading(false);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ name: row.name || '', description: row.description || '', logo_url: row.logo_url || '' });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    if (editing) {
      await certificationsService.update(editing.id, form);
    } else {
      await certificationsService.create(form);
    }
    setModalOpen(false);
    setSaving(false);
    loadCertifications();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar certificación "${row.name}"?`)) {
      await certificationsService.delete(row.id);
      loadCertifications();
    }
  }

  const columns = [
    { header: 'Nombre', accessor: 'name', render: (r) => <span className="font-medium">{r.name}</span> },
    { header: 'Descripción', accessor: 'description', render: (r) => (
      <span className="text-ink-muted truncate max-w-[300px] block">{r.description || '-'}</span>
    )},
    { header: 'Logo', accessor: 'logo_url', render: (r) => r.logo_url ? (
      <img src={r.logo_url} alt={r.name} className="w-8 h-8 rounded-lg object-cover" />
    ) : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Certificaciones
          </h1>
          <p className="text-ink-muted text-sm mt-1">{certifications.length} certificaciones registradas</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nueva Certificación
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={certifications} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Certificación' : 'Nueva Certificación'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Nombre *</label>
            <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Descripción</label>
            <textarea className="admin-input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL del Logo</label>
            <input className="admin-input" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
