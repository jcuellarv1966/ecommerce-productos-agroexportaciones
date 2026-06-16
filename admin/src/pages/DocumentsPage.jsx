import { useState, useEffect } from 'react';
import { Plus, FileText } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { documentsService } from '../services';

const initialForm = { title: '', description: '', category: '', file_url: '', is_active: true };

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadDocuments(); }, []);

  async function loadDocuments() {
    setLoading(true);
    const { data } = await documentsService.getAll();
    setDocuments(data);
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
      category: row.category || '',
      file_url: row.file_url || '',
      is_active: row.is_active ?? true,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    if (editing) {
      await documentsService.update(editing.id, form);
    } else {
      await documentsService.create(form);
    }
    setModalOpen(false);
    setSaving(false);
    loadDocuments();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar documento "${row.title}"?`)) {
      await documentsService.delete(row.id);
      loadDocuments();
    }
  }

  const columns = [
    { header: 'Título', accessor: 'title', render: (r) => <span className="font-medium">{r.title}</span> },
    { header: 'Categoría', accessor: 'category', render: (r) => r.category ? <span className="admin-badge-primary">{r.category}</span> : '-' },
    { header: 'Descripción', accessor: 'description', render: (r) => (
      <span className="text-ink-muted truncate max-w-[250px] block">{r.description || '-'}</span>
    )},
    { header: 'Estado', accessor: 'is_active', render: (r) => (
      <span className={r.is_active ? 'admin-badge-success' : 'admin-badge-neutral'}>
        {r.is_active ? 'Activo' : 'Inactivo'}
      </span>
    )},
    { header: 'Archivo', accessor: 'file_url', render: (r) => r.file_url ? (
      <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">Ver</a>
    ) : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Documentos
          </h1>
          <p className="text-ink-muted text-sm mt-1">{documents.length} documentos registrados</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nuevo Documento
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={documents} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Documento' : 'Nuevo Documento'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Título *</label>
            <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Categoría</label>
            <input className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Protocolo, Formulario, etc." />
          </div>
          <div>
            <label className="admin-label">Descripción</label>
            <textarea className="admin-input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL del Archivo</label>
            <input className="admin-input" value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="https://..." />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="rounded" />
            Activo
          </label>
        </div>
      </CRUDModal>
    </div>
  );
}
