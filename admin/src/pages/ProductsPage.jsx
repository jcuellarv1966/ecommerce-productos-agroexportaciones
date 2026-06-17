import { useState, useEffect, useRef } from 'react';
import { Plus, Package, Camera, Loader2, X, Image } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { productsService, producersService, productImagesService } from '../services';
import { uploadImage, getProductImageUrl } from '../lib/cloudinary';

const CATEGORIES = ['frutas', 'hortalizas', 'granos', 'tuberculos', 'otros'];

const initialForm = {
  name: '', slug: '', category: 'frutas', variety: '', price_usd_kg: '',
  min_order_kg: '', is_featured: false, is_active: true, producer_id: '',
  description: '', caliber: '', packaging: '', price_cif_kg: '', price_range: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [productImage, setProductImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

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
    setProductImage(null);
    setPreviewImage(null);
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
      description: row.description || '',
      caliber: row.caliber || '',
      packaging: row.packaging || '',
      price_cif_kg: row.price_cif_kg || '',
      price_range: row.price_range || '',
    });
    const images = row.product_images;
    const existingImage = Array.isArray(images)
      ? images.find((img) => img.position === 0)
      : null;
    const url = existingImage?.url;
    setPreviewImage(url && url.startsWith('http') ? url : null);
    setProductImage(null);
    setModalOpen(true);
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('La imagen no debe superar 10MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const url = await uploadImage(file, 'products');
      setProductImage(url);
      setPreviewImage(url);
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = () => {
    setProductImage(null);
    setPreviewImage(null);
  };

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
      description: form.description || null,
      caliber: form.caliber || null,
      packaging: form.packaging || null,
      price_cif_kg: form.price_cif_kg ? parseFloat(form.price_cif_kg) : null,
      price_range: form.price_range || null,
    };
    if (editing) {
      await productsService.update(editing.id, payload);
      if (productImage) {
        await productImagesService.create({
          product_id: editing.id,
          url: productImage,
          alt_text: form.name,
          position: 0,
        });
      }
    } else {
      const { data: newProduct } = await productsService.create(payload);
      if (newProduct && productImage) {
        await productImagesService.create({
          product_id: newProduct.id,
          url: productImage,
          alt_text: form.name,
          position: 0,
        });
      }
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
            <label className="admin-label text-sm">Imagen del Producto</label>
            <div className="flex items-start gap-4">
              <div className="relative">
                {previewImage ? (
                  <img
                    src={getProductImageUrl(previewImage)}
                    alt="Preview"
                    className="w-24 h-24 rounded-lg object-cover border border-border"
                    onError={(e) => {
                      e.target.onerror = null;
                      setPreviewImage(null);
                    }}
                  />
                ) : (
                  <div className="w-24 h-24 rounded-lg bg-bg-subtle flex items-center justify-center border border-border border-dashed">
                    <Image className="w-8 h-8 text-ink-soft" />
                  </div>
                )}
                {uploadingImage && (
                  <div className="absolute inset-0 bg-white/80 rounded-lg flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  </div>
                )}
                {previewImage && !uploadingImage && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                    title="Eliminar imagen"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="flex-1">
                <label
                  htmlFor="product-image-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-bg-subtle hover:bg-bg-subtle/80 rounded-lg cursor-pointer transition-colors text-sm font-medium text-ink border border-border"
                >
                  <Camera className="w-4 h-4" />
                  {previewImage ? 'Cambiar imagen' : 'Seleccionar imagen'}
                </label>
                <input
                  ref={fileInputRef}
                  id="product-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploadingImage || saving}
                />
                <p className="text-xs text-ink-muted mt-2">JPG, PNG o WebP. Máx. 10MB.</p>
              </div>
            </div>
          </div>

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
            <label className="admin-label text-sm">Descripción</label>
            <textarea 
              className="admin-input text-sm" 
              rows={3}
              value={form.description} 
              onChange={(e) => setForm({ ...form, description: e.target.value })} 
              placeholder="Descripción del producto..."
            />
          </div>
          <div>
            <label className="admin-label text-sm">Calibre</label>
            <input 
              className="admin-input text-sm" 
              value={form.caliber} 
              onChange={(e) => setForm({ ...form, caliber: e.target.value })} 
              placeholder="Ej: 18-22"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Empaque</label>
            <input 
              className="admin-input text-sm" 
              value={form.packaging} 
              onChange={(e) => setForm({ ...form, packaging: e.target.value })} 
              placeholder="Ej: Caja 10kg"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Precio CIF USD/kg</label>
            <input 
              type="number" 
              step="0.01" 
              className="admin-input text-sm" 
              value={form.price_cif_kg} 
              onChange={(e) => setForm({ ...form, price_cif_kg: e.target.value })} 
              placeholder="Ej: 14.00"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Rango de Precio</label>
            <input 
              className="admin-input text-sm" 
              value={form.price_range} 
              onChange={(e) => setForm({ ...form, price_range: e.target.value })} 
              placeholder="Ej: $12-15/kg"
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