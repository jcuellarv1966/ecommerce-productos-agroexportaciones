import { useState, useEffect } from 'react';
import { Plus, Newspaper } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { newsService } from '../services';

const initialForm = { title: '', slug: '', summary: '', body: '', category: '', date: '', author: '', image: '', featured: false };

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
      summary: row.summary || '',
      body: row.body || '',
      category: row.category || '',
      date: row.date ? row.date.split('T')[0] : '',
      author: row.author || '',
      image: row.image || '',
      featured: row.featured ?? false,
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
    { header: 'Categoría', accessor: 'category', render: (r) => (
      <span className="admin-badge-primary">{r.category || '-'}</span>
    )},
    { header: 'Resumen', accessor: 'summary', render: (r) => (
      <span className="text-ink-muted truncate max-w-[250px] block">{r.summary || '-'}</span>
    )},
    { header: 'Estado', accessor: 'featured', render: (r) => (
      <span className={r.featured ? 'admin-badge-success' : 'admin-badge-neutral'}>
        {r.featured ? 'Destacada' : 'Normal'}
      </span>
    )},
    { header: 'Imagen', accessor: 'image', render: (r) => r.image ? (
      <img src={r.image} alt="" className="w-8 h-8 rounded-lg object-cover" />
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
            <label className="admin-label">Categoría</label>
            <select className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Sin categoría</option>
              <option value="Mercado">Mercado</option>
              <option value="Regulación">Regulación</option>
              <option value="Eventos">Eventos</option>
              <option value="Certificación">Certificación</option>
              <option value="Calidad">Calidad</option>
              <option value="Informe">Informe</option>
            </select>
          </div>
          <div>
            <label className="admin-label">Resumen</label>
            <textarea className="admin-input min-h-[60px]" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Contenido</label>
            <textarea className="admin-input min-h-[120px]" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Fecha</label>
            <input type="date" className="admin-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Autor</label>
            <input className="admin-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">URL de Imagen</label>
            <input className="admin-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded" />
            Destacada
          </label>
        </div>
      </CRUDModal>
    </div>
  );
}
