import { useState, useEffect } from 'react';
import { Plus, Users } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { producersService } from '../services';

const ZONES = ['callejon_de_huaylas', 'santa', 'casma', 'huarmey', 'recuay', 'sihuas', 'corongo', 'maranon'];

const initialForm = {
  farm_name: '', zone: 'callejon_de_huaylas', hectares: '', export_since: '', is_active: true, profile_id: '',
};

export default function ProducersPage() {
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadProducers(); }, []);

  async function loadProducers() {
    setLoading(true);
    const { data } = await producersService.getAll();
    setProducers(data);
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
      farm_name: row.farm_name || '',
      zone: row.zone || 'callejon_de_huaylas',
      hectares: row.hectares || '',
      export_since: row.export_since || '',
      is_active: row.is_active ?? true,
      profile_id: row.profile_id || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      hectares: form.hectares ? parseFloat(form.hectares) : null,
      export_since: form.export_since ? parseInt(form.export_since) : null,
    };
    if (editing) {
      await producersService.update(editing.id, payload);
    } else {
      await producersService.create(payload);
    }
    setModalOpen(false);
    setSaving(false);
    loadProducers();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar productor "${row.farm_name}"?`)) {
      await producersService.delete(row.id);
      loadProducers();
    }
  }

  const columns = [
    { header: 'Finca', accessor: 'farm_name', render: (r) => <span className="font-semibold text-ink">{r.farm_name}</span> },
    { header: 'Zona', accessor: 'zone', render: (r) => <span className="admin-badge-primary">{r.zone?.replace(/_/g, ' ')}</span> },
    { header: 'Hectáreas', accessor: 'hectares' },
    { header: 'Exporta desde', accessor: 'export_since' },
    { header: 'Estado', accessor: 'is_active', render: (r) => (
      <span className={r.is_active ? 'admin-badge-success' : 'admin-badge-neutral'}>
        {r.is_active ? 'Activo' : 'Inactivo'}
      </span>
    )},
  ];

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
          <p className="text-ink-muted text-sm mt-1">{producers.length} productores registrados</p>
        </div>
        <button 
          onClick={openCreate} 
          className="admin-btn-primary flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-ink-muted text-sm">Cargando productores...</p>
        </div>
      ) : (
        <div className="admin-card-hover animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <DataTable 
            columns={columns} 
            data={producers} 
            onEdit={openEdit} 
            onDelete={handleDelete} 
          />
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
            <label className="admin-label text-sm">Profile ID</label>
            <input 
              className="admin-input text-sm" 
              value={form.profile_id} 
              onChange={(e) => setForm({ ...form, profile_id: e.target.value })} 
              placeholder="UUID del perfil asociado"
            />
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