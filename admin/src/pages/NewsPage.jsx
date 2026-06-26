import { useState, useEffect, useRef } from 'react';
import { Plus, Newspaper, Camera, Loader2, X } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import Combobox from '../components/Combobox';
import { newsService } from '../services';
import { uploadImage } from '../lib/cloudinary';
import { generateSlug } from '../lib/utils';

const initialForm = { title: '', slug: '', summary: '', body: '', category: '', date: '', author: '', image: '', featured: false };

const SORT_OPTIONS = [
  { value: 'title-asc',  label: 'Título (A → Z)' },
  { value: 'title-desc', label: 'Título (Z → A)' },
  { value: 'date-asc',   label: 'Fecha (más antigua)' },
  { value: 'date-desc',  label: 'Fecha (más reciente)' },
];

const CATEGORY_OPTIONS = [
  { label: 'Todas las Categorías', value: '' },
  { label: 'Mercado', value: 'Mercado' },
  { label: 'Regulación', value: 'Regulación' },
  { label: 'Eventos', value: 'Eventos' },
  { label: 'Certificación', value: 'Certificación' },
  { label: 'Calidad', value: 'Calidad' },
  { label: 'Informe', value: 'Informe' },
];

function applySort(data, criterion) {
  return [...data].sort((a, b) => {
    switch (criterion) {
      case 'title-asc':  return (a.title || '').localeCompare(b.title || '', 'es', { sensitivity: 'base' });
      case 'title-desc': return (b.title || '').localeCompare(a.title || '', 'es', { sensitivity: 'base' });
      case 'date-asc':   return new Date(a.date || 0) - new Date(b.date || 0);
      case 'date-desc':  return new Date(b.date || 0) - new Date(a.date || 0);
      default:           return 0;
    }
  });
}

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [previewImage, setPreviewImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Get unique categories for filtering (derived from news data)
  const uniqueCategories = [...new Set(news.map(item => item.category))].filter(Boolean).sort();
  
  // Update CATEGORY_OPTIONS to include dynamic categories from data
  const dynamicCategoryOptions = [
    { label: 'Todas las Categorías', value: '' },
    ...uniqueCategories.map(category => ({ label: category, value: category }))
  ];
  
  // Get filtered and sorted news (filtered by category first, then sorted)
  const filteredNews = news.filter(item => 
    !categoryFilter || item.category === categoryFilter
  );
  
  const sortedNews = applySort(filteredNews, sortBy);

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
    setPreviewImage(null);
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
    setPreviewImage(row.image || null);
    setModalOpen(true);
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const url = await uploadImage(file, 'news');
      setPreviewImage(url);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    setForm((f) => ({ ...f, image: '' }));
  };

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
    { header: 'Fecha', accessor: 'date', render: (r) => r.date ? r.date.split('T')[0] : '-' },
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
    <div className="flex items-center gap-3">
      <div className="w-48">
        <Combobox
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={setSortBy}
          placeholder="Ordenar por..."
          labelKey="label"
          valueKey="value"
          searchPlaceholder="Buscar orden..."
        />
      </div>
      <div className="w-48">
        <Combobox
          options={dynamicCategoryOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
          placeholder="Filtrar por categoría..."
          labelKey="label"
          valueKey="value"
          searchPlaceholder="Buscar categoría..."
        />
      </div>
      <button onClick={openCreate} className="admin-btn-primary">
        <Plus className="w-4 h-4" /> Nueva Noticia
      </button>
    </div>
  </div>

  {loading ? (
    <div className="flex justify-center py-12">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  ) : (
    <DataTable columns={columns} data={sortedNews} onEdit={openEdit} onDelete={handleDelete} />
  )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Noticia' : 'Nueva Noticia'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-5">
          {/* Image upload */}
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-28 h-20 rounded-lg border-2 border-dashed border-border bg-bg-subtle overflow-hidden flex items-center justify-center">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt={form.title || 'Noticia'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-8 h-8 text-ink-muted/40" />
                )}
              </div>
              <label
                htmlFor="news-image-upload"
                className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                title="Subir imagen"
              >
                {uploadingImage ? (
                  <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-primary" />
                )}
                <input
                  ref={fileInputRef}
                  id="news-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploadingImage || saving}
                />
              </label>
              {previewImage && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                  title="Eliminar imagen"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink">
                {form.title || 'Nueva noticia'}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                {previewImage ? 'Imagen subida. Haz clic en la cámara para cambiarla.' : 'Sube una imagen o pega una URL debajo.'}
              </p>
            </div>
          </div>

          {/* URL fallback */}
          <div>
            <label className="admin-label">O pega una URL de imagen</label>
            <input
              className="admin-input text-sm"
              value={form.image}
              onChange={(e) => {
                setForm({ ...form, image: e.target.value });
                setPreviewImage(e.target.value || null);
              }}
              placeholder="https://..."
            />
          </div>

          <hr className="border-border" />

          <div>
            <label className="admin-label">Título *</label>
            <input className="admin-input" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value, slug: generateSlug(e.target.value) }))} required />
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Fecha</label>
              <input type="date" className="admin-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Autor</label>
              <input className="admin-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </div>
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
