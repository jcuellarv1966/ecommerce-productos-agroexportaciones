import { useState, useEffect } from 'react';
import { Plus, Package } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { productsService } from '../services';

const CATEGORIES = ['frutas', 'hortalizas', 'granos', 'tuberculos', 'otros'];

const initialForm = {
  name: '', slug: '', category: 'frutas', variety: '', price_usd_kg: '',
  min_order_kg: '', is_featured: false, is_active: true, producer_id: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadProducts(); }, []);

  async function loadProducts() {
    setLoading(true);
    const { data } = await productsService.getAll();
    setProducts(data);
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
      category: row.category || 'frutas',
      variety: row.variety || '',
      price_usd_kg: row.price_usd_kg || '',
      min_order_kg: row.min_order_kg || '',
      is_featured: row.is_featured || false,
      is_active: row.is_active ?? true,
      producer_id: row.producer_id || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price_usd_kg: form.price_usd_kg ? parseFloat(form.price_usd_kg) : null,
      min_order_kg: form.min_order_kg ? parseInt(form.min_order_kg) : null,
    };
    if (editing) {
      await productsService.update(editing.id, payload);
    } else {
      await productsService.create(payload);
    }
    setModalOpen(false);
    setSaving(false);
    loadProducts();
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar producto "${row.name}"?`)) {
      await productsService.delete(row.id);
      loadProducts();
    }
  }

  const columns = [
    { header: 'Nombre', accessor: 'name', render: (r) => <span className="font-semibold text-ink">{r.name}</span> },
    { header: 'Categoría', accessor: 'category', render: (r) => <span className="admin-badge-primary">{r.category}</span> },
    { header: 'Variedad', accessor: 'variety' },
    { header: 'Precio USD/kg', accessor: 'price_usd_kg', render: (r) => r.price_usd_kg ? `$${r.price_usd_kg}` : '-' },
    { header: 'Mín. Pedido', accessor: 'min_order_kg', render: (r) => r.min_order_kg ? `${r.min_order_kg} kg` : '-' },
    { header: 'Estado', accessor: 'is_active', render: (r) => (
      <span className={r.is_active ? 'admin-badge-success' : 'admin-badge-neutral'}>
        {r.is_active ? 'Activo' : 'Inactivo'}
      </span>
    )},
    { header: 'Destacado', accessor: 'is_featured', render: (r) => r.is_featured ? '⭐' : '-' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            Productos
          </h1>
          <p className="text-ink-muted text-base mt-2">{products.length} productos registrados</p>
        </div>
        <button 
          onClick={openCreate} 
          className="admin-btn-primary flex items-center gap-2 px-6 py-3 shadow-sm hover:shadow-card-hover transition-all"
        >
          <Plus className="w-5 h-5" /> Nuevo Producto
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-ink-muted">Cargando productos...</p>
        </div>
      ) : (
        <div className="admin-card-hover animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <DataTable 
            columns={columns} 
            data={products} 
            onEdit={openEdit} 
            onDelete={handleDelete} 
          />
        </div>
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Producto' : 'Nuevo Producto'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className="admin-label">Nombre *</label>
            <input 
              className="admin-input" 
              value={form.name} 
              onChange={(e) => setForm({ ...form, name: e.target.value })} 
              required 
              placeholder="Ej: Palta Hass"
            />
          </div>
          <div>
            <label className="admin-label">Slug</label>
            <input 
              className="admin-input" 
              value={form.slug} 
              onChange={(e) => setForm({ ...form, slug: e.target.value })} 
              placeholder="ej: palta-hass"
            />
          </div>
          <div>
            <label className="admin-label">Categoría</label>
            <select 
              className="admin-input" 
              value={form.category} 
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label">Variedad</label>
            <input 
              className="admin-input" 
              value={form.variety} 
              onChange={(e) => setForm({ ...form, variety: e.target.value })} 
              placeholder="Ej: Hass Premium"
            />
          </div>
          <div>
            <label className="admin-label">Precio USD/kg</label>
            <input 
              type="number" 
              step="0.01" 
              className="admin-input" 
              value={form.price_usd_kg} 
              onChange={(e) => setForm({ ...form, price_usd_kg: e.target.value })} 
              placeholder="Ej: 12.50"
            />
          </div>
          <div>
            <label className="admin-label">Mín. Pedido (kg)</label>
            <input 
              type="number" 
              className="admin-input" 
              value={form.min_order_kg} 
              onChange={(e) => setForm({ ...form, min_order_kg: e.target.value })} 
              placeholder="Ej: 50"
            />
          </div>
          <div className="col-span-2">
            <label className="admin-label">Productor ID</label>
            <input 
              className="admin-input" 
              value={form.producer_id} 
              onChange={(e) => setForm({ ...form, producer_id: e.target.value })} 
              placeholder="UUID del productor"
            />
          </div>
          <div className="col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input 
                type="checkbox" 
                checked={form.is_active} 
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })} 
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20"
              />
              <span className="font-medium">Activo</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input 
                type="checkbox" 
                checked={form.is_featured} 
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} 
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20"
              />
              <span className="font-medium">Destacado</span>
            </label>
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}