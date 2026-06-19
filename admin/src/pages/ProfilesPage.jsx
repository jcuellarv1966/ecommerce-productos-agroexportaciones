import { useState, useEffect } from 'react';
import { Plus, Users, Loader2, X, Edit, Trash2, Shield, Mail, Phone, MapPin, Calendar, UserCheck } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { profilesService } from '../services';

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  country: '',
  role: 'producer',
  avatar_url: '',
  is_active: true,
};

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { loadProfiles(); }, []);

  async function loadProfiles() {
    setLoading(true);
    const { data, error } = await profilesService.getAll({ search: searchTerm });
    if (error) {
      console.error('[ProfilesPage] Error loading profiles:', error);
    }
    setProfiles(data || []);
    setLoading(false);
  }

  async function handleCreate() {
    setEditing(null);
    setForm(initialForm);
    setModalOpen(true);
  }

  async function handleEdit(profile) {
    setEditing(profile);
    setForm(profile);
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

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    
    const profileData = {
      ...form,
      updated_at: new Date().toISOString(),
    };
    
    let error = null;
    if (editing) {
      const { error: updateError } = await profilesService.update(editing.id, profileData);
      error = updateError;
    } else {
      const { error: createError } = await profilesService.create(profileData);
      error = createError;
    }
    
    if (error) {
      console.error('[ProfilesPage] Error saving profile:', error);
      alert('Error al guardar el perfil');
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

  const columns = [
    {
      key: 'full_name',
      header: 'Nombre',
      render: (profile) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">{profile.full_name}</p>
            <p className="text-xs text-ink-muted">{profile.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Rol',
      render: (profile) => (
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getRoleColor(profile.role)}`}>
          <Shield className="w-3 h-3" />
          {getRoleLabel(profile.role)}
        </span>
      ),
    },
    {
      key: 'country',
      header: 'País',
      render: (profile) => (
        <div className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-ink-muted" />
          <span className="text-sm">{profile.country}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Teléfono',
      render: (profile) => (
        <div className="flex items-center gap-1">
          <Phone className="w-3 h-3 text-ink-muted" />
          <span className="text-sm">{profile.phone}</span>
        </div>
      ),
    },
    {
      key: 'is_active',
      header: 'Estado',
      render: (profile) => (
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${profile.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          <UserCheck className="w-3 h-3" />
          {profile.is_active ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Fecha de creación',
      render: (profile) => (
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-ink-muted" />
          <span className="text-sm">{new Date(profile.created_at).toLocaleDateString('es-ES')}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (profile) => (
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
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Perfiles</h1>
          <p className="text-ink-muted text-sm mt-1">Gestiona los perfiles de usuarios (administradores, productores, compradores)</p>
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

      {/* Search */}
      <div className="bg-white rounded-xl border border-line p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar perfiles por nombre, email o país..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
          <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-ink-muted" />
        </div>
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={profiles}
          emptyMessage="No hay perfiles disponibles"
        />
      )}

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Perfil' : 'Nuevo Perfil'}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        saving={saving}
        fields={
          [
            { name: 'full_name', label: 'Nombre Completo', required: true, icon: Users },
            { name: 'email', label: 'Email', required: true, type: 'email', icon: Mail },
            { name: 'phone', label: 'Teléfono', icon: Phone },
            { name: 'country', label: 'País', icon: MapPin },
            { name: 'role', label: 'Rol', required: true, type: 'select', options: [
              { value: 'producer', label: 'Productor' },
              { value: 'admin', label: 'Administrador' },
              { value: 'buyer', label: 'Comprador' },
            ], icon: Shield },
            { name: 'is_active', label: 'Activo', type: 'checkbox', icon: UserCheck },
          ]
        }
      />
    </div>
  );
}
