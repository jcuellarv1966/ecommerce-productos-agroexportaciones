import { useState, useEffect, useRef } from 'react';
import { Plus, Package, Camera, Loader2, X, Image, Trash2, Upload, Eye, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import Combobox from '../components/Combobox';
import { productsService, producersService, productImagesService, certificationsService, productCertificationsService, productProducersService, categoriesService } from '../services';
import { uploadImage, getProductImageUrl } from '../lib/cloudinary';
import { supabase } from '../lib/supabase';
import { generateSlug, proxyUrl } from '../lib/utils';

const FALLBACK_IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23f3f4f6%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%239ca3af%22 font-size=%2214%22 font-family=%22sans-serif%22%3EImagen no disponible%3C/text%3E%3C/svg%3E';

const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = FALLBACK_IMG;
};

const initialForm = {
  name: '', slug: '', category: '', variety: '', price_usd_kg: '',
  min_order_kg: '', is_featured: false, is_active: true,
  description: '', caliber: '', packaging: '', price_cif_kg: '', price_range: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [producers, setProducers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [productImage, setProductImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [selectedCertifications, setSelectedCertifications] = useState([]);
  const [selectedProducers, setSelectedProducers] = useState([]);
  const [viewerImage, setViewerImage] = useState(null);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [sortBy, setSortBy] = useState('name-asc');
  const [categoryFilter, setCategoryFilter] = useState('');
  const fileInputRef = useRef(null);
  const galleryFileInputRef = useRef(null);

  const openViewer = (url, index = 0) => {
    setViewerImage(getProductImageUrl(url));
    setViewerIndex(index);
  };
  const closeViewer = () => setViewerImage(null);

  const navigateViewer = (direction) => {
    if (galleryImages.length === 0) return;
    const newIndex = (viewerIndex + direction + galleryImages.length) % galleryImages.length;
    setViewerIndex(newIndex);
    setViewerImage(getProductImageUrl(galleryImages[newIndex].url));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeViewer();
      if (e.key === 'ArrowLeft') navigateViewer(-1);
      if (e.key === 'ArrowRight') navigateViewer(1);
    };
    if (viewerImage) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [viewerImage, viewerIndex, galleryImages.length]);

  const sortOptions = [
    { label: 'Nombre (A-Z)', value: 'name-asc' },
    { label: 'Nombre (Z-A)', value: 'name-desc' },
    { label: 'Mínimo pedido (menor a mayor)', value: 'min-order-asc' },
    { label: 'Mínimo pedido (mayor a menor)', value: 'min-order-desc' },
  ];

  const categoryOptions = [
    { label: 'Todas las categorías', value: '' },
    ...categories.map(cat => ({ label: cat.name, value: cat.name }))
  ];

  useEffect(() => {
    loadProductsWithSorting();
  }, [sortBy, categoryFilter]);

  useEffect(() => {
    const loadData = async () => {
      await loadCategories();
      await loadCertifications();
      await loadProducers();
    };
    loadData();
  }, []);

  async function loadCategories() {
    const { data } = await categoriesService.getAll();
    setCategories(data || []);
  }

  async function loadCertifications() {
    const { data } = await certificationsService.getAll();
    setCertifications(data || []);
  }

  async function loadProducers() {
    const { data } = await producersService.getAll();
    setProducers(data || []);
  }

  async function loadProductsWithSorting() {
    setLoading(true);
    let { data } = await productsService.getAll();
    
    let filteredData = [...(data || [])];
    
    // Filtrar por categoría si se seleccionó una
    if (categoryFilter) {
      filteredData = filteredData.filter(product => product.category === categoryFilter);
    }
    
    const sortedData = filteredData.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'min-order-asc':
          const minA = a.min_order_kg || 0;
          const minB = b.min_order_kg || 0;
          return minA - minB;
        case 'min-order-desc':
          const minA2 = a.min_order_kg || 0;
          const minB2 = b.min_order_kg || 0;
          return minB2 - minA2;
        default:
          return 0;
      }
    });
    
    setProducts(sortedData);
    setLoading(false);
  }


  function openCreate() {
    setEditing(null);
    setForm({ ...initialForm, category: categories.length > 0 ? categories[0].name : '' });
    setProductImage(null);
    setPreviewImage(null);
    setGalleryImages([]);
    setSelectedCertifications([]);
    setSelectedProducers([]);
    setModalOpen(true);
  }

  async function loadGalleryImages(productId) {
    const { data } = await productImagesService.getByProduct(productId);
    const images = data || [];
    setGalleryImages(images);
    return images;
  }

  async function openEdit(row) {
    setEditing(row);
    const { data: fullProduct } = row.id
      ? await productsService.getById(row.id)
      : { data: null };
    const productData = fullProduct || row;
    setForm({
      name: productData.name || '',
      slug: productData.slug || '',
      category: productData.category || '',
      variety: productData.variety || '',
      price_usd_kg: productData.price_usd_kg || '',
      min_order_kg: productData.min_order_kg || '',
      is_featured: productData.is_featured || false,
      is_active: productData.is_active ?? true,
      description: productData.description || '',
      caliber: productData.caliber || '',
      packaging: productData.packaging || '',
      price_cif_kg: productData.price_cif_kg || '',
      price_range: productData.price_range || '',
    });
    setProductImage(null);
    setSelectedProducers([]);
    if (row.id) {
      const [gallery] = await Promise.all([
        loadGalleryImages(row.id),
        loadProductCertifications(row.id),
        loadProductProducers(row.id),
      ]);
      const images = productData.product_images;
      const mainImage = Array.isArray(images)
        ? images.find((img) => img.position === 0)
        : null;
      const mainUrl = mainImage?.url;
      if (mainUrl && mainUrl.startsWith('http')) {
        setPreviewImage(mainUrl);
      } else if (gallery && gallery.length > 0) {
        const first = gallery.find((img) => img.position === 0) || gallery[0];
        setPreviewImage(first.url);
      } else {
        setPreviewImage(null);
      }
    } else {
      setGalleryImages([]);
      setSelectedCertifications([]);
      setSelectedProducers([]);
      setPreviewImage(null);
    }
    setModalOpen(true);
  }

  async function loadProductCertifications(productId) {
    const { data } = await productCertificationsService.getByProduct(productId);
    const certIds = (data || []).map((pc) => pc.certification_id || pc.certifications?.id).filter(Boolean);
    setSelectedCertifications(certIds);
  }

  async function loadProductProducers(productId) {
    const { data } = await productProducersService.getByProduct(productId);
    const producerIds = (data || []).map((pp) => pp.producer_id).filter(Boolean);
    setSelectedProducers(producerIds);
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

  const removeImage = async () => {
    if (editing && previewImage && !window.confirm('¿Eliminar la imagen principal permanentemente?')) {
      return;
    }
    if (editing && previewImage) {
      await supabase.from('product_images').delete().eq('product_id', editing.id).eq('position', 0);
      setGalleryImages((prev) => prev.filter((img) => img.position !== 0));
    }
    setProductImage(null);
    setPreviewImage(null);
  };

  const handleGalleryImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingGallery(true);
    try {
      const uploaded = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        if (file.size > 10 * 1024 * 1024) continue;
        const url = await uploadImage(file, 'products');
        uploaded.push({
          id: `temp-${Date.now()}-${Math.random()}`,
          url,
          position: 0,
          product_id: editing?.id,
        });
      }
      setGalleryImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      alert(err.message || 'Error al subir las imágenes.');
    } finally {
      setUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = '';
    }
  };

  const removeGalleryImage = async (imageId) => {
    const image = galleryImages.find((img) => img.id === imageId);
    if (!image) return;

    if (image.id.startsWith('temp-')) {
      setGalleryImages((prev) => prev.filter((img) => img.id !== imageId));
    } else if (editing && !window.confirm('¿Eliminar esta imagen permanentemente?')) {
      return;
    } else if (editing) {
      try {
        await productImagesService.delete(imageId);
        setGalleryImages((prev) => prev.filter((img) => img.id !== imageId));
      } catch (err) {
        alert('Error al eliminar la imagen.');
      }
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        category: form.category,
        variety: form.variety,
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
      let productId = editing?.id;
      if (editing) {
        const { error } = await productsService.update(editing.id, payload);
        if (error) throw new Error(error.message);
      } else {
        const { data: newProduct, error } = await productsService.create(payload);
        if (error) throw new Error(error.message);
        productId = newProduct?.id;
      }
      if (productId) {
        if (productImage) {
          await supabase.from('product_images').delete().eq('product_id', productId).eq('position', 0);
          await productImagesService.create({
            product_id: productId,
            url: productImage,
            alt_text: form.name,
            position: 0,
          });
        }
        const existingMax = galleryImages
          .filter((img) => !img.id.startsWith('temp-'))
          .reduce((max, img) => Math.max(max, img.position || 0), 0);
        const newGalleryImages = galleryImages.filter((img) => img.id.startsWith('temp-'));
        if (newGalleryImages.length > 0) {
          const galleryRows = newGalleryImages.map((img, i) => ({
            product_id: productId,
            url: img.url,
            alt_text: form.name,
            position: existingMax + i + 1,
          }));
          await supabase.from('product_images').insert(galleryRows);
        }
        await productCertificationsService.deleteByProduct(productId);
        if (selectedCertifications.length > 0) {
          const certRows = selectedCertifications.map((certId) => ({
            product_id: productId,
            certification_id: certId,
          }));
          await supabase.from('product_certifications').insert(certRows);
        }
        await productProducersService.syncByProduct(productId, selectedProducers);
      }
      setModalOpen(false);
      loadProductsWithSorting();
    } catch (err) {
      console.error('[ProductsPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar el producto.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar producto "${row.name}"?`)) {
      await productsService.delete(row.id);
      loadProductsWithSorting();
    }
  }

  const thumbUrl = (r) => {
    const imgs = r.product_images;
    if (!imgs || imgs.length === 0) return null;
    const sorted = [...imgs].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    return proxyUrl(sorted[0]?.url) || null;
  };

  const columns = [
    { header: 'Imagen', accessor: null, render: (r) => {
      const url = thumbUrl(r);
      return url ? (
        <img
          src={url}
          alt={r.name}
          className="w-10 h-10 rounded-md object-cover bg-bg-subtle"
          onError={handleImageError}
        />
      ) : (
        <div className="w-10 h-10 rounded-md bg-bg-subtle flex items-center justify-center">
          <Image className="w-4 h-4 text-ink-soft" />
        </div>
      );
    }},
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
        <div className="flex items-center gap-3">
          <div className="w-48">
            <Combobox
              options={sortOptions}
              value={sortBy}
              onChange={setSortBy}
              placeholder="Ordenar por..."
              labelKey="label"
              valueKey="value"
              searchPlaceholder="Buscar orden..."
            />
          </div>
          <div className="w-48">
            <Combobox
              options={categoryOptions}
              value={categoryFilter}
              onChange={setCategoryFilter}
              placeholder="Filtrar categoría..."
              labelKey="label"
              valueKey="value"
              searchPlaceholder="Buscar categoría..."
            />
          </div>
          <button 
            onClick={openCreate} 
            className="admin-btn-primary flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" /> Nuevo
          </button>
        </div>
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
                    onError={handleImageError}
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
          <label className="admin-label text-sm">Galería de Imágenes</label>
          <div className="space-y-3">
            <label
              htmlFor="gallery-image-upload"
              className="inline-flex items-center gap-2 px-4 py-2 bg-bg-subtle hover:bg-bg-subtle/80 rounded-lg cursor-pointer transition-colors text-sm font-medium text-ink border border-border"
            >
              <Upload className="w-4 h-4" />
              {uploadingGallery ? 'Subiendo...' : 'Agregar imágenes'}
            </label>
            <input
              ref={galleryFileInputRef}
              id="gallery-image-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryImageChange}
              className="hidden"
              disabled={uploadingGallery || saving}
            />
            <p className="text-xs text-ink-muted">JPG, PNG o WebP. Máx. 10MB cada una. Múltiples archivos permitidos.</p>
            
            {galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {galleryImages.map((img, idx) => (
                  <div key={img.id} className="relative group aspect-square rounded-lg overflow-hidden bg-bg-subtle border border-border">
                    <img
                      src={getProductImageUrl(img.url)}
                      alt={`${form.name} - ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                      onError={handleImageError}
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(img.id)}
                        className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                        title="Eliminar"
                        disabled={uploadingGallery || saving}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openViewer(img.url, idx)}
                        className="p-2 bg-white text-ink rounded-full hover:bg-primary hover:text-white transition-colors shadow-lg"
                        title="Ver en grande"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                    {img.id.startsWith('temp-') && (
                      <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-primary text-white text-xs rounded">
                        Nuevo
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {galleryImages.length === 0 && !uploadingGallery && (
              <div className="aspect-square rounded-lg bg-bg-subtle border border-border border-dashed flex flex-col items-center justify-center text-center p-4">
                <Image className="w-10 h-10 text-ink-soft mb-2" />
                <p className="text-ink-muted text-sm">Sin imágenes en la galería</p>
                <p className="text-ink-soft text-xs mt-1">Haz clic en "Agregar imágenes" para subir fotos</p>
              </div>
            )}
          </div>
        </div>

      <div className="col-span-2">
        <label className="admin-label text-sm">Certificaciones</label>
        <div className="flex flex-wrap gap-3">
          {certifications.map((cert) => (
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
          {certifications.length === 0 && (
            <span className="text-ink-muted text-sm">No hay certificaciones disponibles</span>
          )}
        </div>
      </div>

      <div className="col-span-2">
            <label className="admin-label text-sm">Nombre *</label>
            <input 
              className="admin-input text-sm" 
              value={form.name} 
              onChange={(e) => {
                const newName = e.target.value;
                setForm((prev) => ({ ...prev, name: newName, slug: generateSlug(newName) }));
              }} 
              required 
              placeholder="Ej: Palta Hass"
            />
          </div>
          <div>
            <label className="admin-label text-sm">Slug</label>
            <input 
              className="admin-input text-sm bg-bg-subtle cursor-not-allowed" 
              value={form.slug} 
              readOnly
              placeholder="ej: palta-hass"
              tabIndex={-1}
            />
          </div>
          <div>
            <label className="admin-label text-sm">Categoría</label>
            <select 
              className="admin-input text-sm" 
              value={form.category} 
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.name}>{c.name}</option>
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
            <label className="admin-label text-sm flex items-center gap-2">
              <Users className="w-4 h-4" />
              Productores asociados
            </label>
            <select
              multiple
              className="admin-input text-sm w-full"
              size={Math.min(producers.length || 1, 8)}
              value={selectedProducers}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, (opt) => opt.value);
                setSelectedProducers(values);
              }}
            >
              {producers.length === 0 && (
                <option value="" disabled>No hay productores disponibles</option>
              )}
              {producers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.farm_name} — {p.zone?.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <p className="text-xs text-ink-muted mt-1">
              {selectedProducers.length > 0
                ? `${selectedProducers.length} productor(es) seleccionado(s)`
                : 'Mantén Ctrl/Cmd clic para seleccionar múltiples'}
            </p>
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

      {viewerImage && galleryImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          onClick={closeViewer}
          role="dialog"
          aria-modal="true"
          aria-label="Visualizador de imagen"
        >
          <button
            onClick={closeViewer}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10"
            aria-label="Cerrar"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative max-w-[90vw] max-h-[90vh] group" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={(e) => { e.stopPropagation(); navigateViewer(-1); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10 opacity-0 group-hover:opacity-100"
              aria-label="Anterior"
              disabled={galleryImages.length <= 1}
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); navigateViewer(1); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10 opacity-0 group-hover:opacity-100"
              aria-label="Siguiente"
              disabled={galleryImages.length <= 1}
            >
              <ChevronRight className="w-7 h-7" />
            </button>
            <img
              src={viewerImage}
              alt={`Vista ampliada ${viewerIndex + 1} de ${galleryImages.length}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              onError={handleImageError}
            />
            {galleryImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium bg-black/30 px-3 py-1 rounded-full">
                {viewerIndex + 1} / {galleryImages.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}