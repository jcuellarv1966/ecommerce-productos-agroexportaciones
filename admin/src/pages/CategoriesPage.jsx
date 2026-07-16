import { useState, useEffect } from 'react';
import { Plus, Tags } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { categoriesService } from '../services';
import { generateSlug } from '../lib/utils';

const initialForm = { name: '', slug: '', description: '', icon: '', display_order: 0, is_active: true };

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadCategories(); }, []);

  async function loadCategories() {
    setLoading(true);
    const { data } = await categoriesService.getAll();
    setCategories(data);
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
      name: row.name || '',
      slug: row.slug || '',
      description: row.description || '',
      icon: row.icon || '',
      display_order: row.display_order ?? 0,
      is_active: row.is_active ?? true,
    });
    setModalOpen(true);
  }

  function handleNameChange(value) {
    setForm({ ...form, name: value, slug: editing ? form.slug : generateSlug(value) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { error } = await categoriesService.update(editing.id, form);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await categoriesService.create(form);
        if (error) throw new Error(error.message);
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      console.error('[CategoriesPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar la categoría.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar categoría "${row.name}"?`)) {
      await categoriesService.delete(row.id);
      loadCategories();
    }
  }

  const columns = [
    { header: 'Orden', accessor: 'display_order', render: (r) => (
      <span className="text-ink-muted text-xs font-mono">{r.display_order}</span>
    )},
    { header: 'Nombre', accessor: 'name', render: (r) => (
      <span className="font-medium">{r.name}</span>
    )},
    { header: 'Slug', accessor: 'slug', render: (r) => (
      <span className="text-ink-muted text-xs font-mono">{r.slug}</span>
    )},
    { header: 'Descripción', accessor: 'description', render: (r) => (
      <span className="text-ink-muted truncate max-w-[280px] block">{r.description || '-'}</span>
    )},
    { header: 'Activo', accessor: 'is_active', render: (r) => (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
        r.is_active ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'
      }`}>
        {r.is_active ? 'Sí' : 'No'}
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Tags className="w-6 h-6 text-primary" />
            Categorías
          </h1>
          <p className="text-ink-muted text-sm mt-1">{categories.length} categorías registradas</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nueva Categoría
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={categories} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Categoría' : 'Nueva Categoría'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Nombre *</label>
            <input
              className="admin-input"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="admin-label">Slug *</label>
            <input
              className="admin-input"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
              placeholder="Identificador único (ej. frutas)"
            />
            <p className="text-xs text-ink-muted mt-1">Debe coincidir con el valor usado en la tabla products</p>
          </div>
          <div>
            <label className="admin-label">Descripción</label>
            <textarea
              className="admin-input min-h-[80px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Orden</label>
              <input
                type="number"
                className="admin-input"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })}
                min="0"
              />
            </div>
            <div>
              <label className="admin-label">Activo</label>
              <select
                className="admin-input"
                value={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}
              >
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div>
            <label className="admin-label">Icono (clase Lucide o URL)</label>
            <input
              className="admin-input"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="Ej. apple, grape, wheat..."
            />
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
