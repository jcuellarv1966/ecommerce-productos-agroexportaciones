import { useState, useEffect } from 'react';
import { Plus, Newspaper } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { newsService } from '../services';

const initialForm = { title: '', slug: '', excerpt: '', content: '', image_url: '', is_published: false };

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadNews(); }, []);

  async function loadNews() {
    setLoading(true);
    const { data } = await newsService.getAll();
    setNews(data);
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
      slug: row.slug || '',
      excerpt: row.excerpt || '',
      content: row.content || '',
      image_url: row.image_url || '',
      is_published: row.is_published ?? false,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    if (editing) {
      await newsService.update(editing.id, form);
    } else {
      await newsService.create(form);
    }
    setModalOpen(false);
    setSaving(false);
    loadNews();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar noticia "${row.title}"?`)) {
      await newsService.delete(row.id);
      loadNews();
    }
  }

  const columns = [
    { header: 'Título', accessor: 'title', render: (r) => <span className="font-medium">{r.title}</span> },
    { header: 'Extracto', accessor: 'excerpt', render: (r) => (
      <span className="text-ink-muted truncate max-w-[250px] block">{r.excerpt || '-'}</span>
    )},
    { header: 'Estado', accessor: 'is_published', render: (r) => (
      <span className={r.is_published ? 'admin-badge-success' : 'admin-badge-warning'}>
        {r.is_published ? 'Publicado' : 'Borrador'}
      </span>
    )},
    { header: 'Imagen', accessor: 'image_url', render: (r) => r.image_url ? (
      <img src={r.image_url} alt="" className="w-8 h-8 rounded-lg object-cover" />
    ) : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-primary" />
            Noticias
          </h1>
          <p className="text-ink-muted text-sm mt-1">{news.length} noticias registradas</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nueva Noticia
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={news} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Noticia' : 'Nueva Noticia'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Título *</label>
            <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Slug</label>
            <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Extracto</label>
            <textarea className="admin-input min-h-[60px]" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Contenido</label>
            <textarea className="admin-input min-h-[120px]" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL de Imagen</label>
            <input className="admin-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="rounded" />
            Publicado
          </label>
        </div>
      </CRUDModal>
    </div>
  );
}
