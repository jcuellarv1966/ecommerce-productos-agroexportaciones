import { useState, useEffect } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { inquiriesService } from '../services';

const STATUSES = ['pending', 'reviewed', 'quoted', 'closed', 'rejected'];

const statusColors = {
  pending: 'admin-badge-warning',
  reviewed: 'admin-badge-primary',
  quoted: 'admin-badge-success',
  closed: 'admin-badge-neutral',
  rejected: 'admin-badge-danger',
};

const statusLabels = {
  pending: 'Pendiente',
  reviewed: 'Revisada',
  quoted: 'Cotizada',
  closed: 'Cerrada',
  rejected: 'Rechazada',
};

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: 'pending', admin_notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadInquiries(); }, []);

  async function loadInquiries() {
    setLoading(true);
    const { data } = await inquiriesService.getAll();
    setInquiries(data);
    setLoading(false);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ status: row.status || 'pending', admin_notes: row.admin_notes || '' });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    await inquiriesService.update(editing.id, form);
    setModalOpen(false);
    setSaving(false);
    loadInquiries();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar la consulta de "${row.contact_name}"?`)) {
      await inquiriesService.delete(row.id);
      loadInquiries();
    }
  }

  const columns = [
    { header: 'Nombre', accessor: 'contact_name', render: (r) => <span className="font-medium">{r.contact_name || '-'}</span> },
    { header: 'Email', accessor: 'contact_email' },
    { header: 'Producto', render: (r) => r.products?.name || '-' },
    { header: 'Estado', accessor: 'status', render: (r) => (
      <span className={statusColors[r.status] || 'admin-badge-neutral'}>
        {statusLabels[r.status] || r.status}
      </span>
    )},
    { header: 'Fecha', accessor: 'created_at', render: (r) => r.created_at ? new Date(r.created_at).toLocaleDateString('es-ES') : '-' },
    { header: 'Notas', accessor: 'admin_notes', render: (r) => (
      <span className="text-ink-muted truncate max-w-[200px] block">{r.admin_notes || '-'}</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-display font-bold text-ink flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Consultas B2B
        </h1>
        <p className="text-ink-muted text-sm mt-1">{inquiries.length} consultas registradas</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={inquiries} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Gestionar Consulta"
        onSubmit={handleSubmit}
        loading={saving}
        submitLabel="Actualizar"
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label text-sm">Estado</label>
            <select className="admin-input text-sm" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="admin-label text-sm">Notas del Admin</label>
            <textarea
              className="admin-input text-sm min-h-[100px]"
              value={form.admin_notes}
              onChange={(e) => setForm({ ...form, admin_notes: e.target.value })}
              placeholder="Agregar notas internas..."
            />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
