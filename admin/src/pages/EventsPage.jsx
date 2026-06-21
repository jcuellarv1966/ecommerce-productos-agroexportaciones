import { useState, useEffect, useRef } from 'react';
import { Plus, Calendar, Camera, Loader2, X } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { eventsService } from '../services';
import { uploadImage } from '../lib/cloudinary';

const initialForm = { name: '', slug: '', organizer: '', location: '', country: '', sector: '', date: '', end_date: '', contact: '', image: '', description: '', featured: false };

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const [previewImage, setPreviewImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      .replace(/[ñ]/g, 'n')
      .replace(/[ç]/g, 'c')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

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
    setPreviewImage(null);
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
      description: row.description || '',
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
      const url = await uploadImage(file, 'events');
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
    { header: 'Inicio', accessor: 'date', render: (r) => r.date ? r.date.split('T')[0] : '-' },
    { header: 'Fin', accessor: 'end_date', render: (r) => r.end_date ? r.end_date.split('T')[0] : '-' },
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
        <div className="space-y-5">
          {/* Image upload */}
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-28 h-20 rounded-lg border-2 border-dashed border-border bg-bg-subtle overflow-hidden flex items-center justify-center">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt={form.name || 'Evento'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-8 h-8 text-ink-muted/40" />
                )}
              </div>
              <label
                htmlFor="event-image-upload"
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
                  id="event-image-upload"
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
                {form.name || 'Nuevo evento'}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                {previewImage ? 'Imagen subida. Haz clic en la cámara para cambiarla.' : 'Sube una imagen del evento o pega una URL debajo.'}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="admin-label">Nombre *</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input className="admin-input bg-bg-subtle cursor-not-allowed" value={form.slug} readOnly tabIndex={-1} />
            </div>
            <div>
              <label className="admin-label">Organizador</label>
              <input className="admin-input" value={form.organizer} onChange={(e) => {
                const val = e.target.value;
                setForm((prev) => ({ ...prev, organizer: val, slug: generateSlug(val) }));
              }} />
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
            <div className="col-span-2">
              <label className="admin-label">Descripción</label>
              <textarea
                className="admin-input text-sm"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descripción promocional del evento..."
              />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded" />
                Destacado
              </label>
            </div>
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
