import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search, SlidersHorizontal, X, LayoutGrid, Table2,
  CheckCircle2, ChevronDown, Loader2
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import MarketTable from '../components/MarketTable';
import SectionHeader from '../components/SectionHeader';
import { formatPrice } from '../utils/format';
import { supabase } from '../lib/supabase';
import { CATEGORIES, VALLEYS, CERTIFICATIONS } from '../data/mockData';

const SORTS = [
  { id: 'name', label: 'Nombre' },
  { id: 'priceAsc', label: 'Precio: menor a mayor' },
  { id: 'priceDesc', label: 'Precio: mayor a menor' },
  { id: 'volume', label: 'Mayor volumen' },
  { id: 'change', label: 'Mayor variación' },
];

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [view, setView] = useState('grid');
  const [activeCategory, setActiveCategory] = useState(params.get('cat') || 'all');
  const [selectedValleys, setSelectedValleys] = useState([]);
  const [selectedCerts, setSelectedCerts] = useState([]);
  const [priceRange, setPriceRange] = useState(30);
  const [sort, setSort] = useState('name');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const { data: productsRaw, error: prodError } = await supabase
          .from('products')
          .select(`
            id,
            slug,
            name,
            category,
            variety,
            description,
            price_usd_kg,
            price_cif_kg,
            price_range,
            min_order_kg,
            is_featured,
            weekly_change,
            monthly_volume,
            caliber,
            packaging,
            season_start,
            season_end,
            producer_id
          `)
          .eq('is_active', true)
          .order('name');

        if (prodError) throw prodError;

        const producerIds = [...new Set((productsRaw || []).map(p => p.producer_id).filter(Boolean))];
        let producersMap = new Map();
        if (producerIds.length > 0) {
          const { data: producersData } = await supabase
            .from('producers')
            .select('id, farm_name, zone')
            .in('id', producerIds)
            .eq('is_active', true);
          producersMap = new Map((producersData || []).map(p => [p.id, p]));
        }

        const productIds = (productsRaw || []).map(p => p.id);
        let imagesMap = new Map();
        let certsMap = new Map();

        if (productIds.length > 0) {
          const [imagesResult, certsResult] = await Promise.all([
            supabase
              .from('product_images')
              .select('product_id, url, position')
              .in('product_id', productIds)
              .eq('position', 0),
            supabase
              .from('product_certifications')
              .select('product_id, certifications(name, logo_url)')
              .in('product_id', productIds),
          ]);

          imagesMap = new Map((imagesResult.data || []).map(img => [img.product_id, img.url]));

          (certsResult.data || []).forEach(c => {
            if (c.certifications?.name) {
              const existing = certsMap.get(c.product_id) || [];
              existing.push(c.certifications.name);
              certsMap.set(c.product_id, existing);
            }
          });
        }

        const formattedProducts = (productsRaw || []).map(p => {
          const producer = producersMap.get(p.producer_id);
          return {
            id: p.id,
            slug: p.slug,
            name: p.name,
            variety: p.variety,
            category: p.category,
            description: p.description,
            image: imagesMap.get(p.id) || null,
            fallback: imagesMap.get(p.id) || null,
            gallery: imagesMap.get(p.id) ? [imagesMap.get(p.id)] : [],
            certifications: certsMap.get(p.id) || [],
            pricePerKg: {
              fob: p.price_usd_kg || 0,
              cif: p.price_cif_kg || (p.price_usd_kg ? p.price_usd_kg * 1.1 : 0),
              range: p.price_range || ''
            },
            weeklyChange: p.weekly_change || 0,
            monthlyVolume: p.monthly_volume || 0,
            featured: p.is_featured,
            origin: producer ? `${producer.farm_name}, ${producer.zone}` : producer?.zone || '',
            valley: producer?.zone || '',
            minOrder: p.min_order_kg ? `${p.min_order_kg / 1000} t` : 'Consultar',
            specs: {
              calibre: p.caliber,
              empaque: p.packaging,
              temperatura: 'Según especificación',
              vida_util: 'Según especificación',
              brix: 'Según especificación',
              contenedor: '40\' Reefer',
            },
            incoterms: ['FOB', 'CIF'],
            paymentTerms: 'LC irrevocable a la vista / 30% anticipo, 70% contra B/L',
          };
        });
        setProducts(formattedProducts);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const cat = params.get('cat');
    setActiveCategory(cat || 'all');
  }, [params]);

  const toggleSet = (setter) => (value) => {
    setter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const filtered = useMemo(() => {
    let list = products.filter(p => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (selectedValleys.length && !selectedValleys.includes(p.valley)) return false;
      if (selectedCerts.length && !selectedCerts.some(c => p.certifications.includes(c))) return false;
      if (p.pricePerKg.fob > priceRange) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        const hay = `${p.name} ${p.variety} ${p.origin} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'priceAsc') list.sort((a, b) => a.pricePerKg.fob - b.pricePerKg.fob);
    if (sort === 'priceDesc') list.sort((a, b) => b.pricePerKg.fob - a.pricePerKg.fob);
    if (sort === 'volume') list.sort((a, b) => b.monthlyVolume - a.monthlyVolume);
    if (sort === 'change') list.sort((a, b) => b.weeklyChange - a.weeklyChange);
    return list;
  }, [products, activeCategory, selectedValleys, selectedCerts, priceRange, debouncedSearch, sort]);

  const updateCategory = (cat) => {
    setActiveCategory(cat);
    if (cat === 'all') {
      params.delete('cat');
      setParams(params);
    } else {
      params.set('cat', cat);
      setParams(params);
    }
  };

  const clearFilters = () => {
    setSelectedValleys([]);
    setSelectedCerts([]);
    setPriceRange(30);
    setSearch('');
    setActiveCategory('all');
    params.delete('cat');
    params.delete('q');
    setParams(params);
  };

  const activeFiltersCount = selectedValleys.length + selectedCerts.length + (priceRange < 30 ? 1 : 0);

  const FiltersPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-sm text-ink mb-3 flex items-center justify-between">
          Valle de origen
          {selectedValleys.length > 0 && (
            <button onClick={() => setSelectedValleys([])} className="text-2xs text-primary hover:underline">Limpiar</button>
          )}
        </h3>
        <div className="space-y-2">
          {VALLEYS.map(v => (
            <label key={v.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedValleys.includes(v.id)}
                onChange={() => toggleSet(setSelectedValleys)(v.id)}
                className="rounded text-primary focus:ring-primary h-4 w-4 border-line"
              />
              <span className="text-sm text-ink-muted group-hover:text-ink">{v.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm text-ink mb-3 flex items-center justify-between">
          Certificaciones
          {selectedCerts.length > 0 && (
            <button onClick={() => setSelectedCerts([])} className="text-2xs text-primary hover:underline">Limpiar</button>
          )}
        </h3>
        <div className="space-y-2">
          {CERTIFICATIONS.map(c => (
            <label key={c} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCerts.includes(c)}
                onChange={() => toggleSet(setSelectedCerts)(c)}
                className="rounded text-primary focus:ring-primary h-4 w-4 border-line"
              />
              <span className="text-sm text-ink-muted group-hover:text-ink inline-flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-primary" /> {c}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm text-ink mb-3">Precio FOB máximo</h3>
          <input
            type="range"
            min="2" max="30" step="0.5"
            value={priceRange}
            onChange={(e) => setPriceRange(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex items-center justify-between mt-1 text-xs text-ink-soft font-mono">
            <span>USD 2.00</span>
            <span className="font-semibold text-ink">Hasta {formatPrice(priceRange)}/kg</span>
            <span>USD 30.00</span>
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <button onClick={clearFilters} className="btn-outline btn-sm w-full">
          <X className="h-3.5 w-3.5" /> Limpiar todos los filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-cream min-h-screen animate-fade-in">
      <div id="inicio" className="container-page py-10 md:py-14">
        {/* Header */}
        <div className="mb-8">
          <SectionHeader
            eyebrow="Catálogo"
            title="Productos agrícolas de exportación"
            subtitle="Catálogo trazable de los 5 valles de Ancash. Filtros, búsqueda y vista de cotizaciones para importadores B2B."
          />
        </div>

        {/* Search + categories */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto, variedad, valle..."
              className="input input-lg pl-11 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-soft hover:text-ink transition-colors"
                title="Borrar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-outline"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filtros
            {activeFiltersCount > 0 && <span className="ml-1 badge-primary">{activeFiltersCount}</span>}
          </button>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => updateCategory(c.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                activeCategory === c.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-ink-muted hover:bg-primary-50 hover:text-primary border border-line'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="card p-5 sticky top-28">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-line">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-ink">Filtros</h2>
                {activeFiltersCount > 0 && (
                  <span className="ml-auto badge-primary">{activeFiltersCount}</span>
                )}
              </div>
              {FiltersPanel}
            </div>
          </aside>

          {/* Mobile filters drawer */}
          {mobileFiltersOpen && (
            <div className="lg:hidden fixed inset-0 z-[60] animate-fade-in" role="dialog" aria-modal="true">
              <div className="absolute inset-0 bg-ink/60" onClick={() => setMobileFiltersOpen(false)} />
              <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-pop overflow-y-auto animate-slide-down">
                <div className="sticky top-0 bg-white border-b border-line px-5 py-4 flex items-center justify-between">
                  <h2 className="font-semibold text-ink">Filtros</h2>
                  <button onClick={() => setMobileFiltersOpen(false)} className="p-1.5 rounded hover:bg-primary-50">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-5">{FiltersPanel}</div>
              </div>
            </div>
          )}

          {/* Main */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="text-sm text-ink-muted">
                <span className="font-semibold text-ink">{filtered.length}</span> de {products.length} productos
              </span>
              {debouncedSearch && (
                <span className="badge-primary">Búsqueda: "{debouncedSearch}"</span>
              )}
              <div className="ml-auto flex items-center gap-2">
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="input pl-3 pr-9 py-2 text-sm appearance-none cursor-pointer"
                  >
                    {SORTS.map(s => <option key={s.id} value={s.id}>Ordenar: {s.label}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft pointer-events-none" />
                </div>
                <div className="hidden sm:flex items-center bg-stone-100 rounded-md p-0.5">
                  <button
                    onClick={() => setView('grid')}
                    className={`p-2 rounded ${view === 'grid' ? 'bg-white text-primary shadow-soft' : 'text-ink-soft hover:text-ink'}`}
                    aria-label="Vista grilla"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setView('table')}
                    className={`p-2 rounded ${view === 'table' ? 'bg-white text-primary shadow-soft' : 'text-ink-soft hover:text-ink'}`}
                    aria-label="Vista tabla"
                  >
                    <Table2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
 
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="aspect-[4/3] bg-stone-100" />
                    <div className="p-5 space-y-3">
                      <div className="h-4 bg-stone-200 rounded w-3/4" />
                      <div className="h-4 bg-stone-200 rounded w-1/2" />
                      <div className="h-3 bg-stone-200 rounded w-full" />
                      <div className="h-3 bg-stone-200 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="card p-16 text-center">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-7 w-7 text-ink-soft" />
                </div>
                <h3 className="font-display font-semibold text-xl text-ink mb-1">No encontramos productos</h3>
                <p className="text-ink-muted text-sm">Pruebe ajustar los filtros o cambiar el término de búsqueda.</p>
                <button onClick={clearFilters} className="btn-primary mt-5">Limpiar filtros</button>
              </div>
            ) : view === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="card-flat overflow-hidden">
                <MarketTable data={filtered} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
