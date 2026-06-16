import { useState, useEffect } from 'react';
import { UserCheck } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { profilesService } from '../services';

const ROLES = ['admin', 'producer', 'buyer'];

const roleColors = {
  admin: 'admin-badge-danger',
  producer: 'admin-badge-primary',
  buyer: 'admin-badge-success',
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ role: 'buyer', full_name: '', company_name: '', country: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setLoading(true);
    const { data } = await profilesService.getAll();
    setUsers(data);
    setLoading(false);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      role: row.role || 'buyer',
      full_name: row.full_name || '',
      company_name: row.company_name || '',
      country: row.country || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    await profilesService.update(editing.id, form);
    setModalOpen(false);
    setSaving(false);
    loadUsers();
  }

  const columns = [
    { header: 'Nombre', accessor: 'full_name', render: (r) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
          {(r.full_name || '?').charAt(0).toUpperCase()}
        </div>
        <span className="font-medium">{r.full_name || '-'}</span>
      </div>
    )},
    { header: 'Email', accessor: 'email' },
    { header: 'Rol', accessor: 'role', render: (r) => (
      <span className={roleColors[r.role] || 'admin-badge-neutral'}>{r.role}</span>
    )},
    { header: 'Empresa', accessor: 'company_name', render: (r) => r.company_name || '-' },
    { header: 'País', accessor: 'country', render: (r) => r.country || '-' },
    { header: 'Verificado', accessor: 'is_verified', render: (r) => (
      <span className={r.is_verified ? 'admin-badge-success' : 'admin-badge-neutral'}>
        {r.is_verified ? 'Sí' : 'No'}
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
          <UserCheck className="w-6 h-6 text-primary" />
          Usuarios
        </h1>
        <p className="text-ink-muted text-sm mt-1">{users.length} usuarios registrados</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={users} onEdit={openEdit} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Editar Usuario"
        onSubmit={handleSubmit}
        loading={saving}
        submitLabel="Actualizar"
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Nombre Completo</label>
            <input className="admin-input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">Rol</label>
            <select className="admin-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="admin-label">Empresa</label>
            <input className="admin-input" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
          </div>
          <div>
            <label className="admin-label">País</label>
            <input className="admin-input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
