import { useState, useEffect, useRef } from 'react';
import { Plus, Handshake, Camera, Loader2, X, Edit2, Trash2, Search } from 'lucide-react';
import CRUDModal from '../components/Tables/CRUDModal';
import { partnershipsService } from '../services';
import { uploadImage } from '../lib/cloudinary';
import { generateSlug, proxyUrl } from '../lib/utils';

const initialForm = {
  name: '', slug: '', project: '', scope: '', year: String(new Date().getFullYear()),
  status: 'Activo', description: '', image_url: '', objectives: '', is_active: true,
};

const STATUS_OPTIONS = ['Activo', 'En progreso', 'Implementación piloto', 'Completado', 'Standby'];

export default function PartnershipsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const { data } = await partnershipsService.getAll();
    setItems(data);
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
      name: row.name || '',
      slug: row.slug || '',
      project: row.project || '',
      scope: row.scope || '',
      year: row.year || String(new Date().getFullYear()),
      status: row.status || 'Activo',
      description: row.description || '',
      image_url: row.image_url || '',
      objectives: Array.isArray(row.objectives) ? row.objectives.join('\n') : '',
      is_active: row.is_active ?? true,
    });
    setPreviewImage(row.image_url || null);
    setModalOpen(true);
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('El archivo debe ser una imagen.'); return; }
    if (file.size > 5 * 1024 * 1024) { alert('La imagen no debe superar 5MB.'); return; }
    setUploadingImage(true);
    try {
      const url = await uploadImage(file, 'partnerships');
      setPreviewImage(url);
      setForm((f) => ({ ...f, image_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    setForm((f) => ({ ...f, image_url: '' }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: form.slug || generateSlug(form.name),
        objectives: form.objectives
          ? form.objectives.split('\n').map(s => s.trim()).filter(Boolean)
          : [],
      };
      if (editing) {
        const { error } = await partnershipsService.update(editing.id, payload);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await partnershipsService.create(payload);
        if (error) throw new Error(error.message);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      console.error('[PartnershipsPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar la alianza.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar alianza "${row.name}"?`)) {
      await partnershipsService.delete(row.id);
      load();
    }
  }

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (item.name || '').toLowerCase().includes(q)
      || (item.project || '').toLowerCase().includes(q)
      || (item.scope || '').toLowerCase().includes(q);
  });

  const columns = [
    { header: 'Nombre', accessor: 'name', render: (r) => <span className="font-medium">{r.name}</span> },
    { header: 'Proyecto', accessor: 'project', render: (r) => (
      <span className="text-ink-muted truncate max-w-[250px] block">{r.project || '-'}</span>
    )},
    { header: 'Ámbito', accessor: 'scope', render: (r) => (
      <span className="text-ink-muted truncate max-w-[200px] block">{r.scope || '-'}</span>
    )},
    { header: 'Año', accessor: 'year', render: (r) => (
      <span className="admin-badge-neutral">{r.year}</span>
    )},
    { header: 'Estado', accessor: 'status', render: (r) => {
      const statusMap = {
        'Activo': 'success',
        'En progreso': 'warning',
        'Implementación piloto': 'primary',
        'Completado': 'neutral',
        'Standby': 'danger',
      };
      return <span className={`admin-badge-${statusMap[r.status] || 'neutral'}`}>{r.status}</span>;
    }},
    { header: 'Imagen', accessor: 'image_url', render: (r) => r.image_url ? (
      <img src={proxyUrl(r.image_url)} alt="" className="w-8 h-8 rounded-lg object-cover" />
    ) : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Handshake className="w-6 h-6 text-primary" />
            Alianzas Estratégicas
          </h1>
          <p className="text-ink-muted text-sm mt-1">{filteredItems.length} alianzas registradas</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alianzas..."
              className="w-64 pl-9 pr-8 py-2 text-sm rounded-xl bg-white border border-border text-ink placeholder:text-ink-soft focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-bg-subtle transition-colors"
              >
                <X className="h-4 w-4 text-ink-muted" />
              </button>
            )}
          </div>
          <button onClick={openCreate} className="admin-btn-primary">
            <Plus className="w-4 h-4" /> Nueva Alianza
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 text-ink-muted">
          {searchQuery ? 'Sin resultados para la búsqueda.' : 'No se encontraron alianzas.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white rounded-xl border border-line overflow-hidden hover:shadow-md hover:border-primary/30 transition-all"
            >
              {item.image_url ? (
                <div className="aspect-[3/1] bg-stone-100 overflow-hidden">
                  <img src={proxyUrl(item.image_url)} alt={item.project} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
              ) : (
                <div className="aspect-[3/1] bg-bg-subtle flex items-center justify-center text-ink-muted/30">
                  <Handshake className="w-8 h-8" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-primary/70">{item.name}</span>
                  <span className={`ml-auto text-2xs font-medium px-2 py-0.5 rounded-full ${
                    item.status === 'Activo' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                  }`}>{item.status}</span>
                </div>
                <h3 className="text-sm font-semibold text-ink leading-snug line-clamp-2">{item.project}</h3>
                <p className="text-xs text-ink-muted mt-1 line-clamp-2">{item.scope}</p>
                <p className="text-2xs text-ink-muted mt-2">{item.year}</p>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(item)}
                  className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow hover:bg-bg-subtle transition-colors"
                  title="Editar"
                >
                  <Edit2 className="w-3.5 h-3.5 text-ink" />
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow hover:bg-red-50 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 className="w-3.5 h-3.5 text-danger" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Alianza' : 'Nueva Alianza'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-5">
          {/* Image upload */}
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-28 h-20 rounded-lg border-2 border-dashed border-border bg-bg-subtle overflow-hidden flex items-center justify-center">
                {previewImage ? (
                  <img src={proxyUrl(previewImage)} alt={form.name || 'Alianza'} className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-8 h-8 text-ink-muted/40" />
                )}
              </div>
              <label
                htmlFor="partnership-image-upload"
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
                  id="partnership-image-upload"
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
              <p className="text-sm font-medium text-ink">{form.name || 'Nueva alianza'}</p>
              <p className="text-xs text-ink-muted mt-1">
                {previewImage ? 'Imagen subida. Haz clic en la cámara para cambiarla.' : 'Sube una imagen o pega una URL debajo.'}
              </p>
            </div>
          </div>

          <div>
            <label className="admin-label">O pega una URL de imagen</label>
            <input
              className="admin-input text-sm"
              value={form.image_url}
              onChange={(e) => { setForm({ ...form, image_url: e.target.value }); setPreviewImage(e.target.value || null); }}
              placeholder="https://..."
            />
          </div>

          <hr className="border-border" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Nombre *</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value, slug: generateSlug(e.target.value) }))} required />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="admin-label">Proyecto *</label>
            <input className="admin-input" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Ámbito</label>
              <input className="admin-input" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} placeholder="Provincia de Huarmey · Áncash" />
            </div>
            <div>
              <label className="admin-label">Año</label>
              <input className="admin-input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Estado</label>
              <select className="admin-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="admin-label">Activo</label>
              <div className="flex items-center h-10">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded"
                />
                <span className="ml-2 text-sm text-ink-muted">{form.is_active ? 'Visible' : 'Oculto'}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="admin-label">Descripción</label>
            <textarea className="admin-input min-h-[100px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div>
            <label className="admin-label">Objetivos (uno por línea)</label>
            <textarea className="admin-input min-h-[80px]" value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} placeholder="Fortalecer capacidades técnicas&#10;Implementar riego tecnificado&#10;Certificar productores en Global GAP" />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
