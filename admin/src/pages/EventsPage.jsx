import { useState, useEffect, useRef } from 'react';
import { Plus, Calendar, Camera, Loader2, X, ArrowUpDown, Edit2, Trash2 } from 'lucide-react';
import CRUDModal from '../components/Tables/CRUDModal';
import Combobox from '../components/Combobox';
import { eventsService } from '../services';
import { uploadImage } from '../lib/cloudinary';
import { generateSlug } from '../lib/utils';

const initialForm = { name: '', slug: '', organizer: '', location: '', country: '', sector: '', date: '', end_date: '', contact: '', image: '', description: '', featured: false };

const SORT_OPTIONS = [
  { value: 'name-asc',       label: 'Nombre (A → Z)' },
  { value: 'name-desc',      label: 'Nombre (Z → A)' },
  { value: 'organizer-asc',  label: 'Organizador (A → Z)' },
  { value: 'organizer-desc', label: 'Organizador (Z → A)' },
  { value: 'date-asc',       label: 'Fecha Inicio (más antigua)' },
  { value: 'date-desc',      label: 'Fecha Inicio (más reciente)' },
  { value: 'country-asc',    label: 'País (A → Z)' },
  { value: 'country-desc',   label: 'País (Z → A)' },
];

function applySort(data, criterion) {
  return [...data].sort((a, b) => {
    switch (criterion) {
      case 'name-asc':       return (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' });
      case 'name-desc':      return (b.name || '').localeCompare(a.name || '', 'es', { sensitivity: 'base' });
      case 'organizer-asc':  return (a.organizer || '').localeCompare(b.organizer || '', 'es', { sensitivity: 'base' });
      case 'organizer-desc': return (b.organizer || '').localeCompare(a.organizer || '', 'es', { sensitivity: 'base' });
      case 'date-asc':       return new Date(a.date || 0) - new Date(b.date || 0);
      case 'date-desc':      return new Date(b.date || 0) - new Date(a.date || 0);
      case 'country-asc':    return (a.country || '').localeCompare(b.country || '', 'es', { sensitivity: 'base' });
      case 'country-desc':   return (b.country || '').localeCompare(a.country || '', 'es', { sensitivity: 'base' });
      default:               return 0;
    }
  });
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');
  const [countryFilter, setCountryFilter] = useState('');

  const [previewImage, setPreviewImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Get unique countries for filtering (derived from events data)
  const uniqueCountries = [...new Set(events.map(event => event.country))].filter(Boolean).sort();
  
  const countryOptions = [
    { label: 'Todos los Países', value: '' },
    ...uniqueCountries.map(country => ({ label: country, value: country }))
  ];
  
  // Get filtered and sorted events
  const filteredEvents = events.filter(event => 
    !countryFilter || event.country === countryFilter
  );
  
  const sortedEvents = applySort(filteredEvents, sortBy);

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
    try {
      if (editing) {
        const { error } = await eventsService.update(editing.id, form);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await eventsService.create(form);
        if (error) throw new Error(error.message);
      }
      setModalOpen(false);
      loadEvents();
    } catch (err) {
      console.error('[EventsPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar el evento.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar evento "${row.name}"?`)) {
      await eventsService.delete(row.id);
      loadEvents();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            Eventos
          </h1>
          <p className="text-ink-muted text-sm mt-1">{events.length} eventos registrados</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Combobox de ordenamiento */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-xl shadow-sm">
            <ArrowUpDown className="w-4 h-4 text-ink-muted flex-shrink-0" />
            <label htmlFor="events-sort" className="text-sm text-ink-muted font-medium whitespace-nowrap">
              Ordenar por:
            </label>
            <select
              id="events-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="w-48">
            <Combobox
              options={countryOptions}
              value={countryFilter}
              onChange={setCountryFilter}
              placeholder="Filtrar por país..."
              labelKey="label"
              valueKey="value"
              searchPlaceholder="Buscar país..."
            />
          </div>
          <button onClick={openCreate} className="admin-btn-primary">
            <Plus className="w-4 h-4" /> Nuevo Evento
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="text-center py-12 text-ink-muted">No se encontraron eventos.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {sortedEvents.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white rounded-xl border border-line overflow-hidden hover:shadow-md hover:border-primary/30 transition-all"
            >
              <div className="aspect-[16/9] bg-bg-subtle overflow-hidden">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink-muted/30">
                    <Calendar className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  {item.featured && (
                    <span className="inline-flex items-center gap-1 text-2xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      Destacado
                    </span>
                  )}
                  {item.country && (
                    <span className="text-2xs font-semibold uppercase tracking-wider text-primary/70 bg-primary/5 px-2 py-0.5 rounded">
                      {item.country}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-ink leading-snug line-clamp-2">{item.name}</h3>
                <p className="text-xs text-ink-muted mt-1.5 line-clamp-2">
                  {[item.organizer, item.location].filter(Boolean).join(' · ') || '—'}
                </p>
                <p className="text-2xs text-ink-muted mt-2">
                  {item.date ? item.date.split('T')[0] : '-'}
                  {item.end_date ? ` → ${item.end_date.split('T')[0]}` : ''}
                </p>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(item)}
                  aria-label="Editar"
                  className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow hover:bg-bg-subtle transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5 text-ink" />
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  aria-label="Eliminar"
                  className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow hover:bg-red-50 transition-colors"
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
              <input className="admin-input" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value, slug: generateSlug(e.target.value) }))} required />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input className="admin-input bg-bg-subtle cursor-not-allowed" value={form.slug} readOnly tabIndex={-1} />
            </div>
            <div>
              <label className="admin-label">Organizador</label>
              <input className="admin-input" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} />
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
