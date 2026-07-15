import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, TrendingUp, ArrowUp, Users, Building2, MapPin, Award, ArrowLeft, X } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import { formatNumber } from '../utils/format';
import { supabase } from '../lib/supabase';
import { getCurrentSectorKPI } from '../backend';
import { ZONE_LABELS } from '../data/mockData';
import { getColorForZone, getInitials } from '../utils/helpers';

export default function ProducersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [valley, setValley] = useState('all');
  const [sort, setSort] = useState('volume');
  const [producers, setProducers] = useState([]);
  const [sectorKPIs, setSectorKPIs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Obtener productores desde Supabase (tabla producers directamente)
        const { data: producersData, error: producersError } = await supabase
          .from('producers')
          .select('id, farm_name, zone, logo_url, hectares, founded_year, founded_source, is_active, members, members_source, export_volume_tons')
          .eq('is_active', true);
        if (producersError) throw producersError;

        // Fetch product counts and certifications for each producer
        const producerIds = (producersData || []).map(p => p.id);
        let productsByProducer = new Map();
        let certsByProducer = new Map();

        if (producerIds.length > 0) {
          // Fetch via junction table product_producers (N:M)
          const { data: ppData } = await supabase
            .from('product_producers')
            .select('producer_id, product_id')
            .in('producer_id', producerIds);

          const ppProductIds = (ppData || []).map((p) => p.product_id).filter(Boolean);

          let allProducts = [];
          if (ppProductIds.length > 0) {
            const { data: productsData } = await supabase
              .from('products')
              .select('id, producer_id, monthly_volume, name, is_active')
              .in('id', ppProductIds)
              .eq('is_active', true);
            allProducts = productsData || [];
          }

          // Build producer→products map from junction table data
          const producerProductIds = new Map();
          (ppData || []).forEach((pp) => {
            const ids = producerProductIds.get(pp.producer_id) || [];
            ids.push(pp.product_id);
            producerProductIds.set(pp.producer_id, ids);
          });

          const productDataMap = new Map(allProducts.map((p) => [p.id, p]));

          producerIds.forEach((pid) => {
            const productIds = producerProductIds.get(pid) || [];
            const products = productIds.map((id) => productDataMap.get(id)).filter(Boolean);
            const count = products.length;
            const volume = products.reduce((sum, p) => sum + (Number(p.monthly_volume) || 0), 0);
            const names = products.map((p) => p.name);
            productsByProducer.set(pid, { count, volume, names });
          });

          // Fetch producer-level certifications
          const { data: producerCertsData } = await supabase
            .from('producer_certifications')
            .select('producer_id, certifications(name)')
            .in('producer_id', producerIds);

          (producerCertsData || []).forEach((pc) => {
            if (pc.producer_id && pc.certifications?.name) {
              const existing = certsByProducer.get(pc.producer_id) || new Set();
              existing.add(pc.certifications.name);
              certsByProducer.set(pc.producer_id, existing);
            }
          });
        }
        
        const formattedProducers = (producersData || []).map(p => {
          const prodInfo = productsByProducer.get(p.id) || { count: 0, volume: 0, names: [] };
          return {
            id: p.id,
            name: p.farm_name,
            location: ZONE_LABELS[p.zone] || p.zone,
            zone: p.zone,
            products: prodInfo.names || [],
            volume: Number(p.export_volume_tons) || 0,
            certifications: Array.from(certsByProducer.get(p.id) || []),
            founded: p.founded_year,
            foundedSource: p.founded_source || null,
            members: p.members ?? null,
            membersSource: p.members_source || null,
            is_verified: true,
            logo_url: p.logo_url || null,
            logo: getInitials(p.farm_name),
            color: getColorForZone(p.zone),
            hectares: p.hectares,
          };
        });
        setProducers(formattedProducers);

        // Obtener KPIs del sector desde Supabase
        try {
          const { data: sectorData, error: sectorError } = await getCurrentSectorKPI();
          if (sectorError) {
            console.warn('No se pudo cargar KPIs del sector desde Supabase:', sectorError.message);
          } else if (sectorData) {
            setSectorKPIs(sectorData);
          }
        } catch (sectorErr) {
          console.warn('Excepción al cargar KPIs del sector:', sectorErr);
        }

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    let list = producers.filter(p => {
      if (valley !== 'all' && p.zone !== valley) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${p.name} ${p.location} ${p.products.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sort === 'volume') list.sort((a, b) => b.volume - a.volume);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'members') list.sort((a, b) => b.members - a.members);
    return list;
  }, [producers, search, valley, sort]);

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <button
          onClick={() => navigate('/', { state: { scrollTo: 'dashboard-ancash' } })}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary transition mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>
        <SectionHeader
          eyebrow="Productores"
          title="Directorio de cooperativas y asociaciones"
          subtitle="186 productores certificados en los 5 valles de Ancash. Conoce su capacidad, certificaciones y oferta exportable."
        />

        {/* Stats banner - Sector KPIs */}
        {sectorKPIs && (
          <div className="mt-8 card p-6 bg-gradient-to-br from-primary-700 to-primary text-white">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="flex items-center gap-2 text-2xs uppercase tracking-wider text-primary-100">
                  <TrendingUp className="h-3 w-3" /> {sectorKPIs.quarter} {sectorKPIs.year}
                </div>
                <div className="font-display font-bold text-2xl mt-2">USD {sectorKPIs.total_exports_usd_bn.toFixed(1)} B</div>
                <p className="text-xs text-primary-100 mt-1">Total FOB agroexportador</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-2xs uppercase tracking-wider text-primary-100">
                  <ArrowUp className="h-3 w-3" /> Crecimiento
                </div>
                <div className="font-display font-bold text-2xl mt-2">+{sectorKPIs.growth_yoy}%</div>
                <p className="text-xs text-primary-100 mt-1">vs {sectorKPIs.quarter} {sectorKPIs.year - 1} (ComexPerú)</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-2xs uppercase tracking-wider text-primary-100">
                  <Users className="h-3 w-3" /> Empresas
                </div>
                <div className="font-display font-bold text-2xl mt-2">{formatNumber(sectorKPIs.active_companies)}</div>
                <p className="text-xs text-primary-100 mt-1">activas en el Perú</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-2xs uppercase tracking-wider text-primary-100">
                  <Building2 className="h-3 w-3" /> Producto top
                </div>
                <div className="font-display font-bold text-2xl mt-2">{sectorKPIs.top_product}</div>
                <p className="text-xs text-primary-100 mt-1">{sectorKPIs.top_product_volume.toLocaleString()} t · +{sectorKPIs.top_product_growth}%</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 card p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar productor, valle o producto..."
              className="input pl-10 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink transition-colors"
                title="Borrar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select value={valley} onChange={(e) => setValley(e.target.value)} className="input md:max-w-[200px]">
            <option value="all">Todos los valles</option>
            {Object.entries(ZONE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input md:max-w-[200px]">
            <option value="volume">Mayor volumen</option>
            <option value="name">Nombre A-Z</option>
            <option value="members">Más miembros</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-stone-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="h-5 bg-stone-200 rounded w-3/4" />
                    <div className="h-4 bg-stone-200 rounded w-1/2 mt-2" />
                  </div>
                </div>
                <div className="h-4 bg-stone-200 rounded mb-4" />
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line/70">
                  <div className="h-8 bg-stone-200 rounded" />
                  <div className="h-8 bg-stone-200 rounded" />
                  <div className="h-8 bg-stone-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 card p-6 text-center text-red-600">
            <p>Error al cargar productores: {error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary mt-4">Reintentar</button>
          </div>
        ) : (
          <>
            <div className="mt-6 text-sm text-ink-muted">
              <span className="font-semibold text-ink">{filtered.length}</span> de {producers.length} productores
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(p => (
                <Link key={p.id} to={`/producers/${p.id}`} className="card p-6 group">
                  <div className="flex items-start gap-4 mb-4">
                    {p.logo_url ? (
                      <img
                        src={p.logo_url}
                        alt={p.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className={`${p.color} w-14 h-14 rounded-xl flex items-center justify-center text-white font-display font-bold text-base shrink-0`}>
                        {p.logo}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-semibold text-ink group-hover:text-primary transition leading-tight">{p.name}</div>
                      <div className="text-xs text-ink-soft flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {p.location}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-ink-muted line-clamp-1 mb-4">
                    <span className="text-2xs uppercase tracking-wider text-ink-soft mr-1">Productos:</span>
                    {p.products.join(' · ') || 'Sin productos registrados'}
                  </div>
                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line/70">
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft">Volumen mensual</div>
                      <div className="font-mono font-bold text-ink text-sm">{formatNumber(p.volume)} t</div>
                    </div>
                    <div title={p.membersSource ? `Socios: ${p.membersSource}` : undefined}>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft">Socios{p.membersSource && p.membersSource.startsWith('Estimación') ? ' (≈)' : ''}</div>
                      <div className="font-mono font-bold text-ink text-sm">{p.members ? formatNumber(p.members) : '—'}</div>
                    </div>
                    <div title={p.foundedSource || undefined}>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft">Fundada</div>
                      <div className="font-mono font-bold text-ink text-sm">{p.founded || '—'}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1">
                    {p.certifications.slice(0, 3).map(c => (
                      <span key={c} className="badge-primary inline-flex items-center gap-1">
                        <Award className="h-3 w-3" /> {c}
                      </span>
                    ))}
                    {p.certifications.length > 3 && (
                      <span className="badge-neutral text-xs">+{p.certifications.length - 3} más</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="card p-12 text-center mt-6">
                <Search className="h-10 w-10 text-ink-soft mx-auto mb-3" />
                <h3 className="font-display font-semibold text-xl text-ink mb-1">Sin resultados</h3>
                <p className="text-ink-muted text-sm">Pruebe con otro término o cambie el filtro de valle.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
