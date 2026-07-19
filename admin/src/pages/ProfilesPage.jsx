import { useState, useEffect, useRef } from 'react';
import { Plus, Users, Loader2, X, Edit, Trash2, Shield, Phone, MapPin, Calendar, CheckCircle, Building2, Camera, ArrowUpDown, Filter, Globe } from 'lucide-react';
import CRUDModal from '../components/Tables/CRUDModal';
import { profilesService } from '../services';
import { uploadAvatar, getAvatarUrl } from '../lib/cloudinary';

const initialForm = {
  email: '',
  full_name: '',
  company_name: '',
  phone: '',
  country: '',
  role: 'producer',
  avatar_url: '',
  bio: '',
  website: '',
  is_verified: false,
};

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [sortBy, setSortBy] = useState('name-asc');
  const [allProfiles, setAllProfiles] = useState([]);
  const [filterRole, setFilterRole] = useState('');
  const fileInputRef = useRef(null);

  const sortOptions = [
    { label: 'Nombre (A-Z)', value: 'name-asc' },
    { label: 'Nombre (Z-A)', value: 'name-desc' },
    { label: 'Empresa (A-Z)', value: 'company-asc' },
    { label: 'Empresa (Z-A)', value: 'company-desc' },
  ];

  const roleOptions = [
    { label: 'Administrador', value: 'admin' },
    { label: 'Productor', value: 'producer' },
    { label: 'Comprador', value: 'buyer' },
  ];

  function applyFilterAndSort(data, role, criterion) {
    const filtered = role ? data.filter((p) => p.role === role) : data;
    return [...filtered].sort((a, b) => {
      switch (criterion) {
        case 'name-asc':  return (a.full_name || '').localeCompare(b.full_name || '');
        case 'name-desc': return (b.full_name || '').localeCompare(a.full_name || '');
        case 'company-asc':  return (a.company_name || '').localeCompare(b.company_name || '');
        case 'company-desc': return (b.company_name || '').localeCompare(a.company_name || '');
        default: return 0;
      }
    });
  }

  useEffect(() => { loadProfiles(); }, []);

  useEffect(() => {
    const timer = setTimeout(() => { loadProfiles(); }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setProfiles(applyFilterAndSort(allProfiles, filterRole, sortBy));
  }, [sortBy, filterRole]);

  async function loadProfiles() {
    setLoading(true);
    try {
      const { data, error } = await profilesService.getAll({ search: searchTerm });
      if (error) {
        console.error('[ProfilesPage] Error loading profiles:', error);
      }
      const raw = data || [];
      setAllProfiles(raw);
      setProfiles(applyFilterAndSort(raw, filterRole, sortBy));
    } catch (err) {
      console.error('[ProfilesPage] Unexpected error:', err);
    }
    setLoading(false);
  }

  async function handleCreate() {
    setEditing(null);
    setForm({ ...initialForm, role: 'producer' });
    setPreviewAvatar(null);
    setModalOpen(true);
  }

  async function handleEdit(profile) {
    setEditing(profile);
    setForm({
      email: profile.email || '',
      full_name: profile.full_name || '',
      company_name: profile.company_name || '',
      phone: profile.phone || '',
      country: profile.country || '',
      role: profile.role || 'producer',
      avatar_url: profile.avatar_url || '',
      bio: profile.bio || '',
      website: profile.website || '',
      is_verified: profile.is_verified ?? false,
    });
    setPreviewAvatar(profile.avatar_url || null);
    setModalOpen(true);
  }

  async function handleDelete(profile) {
    if (!confirm(`¿Estás seguro de eliminar el perfil de ${profile.full_name}?`)) return;
    
    setSaving(true);
    const { error } = await profilesService.delete(profile.id);
    if (error) {
      console.error('[ProfilesPage] Error deleting profile:', error);
      alert('Error al eliminar el perfil');
    } else {
      await loadProfiles();
    }
    setSaving(false);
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
      setPreviewAvatar(url);
      setForm((f) => ({ ...f, avatar_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = () => {
    setPreviewAvatar(null);
    setForm((f) => ({ ...f, avatar_url: '' }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    
    const profileData = {
      email: form.email,
      full_name: form.full_name,
      company_name: form.company_name,
      phone: form.phone,
      country: form.country,
      role: form.role,
      avatar_url: previewAvatar || '',
      bio: form.bio,
      website: form.website,
      is_verified: form.is_verified,
    };
    
    let error = null;
    if (editing) {
      const { error: updateError } = await profilesService.update(editing.id, profileData);
      error = updateError;
    } else {
      const { error: createError } = await profilesService.adminCreate(profileData);
      error = createError;
    }
    
    if (error) {
      console.error('[ProfilesPage] Error saving profile:', error);
      alert('Error al guardar el perfil: ' + error.message);
    } else {
      await loadProfiles();
      setModalOpen(false);
    }
    
    setSaving(false);
  }

  const getRoleColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-700 border-purple-200',
      producer: 'bg-green-100 text-green-700 border-green-200',
      buyer: 'bg-blue-100 text-blue-700 border-blue-200',
    };
    return colors[role] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Administrador',
      producer: 'Productor',
      buyer: 'Comprador',
    };
    return labels[role] || role;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
            Perfiles
          </h1>
          <p className="text-ink-muted text-sm mt-1">
            {filterRole
              ? <>{profiles.length} de {allProfiles.length} perfiles · rol <span className="font-semibold text-primary">{roleOptions.find(r => r.value === filterRole)?.label}</span></>
              : <>Gestiona los perfiles de usuarios (administradores, productores, compradores)</>}
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="btn-primary flex items-center gap-2"
          disabled={saving}
        >
          <Plus className="w-4 h-4" />
          Nuevo Perfil
        </button>
      </div>

      {/* Search + Sort + Filter Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="flex-1 min-w-[220px] bg-white rounded-xl border border-line p-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar perfiles por nombre, empresa o país..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-8 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
            />
            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-ink-muted" />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-ink-muted hover:text-ink transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-xl shadow-sm">
          <ArrowUpDown className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <label htmlFor="profiles-sort" className="text-sm text-ink-muted font-medium whitespace-nowrap">
            Ordenar por:
          </label>
          <select
            id="profiles-sort"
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

        {/* Role Filter */}
        <div className={`flex items-center gap-2 px-3 py-2 bg-white border rounded-xl shadow-sm transition-colors ${
          filterRole ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'
        }`}>
          <Filter className={`w-4 h-4 flex-shrink-0 ${filterRole ? 'text-primary' : 'text-ink-muted'}`} />
          <label htmlFor="profiles-filter-role" className="text-sm text-ink-muted font-medium whitespace-nowrap">
            Rol:
          </label>
          <select
            id="profiles-filter-role"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
          >
            <option value="">Todos los roles</option>
            {roleOptions.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear filter */}
        {filterRole && (
          <button
            onClick={() => setFilterRole('')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary bg-primary/5 border border-primary/20 rounded-xl hover:bg-primary/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar filtro
          </button>
        )}
      </div>

      {/* Grid of cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="text-center py-12 text-ink-muted text-sm">No hay perfiles registrados.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profiles.map((profile) => {
            const avatarUrl = profile.avatar_url;
            return (
              <div key={profile.id} className="admin-card-hover bg-white border border-border rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="avatar-round w-12 h-12 rounded-full overflow-hidden flex items-center justify-center font-bold text-lg flex-shrink-0">
                    {avatarUrl ? (
                      <img src={getAvatarUrl(avatarUrl)} alt={profile.full_name} className="w-full h-full object-cover" />
                    ) : (
                      (profile.full_name?.charAt(0) || '?')
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">{profile.full_name}</p>
                    <p className="text-xs text-ink-muted truncate">{profile.company_name || 'Sin empresa'}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border mt-1 ${getRoleColor(profile.role)}`}>
                      <Shield className="w-3 h-3" />
                      {getRoleLabel(profile.role)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  <p className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" /> <span className="truncate">{profile.company_name || '-'}</span></p>
                  <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" /> <span>{profile.country || '-'}</span></p>
                  <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" /> <span>{profile.phone || '-'}</span></p>
                  {profile.website ? (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline truncate" title={profile.website}>
                      <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{profile.website.replace(/^https?:\/\//, '')}</span>
                    </a>
                  ) : (
                    <p className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" /> <span className="text-ink-muted">-</span></p>
                  )}
                  <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" /> <span>{new Date(profile.created_at).toLocaleDateString('es-ES')}</span></p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 mt-auto border-t border-border">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${profile.is_verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    <CheckCircle className="w-3 h-3" />
                    {profile.is_verified ? 'Verificado' : 'Pendiente'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(profile)}
                      className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(profile)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      title="Eliminar"
                      disabled={saving}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Perfil' : 'Nuevo Perfil'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="relative">
              <div className="avatar-round w-16 h-16 rounded-full overflow-hidden flex items-center justify-center font-bold text-xl">
                {previewAvatar ? (
                  <img
                    src={getAvatarUrl(previewAvatar)}
                    alt={form.full_name || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (form.full_name?.charAt(0) || 'A')
                )}
              </div>
              <label
                htmlFor="profile-avatar-upload"
                className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                title="Cambiar avatar"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-primary" />
                )}
                <input
                  ref={fileInputRef}
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploadingAvatar || saving}
                />
              </label>
              {previewAvatar && (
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
            <div>
              <p className="text-sm font-medium text-ink">{form.full_name || 'Sin nombre'}</p>
              <p className="text-xs text-ink-muted">{getRoleLabel(form.role)}</p>
            </div>
          </div>
          <div>
            <label className="admin-label">Nombre Completo *</label>
            <input
              className="admin-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="admin-label">Empresa</label>
            <input
              className="admin-input"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              placeholder="Nombre de la empresa"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Teléfono</label>
              <input
                className="admin-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+51 999 999 999"
              />
            </div>
            <div>
              <label className="admin-label">Correo Electrónico *</label>
              <input
                className="admin-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="usuario@ejemplo.com"
                required
              />
            </div>
          </div>
          <div>
            <label className="admin-label">País</label>
            <input
              className="admin-input"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="Perú"
            />
          </div>
          <div>
            <label className="admin-label">Sitio Web</label>
            <input
              className="admin-input"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://ejemplo.com"
            />
          </div>
          <div>
            <label className="admin-label">Rol *</label>
            <select
              className="admin-input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
            >
              <option value="producer">Productor</option>
              <option value="admin">Administrador</option>
              <option value="buyer">Comprador</option>
            </select>
          </div>
          <div>
            <label className="admin-label">Biografía</label>
            <textarea
              className="admin-input min-h-[80px]"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Descripción breve del productor o empresa"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_verified"
              checked={form.is_verified}
              onChange={(e) => setForm({ ...form, is_verified: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20"
            />
            <label htmlFor="is_verified" className="text-sm font-medium text-ink cursor-pointer">
              Verificado
            </label>
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
