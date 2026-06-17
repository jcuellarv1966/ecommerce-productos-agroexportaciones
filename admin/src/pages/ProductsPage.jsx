import { useState, useEffect } from 'react';
import { Plus, Package } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { productsService, producersService } from '../services';

const CATEGORIES = ['frutas', 'hortalizas', 'granos', 'tuberculos', 'otros'];

const initialForm = {
  name: '', slug: '', category: 'frutas', variety: '', price_usd_kg: '',
  min_order_kg: '', is_featured: false, is_active: true, producer_id: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProducts();
    loadProducers();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const { data } = await productsService.getAll();
    setProducts(data);
    setLoading(false);
  }

  async function loadProducers() {
    const { data } = await producersService.getAll();
    setProducers(data || []);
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
      name: form.name,
      slug: form.slug,
      category: form.category,
      variety: form.variety,
      producer_id: form.producer_id || null,
      price_usd_kg: form.price_usd_kg ? parseFloat(form.price_usd_kg) : null,
      min_order_kg: form.min_order_kg ? parseInt(form.min_order_kg) : null,
      is_featured: form.is_featured,
      is_active: form.is_active,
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="w-4 h-4 text-primary" />
            </div>
            Productos
          </h1>
          <p className="text-ink-muted text-sm mt-1">{products.length} productos registrados</p>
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
          <p className="text-ink-muted text-sm">Cargando productos...</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="admin-label text-sm">Nombre *</label>
            <input 
              className="admin-input text-sm" 
              value={form.name} 
              onChange={(e) => setForm({ ...form, name: e.target.value })} 
              required 
              placeholder="Ej: Palta Hass"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Slug</label>
            <input 
              className="admin-input text-sm" 
              value={form.slug} 
              onChange={(e) => setForm({ ...form, slug: e.target.value })} 
              placeholder="ej: palta-hass"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Categoría</label>
            <select 
              className="admin-input text-sm" 
              value={form.category} 
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label text-sm">Variedad *</label>
            <input 
              className="admin-input text-sm" 
              value={form.variety} 
              onChange={(e) => setForm({ ...form, variety: e.target.value })} 
              placeholder="Ej: Hass Premium"
              required
            />
          </div>
          <div>
            <label className="admin-label text-sm">Precio USD/kg</label>
            <input 
              type="number" 
              step="0.01" 
              className="admin-input text-sm" 
              value={form.price_usd_kg} 
              onChange={(e) => setForm({ ...form, price_usd_kg: e.target.value })} 
              placeholder="Ej: 12.50"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Mín. Pedido (kg)</label>
            <input 
              type="number" 
              className="admin-input text-sm" 
              value={form.min_order_kg} 
              onChange={(e) => setForm({ ...form, min_order_kg: e.target.value })} 
              placeholder="Ej: 50"
            />
          </div>
          <div className="col-span-2">
            <label className="admin-label text-sm">Productor *</label>
            <select 
              className="admin-input text-sm" 
              value={form.producer_id} 
              onChange={(e) => setForm({ ...form, producer_id: e.target.value })}
              required
            >
              <option value="">Seleccionar productor...</option>
              {producers.map((p) => (
                <option key={p.id} value={p.id}>{p.farm_name}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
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