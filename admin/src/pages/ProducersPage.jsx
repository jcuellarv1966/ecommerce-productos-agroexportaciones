import { useState, useEffect, useRef } from 'react';
import { Plus, Users, Camera, Loader2, X, Package, Award, ArrowUpDown, MapPin } from 'lucide-react';
import CRUDModal from '../components/Tables/CRUDModal';
import Combobox from '../components/Combobox';
import { producersService, profilesService, productsService, productProducersService, certificationsService, producerCertificationsService } from '../services';
import { uploadAvatar, getAvatarUrl } from '../lib/cloudinary';
import { supabase } from '../lib/supabase';

const ZONES = ['callejon_de_huaylas', 'santa', 'casma', 'huarmey', 'recuay', 'sihuas', 'corongo', 'maranon'];

const initialForm = {
  farm_name: '', zone: 'callejon_de_huaylas', address: '', phone: '', contact_email: '', website: '', ruc: '', hectares: '', founded_year: '', export_since: '', is_active: true, profile_id: '', logo_url: '',
};

export default function ProducersPage() {
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  const sortOptions = [
    { label: 'Nombre (A-Z)', value: 'name-asc' },
    { label: 'Nombre (Z-A)', value: 'name-desc' },
    { label: 'Hectáreas (mayor a menor)', value: 'hectares-desc' },
    { label: 'Hectáreas (menor a mayor)', value: 'hectares-asc' },
    { label: 'Año fundación (más reciente)', value: 'founded_desc' },
    { label: 'Año fundación (más antiguo)', value: 'founded_asc' },
  ];
  const [profiles, setProfiles] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [allCertifications, setAllCertifications] = useState([]);
  const [selectedCertifications, setSelectedCertifications] = useState([]);
  const [profileOwnerMap, setProfileOwnerMap] = useState({});
  const [sortBy, setSortBy] = useState('name-asc');
  const [filterZone, setFilterZone] = useState('');
  const [allProducers, setAllProducers] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => { loadProducers(); loadProfiles(); loadAllProducts(); loadCertifications(); }, []);
  useEffect(() => { loadProducers(); }, [sortBy]);
  useEffect(() => { applyFilter(filterZone); }, [filterZone, allProducers]);

  function sortData(data) {
    return [...data].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.farm_name.localeCompare(b.farm_name);
        case 'name-desc':
          return b.farm_name.localeCompare(a.farm_name);
        case 'hectares-desc': {
          const haA = a.hectares || 0;
          const haB = b.hectares || 0;
          return haB - haA;
        }
        case 'hectares-asc': {
          const haA2 = a.hectares || 0;
          const haB2 = b.hectares || 0;
          return haA2 - haB2;
        }
        case 'founded_desc': {
          const fA = a.founded_year || 0;
          const fB = b.founded_year || 0;
          return fB - fA;
        }
        case 'founded_asc': {
          const fA2 = a.founded_year || 0;
          const fB2 = b.founded_year || 0;
          return fA2 - fB2;
        }
        default:
          return 0;
      }
    });
  }

  function applyFilter(zone) {
    const filtered = zone
      ? allProducers.filter((p) => p.zone === zone)
      : allProducers;
    const sorted = sortData(filtered);
    setProducers(sorted);
  }

  async function loadProducers() {
    setLoading(true);
    const { data } = await producersService.getAll();
    const raw = data || [];
    const ownerMap = {};
    raw.forEach((p) => {
      if (p.profile_id) ownerMap[p.profile_id] = p.farm_name;
    });
    setProfileOwnerMap(ownerMap);
    setAllProducers(raw);
    const filtered = filterZone ? raw.filter((p) => p.zone === filterZone) : raw;
    setProducers(sortData(filtered));
    setLoading(false);
  }

  async function loadProfiles() {
    const { data } = await profilesService.getAll();
    setProfiles(data || []);
  }

  async function loadAllProducts() {
    const { data, error } = await productsService.getAllSimple();
    if (error) {
      console.error('[ProducersPage] Error loading products:', error);
    }
    setAllProducts(data || []);
  }

  async function loadCertifications() {
    const { data } = await certificationsService.getAll();
    setAllCertifications(data || []);
  }

  async function loadProducerCertifications(producerId) {
    const { data } = await producerCertificationsService.getByProducer(producerId);
    return (data || []).map((pc) => pc.certification_id).filter(Boolean);
  }

  async function loadProducerProducts(producerId) {
    const { data, error } = await productProducersService.getByProducer(producerId);
    if (error) {
      console.error('[ProducersPage] Error loading producer products:', error);
      return [];
    }
    return (data || []).map((pp) => pp.product_id).filter(Boolean);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setSelectedProducts([]);
    setSelectedCertifications([]);
    setModalOpen(true);
  }

  async function openEdit(row) {
    setEditing(row);
    setForm({
      farm_name: row.farm_name || '',
      zone: row.zone || 'callejon_de_huaylas',
      address: row.address || '',
      phone: row.profiles?.phone || '',
      contact_email: row.profiles?.contact_email || row.profiles?.email || '',
      website: row.social_media?.website || '',
      ruc: row.social_media?.ruc || '',
      hectares: row.hectares || '',
      founded_year: row.founded_year || '',
      export_since: row.export_since || '',
      is_active: row.is_active ?? true,
      profile_id: row.profile_id || '',
      logo_url: row.logo_url || '',
    });
    setSelectedProducts([]);
    setSelectedCertifications([]);
    setModalOpen(true);
    if (row.id) {
      const productIds = await loadProducerProducts(row.id);
      setSelectedProducts(productIds);
      const certIds = await loadProducerCertifications(row.id);
      setSelectedCertifications(certIds);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    // If reassigning a profile already owned by another producer, unlink it first
    if (form.profile_id) {
      const { data: conflict } = await supabase
        .from('producers')
        .select('id, farm_name')
        .eq('profile_id', form.profile_id)
        .neq('id', editing?.id || '00000000-0000-0000-0000-000000000000')
        .maybeSingle();

      if (conflict) {
        const confirmado = window.confirm(
          `El perfil seleccionado está asignado a "${conflict.farm_name}". ` +
          `¿Estás seguro de reasignarlo a este productor? Se desvinculará automáticamente del productor actual.`
        );
        if (!confirmado) {
          setSaving(false);
          return;
        }
        // Unlink from previous owner
        await supabase
          .from('producers')
          .update({ profile_id: null })
          .eq('id', conflict.id);
      }
    }

    const payload = {
      farm_name: form.farm_name,
      zone: form.zone,
      address: form.address,
      profile_id: form.profile_id || null,
      hectares: form.hectares ? parseFloat(form.hectares) : null,
      founded_year: form.founded_year ? parseInt(form.founded_year) : null,
      export_since: form.export_since ? parseInt(form.export_since) : null,
      is_active: form.is_active,
      logo_url: form.logo_url,
    };
    let result;
    if (editing) {
      result = await producersService.update(editing.id, payload);
    } else {
      result = await producersService.create(payload);
    }
    if (result.error) {
      alert('Error al guardar: ' + (result.error.message || 'Error desconocido'));
      setSaving(false);
      return;
    }
    const producerId = editing?.id || result.data?.id;
    if (producerId) {
      // Save phone & email to profiles table
      if (form.profile_id) {
        await supabase
          .from('profiles')
          .update({
            phone: form.phone || null,
            contact_email: form.contact_email || null,
          })
          .eq('id', form.profile_id);
      }
      // Save website to producers.social_media
      const existingSocial = editing?.social_media || {};
      await supabase
        .from('producers')
        .update({ social_media: { ...existingSocial, website: form.website || undefined } })
        .eq('id', producerId);
      await productProducersService.syncByProducer(producerId, selectedProducts);
      await producerCertificationsService.syncByProducer(producerId, selectedCertifications);
    }
    setModalOpen(false);
    setSaving(false);
    loadProducers();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar productor "${row.farm_name}"?`)) {
      const { error } = await producersService.delete(row.id);
      if (error) {
        alert('Error al eliminar: ' + (error.message || 'Error desconocido'));
        return;
      }
      loadProducers();
    }
  }

  const handleAvatarChange = async (e) => {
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

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(file);
      setForm((f) => ({ ...f, logo_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = () => {
    setForm((f) => ({ ...f, logo_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
            Productores
          </h1>
          <p className="text-ink-muted text-sm mt-1">
            {filterZone
              ? <>{producers.length} de {allProducers.length} productores · zona <span className="font-semibold text-primary capitalize">{filterZone.replace(/_/g, ' ')}</span></>
              : <>{producers.length} productores registrados</>}
          </p>
        </div>
        <button 
          onClick={openCreate} 
          className="admin-btn-primary flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {/* Controls: Sort + Filter */}
      <div className="flex flex-wrap items-center gap-3 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {/* Sort */}
        <div className="flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-lg shadow-sm">
          <ArrowUpDown className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <label htmlFor="producers-sort" className="text-sm text-ink-muted font-medium whitespace-nowrap">
            Ordenar por:
          </label>
          <select
            id="producers-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Zone Filter */}
        <div className={`flex items-center gap-2 px-3 py-2 bg-white border rounded-lg shadow-sm transition-colors ${
          filterZone ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'
        }`}>
          <MapPin className={`w-4 h-4 flex-shrink-0 ${filterZone ? 'text-primary' : 'text-ink-muted'}`} />
          <label htmlFor="producers-filter-zone" className="text-sm text-ink-muted font-medium whitespace-nowrap">
            Zona:
          </label>
          <select
            id="producers-filter-zone"
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
          >
            <option value="">Todas las zonas</option>
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>

        {/* Clear filter badge */}
        {filterZone && (
          <button
            onClick={() => setFilterZone('')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary bg-primary/5 border border-primary/20 rounded-lg hover:bg-primary/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar filtro
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-ink-muted text-sm">Cargando productores...</p>
        </div>
      ) : producers.length === 0 ? (
        <div className="text-center py-12 text-ink-muted text-sm">No hay productores registrados.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          {producers.map((r) => {
            const avatarUrl = r.logo_url || r.profiles?.avatar_url;
            const email = r.profiles?.contact_email || r.profiles?.email;
            const ruc = r.social_media?.ruc;
            return (
              <div key={r.id} className="admin-card-hover bg-white border border-border rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">
                    {avatarUrl ? (
                      <img src={getAvatarUrl(avatarUrl)} alt={r.farm_name} className="w-full h-full object-cover" />
                    ) : (
                      r.farm_name?.charAt(0) || 'P'
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">{r.farm_name}</p>
                    {r.profiles?.full_name && (
                      <p className="text-xs text-ink-muted truncate">{r.profiles.full_name}</p>
                    )}
                    <span className="admin-badge-primary mt-1 inline-block">{r.zone?.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  {r.profiles?.phone ? (
                    <a href={`tel:${r.profiles.phone}`} className="flex items-center gap-2 text-ink hover:text-primary">
                      <span className="text-ink-muted">Tel:</span>
                      <span className="font-mono">{r.profiles.phone}</span>
                    </a>
                  ) : (
                    <p className="flex items-center gap-2 text-ink-muted"><span>Tel:</span> <span className="text-xs">—</span></p>
                  )}
                  {email ? (
                    <a href={`mailto:${email}`} className="flex items-center gap-2 text-ink hover:text-primary break-all">
                      <span className="text-ink-muted">Email:</span>
                      <span>{email}</span>
                    </a>
                  ) : (
                    <p className="flex items-center gap-2 text-ink-muted"><span>Email:</span> <span className="text-xs">—</span></p>
                  )}
                  <p className="flex items-center gap-2"><span className="text-ink-muted">RUC:</span> <span className="font-mono">{ruc || '—'}</span></p>
                  <p className="flex items-center gap-2"><span className="text-ink-muted">Hectáreas:</span> <span>{r.hectares || '—'}</span></p>
                  <p className="flex items-center gap-2"><span className="text-ink-muted">Exporta desde:</span> <span>{r.export_since || '—'}</span></p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 mt-auto border-t border-border">
                  <span className={r.is_active ? 'admin-badge-success' : 'admin-badge-neutral'}>
                    {r.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" /> Editar
                    </button>
                    <button
                      onClick={() => handleDelete(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Productor' : 'Nuevo Productor'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="col-span-2 flex justify-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl border border-primary/20">
                {form.logo_url ? (
                  <img
                    src={getAvatarUrl(form.logo_url)}
                    alt={form.farm_name || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  form.farm_name?.charAt(0) || 'P'
                )}
              </div>
              <label
                htmlFor="producer-avatar-upload"
                className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                title="Subir avatar"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-primary" />
                )}
                <input
                  ref={fileInputRef}
                  id="producer-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploadingAvatar || saving}
                />
              </label>
              {form.logo_url && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                  title="Eliminar avatar"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm">Nombre de Finca *</label>
            <input 
              className="admin-input text-sm" 
              value={form.farm_name} 
              onChange={(e) => setForm({ ...form, farm_name: e.target.value })} 
              required 
              placeholder="Ej: Hacienda San José"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Zona</label>
            <select 
              className="admin-input text-sm" 
              value={form.zone} 
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label text-sm">RUC</label>
            <input
              className="admin-input text-sm bg-gray-50"
              value={form.ruc || ''}
              readOnly
              placeholder="Sin RUC registrado"
            />
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm">Dirección</label>
            <input
              className="admin-input text-sm"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Ej: Jr. Comercio 123, Casma"
            />
          </div>
          <div className="col-span-2 grid grid-cols-3 gap-3">
            <div>
              <label className="admin-label text-sm">Teléfono</label>
              <input
                className="admin-input text-sm"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Ej: (043) 278-0006"
              />
            </div>
            <div>
              <label className="admin-label text-sm">Email</label>
              <input
                type="email"
                className="admin-input text-sm"
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                placeholder="Ej: contacto@empresa.com"
              />
            </div>
            <div>
              <label className="admin-label text-sm">Website</label>
              <input
                className="admin-input text-sm"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="Ej: www.empresa.com"
              />
            </div>
          </div>
          <div>
            <label className="admin-label text-sm">Hectáreas</label>
            <input 
              type="number" 
              className="admin-input text-sm" 
              value={form.hectares} 
              onChange={(e) => setForm({ ...form, hectares: e.target.value })} 
              placeholder="Ej: 150.5"
              step="0.1"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Año de fundación</label>
            <input
              type="number"
              className="admin-input text-sm"
              value={form.founded_year}
              onChange={(e) => setForm({ ...form, founded_year: e.target.value })}
              placeholder="Ej: 2005"
              min="1900"
              max="2030"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Exporta desde (año)</label>
            <input 
              type="number" 
              className="admin-input text-sm" 
              value={form.export_since} 
              onChange={(e) => setForm({ ...form, export_since: e.target.value })} 
              placeholder="Ej: 2010"
              min="1900"
              max="2030"
            />
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm">Perfil asociado</label>
            <Combobox
              options={profiles.map((p) => ({
                label: `${p.full_name}${p.company_name ? ` (${p.company_name})` : ''} — ${p.role}`,
                value: p.id,
                disabled: !!profileOwnerMap[p.id] && p.id !== form.profile_id,
                hint: profileOwnerMap[p.id] && p.id !== form.profile_id
                  ? `Ya asignado a ${profileOwnerMap[p.id]}`
                  : '',
              }))}
              value={form.profile_id}
              onChange={(val) => setForm({ ...form, profile_id: val })}
              placeholder="— Seleccionar perfil —"
              searchPlaceholder="Buscar perfil..."
            />
            {form.profile_id && profileOwnerMap[form.profile_id] && (
              <p className="text-xs text-ink-muted mt-1">
                Perfil actualmente asignado a <strong>{profileOwnerMap[form.profile_id]}</strong>
              </p>
            )}
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm flex items-center gap-2">
              <Award className="w-4 h-4" />
              Certificaciones
            </label>
            <div className="flex flex-wrap gap-3">
              {allCertifications.map((cert) => (
                <label key={cert.id} className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-lg cursor-pointer hover:bg-primary/5 hover:border-primary/30 transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedCertifications.includes(cert.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedCertifications((prev) => [...prev, cert.id]);
                      } else {
                        setSelectedCertifications((prev) => prev.filter((id) => id !== cert.id));
                      }
                    }}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20"
                  />
                  <span className="text-sm font-medium text-ink">{cert.name}</span>
                </label>
              ))}
              {allCertifications.length === 0 && (
                <span className="text-ink-muted text-sm">No hay certificaciones disponibles</span>
              )}
            </div>
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm flex items-center gap-2">
              <Package className="w-4 h-4" />
              Productos que produce
            </label>
            <select
              multiple
              className="admin-input text-sm w-full"
              size={Math.min(allProducts.length || 1, 8)}
              value={selectedProducts}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, (opt) => opt.value);
                setSelectedProducts(values);
              }}
            >
              {allProducts.length === 0 && (
                <option value="" disabled>No hay productos disponibles</option>
              )}
              {allProducts.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name} — {prod.category} ({prod.variety})
                </option>
              ))}
            </select>
            <p className="text-xs text-ink-muted mt-1">
              {selectedProducts.length > 0
                ? `${selectedProducts.length} producto(s) seleccionado(s)`
                : 'Mantén Ctrl/Cmd clic para seleccionar múltiples'}
            </p>
          </div>
          <div className="col-span-2">
            <label className="flex items-center gap-3 text-sm">
              <input 
                type="checkbox" 
                checked={form.is_active} 
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })} 
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20"
              />
              <span className="font-medium">Activo</span>
              <span className="text-ink-muted text-xs">El productor aparecerá en el catálogo público</span>
            </label>
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}