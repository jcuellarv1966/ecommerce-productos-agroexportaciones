import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, ExternalLink } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { documentsService } from '../services';

const initialForm = { title: '', code: '', type: '', date: '', file_url: '' };

export default function DocumentsPage() {
  const navigate = useNavigate();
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
      code: row.code || '',
      type: row.type || '',
      date: row.date ? row.date.split('T')[0] : '',
      file_url: row.file_url || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { error } = await documentsService.update(editing.id, form);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await documentsService.create(form);
        if (error) throw new Error(error.message);
      }
      setModalOpen(false);
      loadDocuments();
    } catch (err) {
      console.error('[DocumentsPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar el documento.');
    } finally {
      setSaving(false);
    }
  }

  function handleView(row) {
    navigate(`/about/document/${row.id}`);
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar documento "${row.title}"?`)) {
      await documentsService.delete(row.id);
      loadDocuments();
    }
  }

  const columns = [
    { header: 'Código', accessor: 'code', render: (r) => <span className="font-medium">{r.code}</span> },
    { header: 'Título', accessor: 'title', render: (r) => <span className="font-medium">{r.title}</span> },
    { header: 'Tipo', accessor: 'type', render: (r) => r.type ? <span className="admin-badge-primary">{r.type}</span> : '-' },
    { header: 'Fecha', accessor: 'date', render: (r) => r.date ? new Date(r.date).toLocaleDateString('es-ES') : '-' },
    { header: 'Documento', accessor: 'file_url', render: (r) => r.file_url ? <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-sm"><ExternalLink className="w-3.5 h-3.5" /> Ver</a> : <span className="text-ink-soft text-sm">Sin archivo</span> },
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
        <DataTable columns={columns} data={documents} onView={handleView} onEdit={openEdit} onDelete={handleDelete} />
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
            <label className="admin-label">Código *</label>
            <input className="admin-input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="SENASA · ANEXO 1.1.A" />
          </div>
          <div>
            <label className="admin-label">Título *</label>
            <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Tipo</label>
            <select className="admin-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="">Sin tipo</option>
              <option value="Protocolo MIP">Protocolo MIP</option>
              <option value="Formato SENASA">Formato SENASA</option>
              <option value="Reglamento">Reglamento</option>
              <option value="Procedimiento">Procedimiento</option>
            </select>
          </div>
          <div>
            <label className="admin-label">Fecha</label>
            <input type="date" className="admin-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL del documento (file_url)</label>
            <input className="admin-input" value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="https://..." />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
