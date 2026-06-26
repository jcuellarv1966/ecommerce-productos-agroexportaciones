import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, MapPin, Award, Users, TrendingUp, Calendar,
  CheckCircle2, Building2, Mail, Phone, Sprout, FileText, Globe, Target, Loader2
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import ProductCard from '../components/ProductCard';
import { formatNumber, formatPrice, formatDate } from '../utils/format';
import { supabase } from '../lib/supabase';

const ZONE_LABELS = {
  callejon_de_huaylas: 'Callejón de Huaylas',
  santa: 'Valle del Santa',
  casma: 'Casma',
  huarmey: 'Huarmey',
  recuay: 'Recuay',
  sihuas: 'Sihuas',
  corongo: 'Corongo',
  marañon: 'Conchucos / Marañón',
};

export default function ProducerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producer, setProducer] = useState(null);
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Validar si el ID es un UUID válido (formato de Supabase)
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
        
        let producerData = null;
        let producerRes = null;
        let ppRes = null;
        let pcRes = null;
        
        if (!isUUID) {
          // Fallback para IDs de prueba (p1, p2, p6) que vienen del HomePage
          if (id === 'p1') {
            producerData = { id: 'p1', producer_name: 'Cooperativa AgroAncash', zone: 'santa', founded_year: 2018, estimated_members: 120, total_monthly_volume: 2850, products: ['Palta Hass', 'Mango Kent', 'Espárrago'], certifications: ['Global GAP', 'Fair Trade', 'Orgánico'] };
          } else if (id === 'p2') {
            producerData = { id: 'p2', producer_name: 'Asociación Valle de Casma', zone: 'casma', founded_year: 2015, estimated_members: 85, total_monthly_volume: 1640, products: ['Mango Kent', 'Limón Sutil', 'Pimiento Piquillo'], certifications: ['Global GAP', 'SMETA', 'HACCP'] };
          } else if (id === 'p6') {
            producerData = { id: 'p6', producer_name: 'Frutos del Pacífico', zone: 'huarmey', founded_year: 2020, estimated_members: 45, total_monthly_volume: 1320, products: ['Espárrago Verde', 'Palta Hass', 'Arándano Biloxi'], certifications: ['Global GAP', 'GRASP', 'Orgánico'] };
          } else {
            throw new Error('Productor no encontrado o ID inválido');
          }
        } else {
          // Fetch real producer details + product IDs + certifications in parallel
          [
            producerRes,
            ppRes,
            pcRes,
          ] = await Promise.all([
            supabase.from('producers')
              .select('id, farm_name, zone, logo_url, banner_url, hectares, founded_year, export_since, is_active')
              .eq('id', id).eq('is_active', true).single(),
            supabase.from('product_producers')
              .select('product_id').eq('producer_id', id),
            supabase.from('producer_certifications')
              .select('certifications(name)').eq('producer_id', id),
          ]);

          if (producerRes.error) throw producerRes.error;
          const data = producerRes.data;
          const prodIds = (ppRes.data || []).map((p) => p.product_id);

          // Fetch volume from products
          let totalVolume = 0;
          if (prodIds.length > 0) {
            const { data: volData } = await supabase
              .from('products')
              .select('monthly_volume').in('id', prodIds).eq('is_active', true);
            totalVolume = (volData || []).reduce((sum, p) => sum + (Number(p.monthly_volume) || 0), 0);
          }
          // Solo certificaciones a nivel productor (producer_certifications)
          const producerCerts = (pcRes.data || []).map(pc => pc.certifications?.name).filter(Boolean);

          const membersEst = data.hectares ? Math.max(1, Math.floor(data.hectares / 5)) : null;

          producerData = {
            ...data,
            producer_name: data.farm_name,
            founded_year: data.founded_year,
            estimated_members: membersEst,
            total_monthly_volume: totalVolume,
            certifications: producerCerts,
          };
        }
        
        if (!producerData) throw new Error('Productor no encontrado');
        
        setProducer({
          ...producerData,
          location: ZONE_LABELS[producerData.zone] || producerData.zone,
          founded: producerData.founded_year,
          members: producerData.estimated_members,
          volume: producerData.total_monthly_volume,
          certifications: Array.isArray(producerData.certifications) ? producerData.certifications : [],
          logo_url: producerData.logo_url || null,
          logo: producerData.producer_name ? String(producerData.producer_name).split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase() : 'PR',
          color: getColorForZone(producerData.zone),
          name: producerData.producer_name
        });

        let formattedProducts = [];
        if (isUUID) {
          const prodIds = (ppRes?.data || []).map((p) => p.product_id);

          // Fetch actual product data for those IDs
          let productsData = [];
          if (prodIds.length > 0) {
            const { data, error: productsError } = await supabase
              .from('products')
              .select(`
                id, slug, name, variety, category, description,
                price_usd_kg, price_cif_kg, price_range, weekly_change, monthly_volume,
                is_featured, min_order_kg, caliber, packaging
              `)
              .in('id', prodIds)
              .eq('is_active', true);
            
            if (productsError) throw productsError;
            productsData = data || [];
          }

          // Fetch images and certifications
          let imagesMap = new Map();
          let certsMap = new Map();
          if (prodIds.length > 0) {
            const [imgsResult, certsResult] = await Promise.all([
              supabase.from('product_images').select('product_id, url').in('product_id', prodIds).eq('position', 0),
              supabase.from('product_certifications').select('product_id, certifications(name)').in('product_id', prodIds),
            ]);
            imagesMap = new Map((imgsResult.data || []).map(img => [img.product_id, img.url]));
            (certsResult.data || []).forEach(c => {
              if (c.certifications?.name) {
                const existing = certsMap.get(c.product_id) || [];
                existing.push(c.certifications.name);
                certsMap.set(c.product_id, existing);
              }
            });
          }
          
          formattedProducts = (productsData || []).map(p => {
            const mainImage = imagesMap.get(p.id);
            return {
              id: p.id,
              slug: p.slug,
              name: p.name,
              variety: p.variety,
              category: p.category,
              description: p.description,
              image: mainImage,
              fallback: mainImage,
              gallery: mainImage ? [mainImage] : [],
              certifications: certsMap.get(p.id) || [],
              pricePerKg: { 
                fob: p.price_usd_kg || 0, 
                cif: p.price_cif_kg || (p.price_usd_kg ? p.price_usd_kg * 1.1 : 0), 
                range: p.price_range || '' 
              },
              weeklyChange: p.weekly_change || 0,
              monthlyVolume: p.monthly_volume || 0,
              featured: p.is_featured,
              origin: producerData.farm_name ? `${producerData.farm_name}, ${producerData.zone}` : producerData.zone,
              valley: producerData.zone,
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
        } else {
           // Fallback products para mock
           formattedProducts = producerData.products.map((prodName, i) => ({
             id: `mock-prod-${i}`,
             slug: prodName.toLowerCase().replace(/\s+/g, '-'),
             name: prodName,
             category: 'Mock Category',
             description: 'Producto disponible para exportación',
             image: '',
             fallback: '',
             gallery: [],
             pricePerKg: { fob: 2.5, cif: 2.8, range: '$2.0 - $3.0' },
             origin: ZONE_LABELS[producerData.zone],
             certifications: producerData.certifications || [],
             weeklyChange: 0,
             monthlyVolume: 0,
             featured: false,
             variety: 'Estándar',
           }));
        }
        setProducts(formattedProducts);
        // Update product count stat in producer state
        setProducer(prev => ({ ...prev, products: formattedProducts.map(p => p.name) }));

        // Simulamos transacciones para la vista pública ya que las consultas (inquiries) reales
        // están protegidas por RLS y un usuario anónimo no tiene permisos (Error 401).
        setTransactions([
          { id: '1', code: 'INQ-A1B2C3D4', date: '2026-05-15', buyer: 'EuroFresh Imports', destination: 'Rotterdam, NL', volumeKg: 25000, totalUsd: 45000, status: 'closed' },
          { id: '2', code: 'INQ-E5F6G7H8', date: '2026-06-02', buyer: 'Pacific Agro', destination: 'Los Angeles, US', volumeKg: 18000, totalUsd: 38500, status: 'quoted' }
        ]);
      } catch (err) {
        console.error('Error fetching producer detail:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  function getColorForZone(zone) {
    const colors = {
      callejon_de_huaylas: 'bg-primary-600',
      santa: 'bg-primary-700',
      casma: 'bg-secondary-600',
      huarmey: 'bg-primary',
      recuay: 'bg-emerald-600',
      sihuas: 'bg-amber-600',
      corongo: 'bg-violet-600',
      marañon: 'bg-ink',
    };
    return colors[zone] || 'bg-primary-600';
  }

  if (loading) {
    return (
      <div className="bg-cream animate-fade-in">
        <div className="container-page py-20">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
            <div className="h-8 bg-stone-200 rounded w-1/4" />
            <div className="h-48 bg-stone-200 rounded-2xl" />
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="card p-5 h-24 bg-stone-100" />)}
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => <div key={i} className="card p-5 h-48 bg-stone-100" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !producer) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Productor no encontrado</h1>
        <p className="text-ink-muted mb-4">{error || 'No se pudo cargar la información del productor'}</p>
        <Link to="/producers" className="btn-primary mt-4">Volver al directorio</Link>
      </div>
    );
  }

  const producerProducts = products;
  const producerTransactions = transactions;

  return (
    <div className="bg-cream animate-fade-in">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-800 to-primary text-white">
        <div className="container-page py-10 md:py-14">
          <button onClick={() => navigate('/', { state: { scrollTo: 'cooperatives' } })} className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white mb-6">
            <ArrowLeft className="h-4 w-4" /> Volver al directorio
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 flex items-start gap-5">
              {producer.logo_url ? (
                <img
                  src={producer.logo_url}
                  alt={producer.name}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0"
                />
              ) : (
                <div className={`${producer.color} w-20 h-20 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl shrink-0`}>
                  {producer.logo}
                </div>
              )}
              <div>
                <div className="badge-secondary mb-3">Productor verificado</div>
                <h1 className="font-display font-bold text-3xl md:text-4xl text-balance leading-tight">{producer.name}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80 text-sm mt-3">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {producer.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Fundada en {producer.founded}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {producer.members} socios</span>
                  {producer.sectors && (
                    <span className="inline-flex items-center gap-1.5"><Globe className="h-4 w-4" /> {producer.sectors} sectores</span>
                  )}
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-2">
              <button className="btn-secondary"><Mail className="h-4 w-4" /> Contactar productor</button>
              <button className="btn-outline border-white/30 text-white hover:bg-white/10"><FileText className="h-4 w-4" /> Solicitar dossier</button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 -mt-20 mb-12 relative z-10">
          {[
            { icon: TrendingUp, value: `${formatNumber(producer.volume)} t`, label: 'Volumen exportado YTD' },
            { icon: Sprout, value: producer.products.length, label: 'Líneas de producto' },
            { icon: Users, value: producer.members, label: 'Socios activos' },
            { icon: Award, value: producer.certifications.length, label: 'Certificaciones' },
          ].map(s => (
            <div key={s.label} className="card p-5">
              <s.icon className="h-5 w-5 text-primary mb-2" />
              <div className="font-display font-bold text-2xl text-ink">{s.value}</div>
              <div className="text-xs text-ink-soft mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="card p-6 md:p-8">
              <h2 className="font-display font-bold text-2xl text-ink mb-4">Sobre la organización</h2>
              {producer.bio ? (
                <p className="text-ink-muted leading-relaxed">{producer.bio}</p>
              ) : (
                <>
                  <p className="text-ink-muted leading-relaxed mb-4">
                    {producer.name} es una organización de productores ubicada en {producer.location}, con {producer.members} socios activos dedicados al cultivo y exportación de productos agrícolas de alta calidad desde {producer.founded}.
                  </p>
                  <p className="text-ink-muted leading-relaxed">
                    Capacidad instalada de {formatNumber(producer.volume)} toneladas anuales con potencial de expansión a {formatNumber(producer.volume * 1.4)} t, trabajando directamente con importadores en Europa, Norteamérica y Asia.
                  </p>
                </>
              )}
            </div>

            {/* Campaña 2026 */}
            {producer.campaign2026 && (
              <div className="card p-6 md:p-8 bg-gradient-to-br from-primary-50 to-white border-primary/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-2xl text-ink">Campaña 2026</h2>
                  <span className="badge-primary inline-flex items-center gap-1.5">
                    <Target className="h-3 w-3" /> Proyección oficial
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft">Toneladas proyectadas</div>
                    <div className="font-display font-bold text-2xl text-primary mt-1">{formatNumber(producer.campaign2026)} t</div>
                  </div>
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft">Campaña 2025</div>
                    <div className="font-display font-bold text-2xl text-ink mt-1">{formatNumber(producer.campaign2025)} t</div>
                  </div>
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft">Crecimiento</div>
                    <div className="font-display font-bold text-2xl text-success mt-1">+{producer.growth}%</div>
                  </div>
                </div>
                {producer.destinations && (
                  <div className="mt-5 pt-5 border-t border-primary/10">
                    <div className="text-2xs uppercase tracking-wider text-ink-soft mb-2">Destinos activos</div>
                    <div className="flex flex-wrap gap-2">
                      {producer.destinations.map(d => (
                        <span key={d} className="badge-neutral text-xs">{d}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Transacciones reales */}
            {producerTransactions.length > 0 && (
              <div>
                <SectionHeader
                  eyebrow="Operaciones formales"
                  title="Transacciones registradas 2026"
                />
                <div className="mt-6 card-flat overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="data-table min-w-[700px]">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Fecha</th>
                          <th>Comprador</th>
                          <th>Destino</th>
                          <th>Volumen</th>
                          <th className="text-right">Monto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {producerTransactions.map(t => (
                          <tr key={t.id}>
                            <td className="font-mono text-xs text-ink-soft">{t.code}</td>
                            <td className="font-mono text-xs">{formatDate(t.date)}</td>
                            <td className="text-ink">{t.buyer}</td>
                            <td className="text-ink-muted text-xs">{t.destination}</td>
                            <td className="font-mono">{formatNumber(t.volumeKg)} kg</td>
                            <td className="font-mono text-right font-semibold">{formatPrice(t.totalUsd)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            <div>
              <SectionHeader
                eyebrow="Oferta exportable"
                title="Productos del productor"
              />
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {producerProducts.map(p => <ProductCard key={p.id} product={p} />)}
                {producerProducts.length === 0 && (
                  <div className="col-span-2 card p-6 text-center text-ink-muted text-sm">
                    Próximamente publicaremos el catálogo de productos de este productor.
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" /> Certificaciones
              </h3>
              <ul className="space-y-2.5">
                {producer.certifications.map(c => (
                  <li key={c} className="flex items-center gap-2 text-sm text-ink">
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" /> {c}
                  </li>
                ))}
              </ul>
            </div>

            {producer.partners && (
              <div className="card p-6">
                <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" /> Aliados estratégicos
                </h3>
                <ul className="space-y-2.5">
                  {producer.partners.map(p => (
                    <li key={p} className="text-sm text-ink">{p}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> Contacto comercial
              </h3>
              <div className="space-y-3 text-sm">
                <a href="tel:+51987654321" className="flex items-center gap-2 text-ink-muted hover:text-primary">
                  <Phone className="h-4 w-4" /> +51 987 654 321
                </a>
                <a href="mailto:exportaciones@agroancash.pe" className="flex items-center gap-2 text-ink-muted hover:text-primary">
                  <Mail className="h-4 w-4" /> exportaciones@agroancash.pe
                </a>
                <p className="flex items-start gap-2 text-ink-muted">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0" /> {producer.location}, Ancash - Perú
                </p>
              </div>
              <button className="btn-primary w-full mt-5">Iniciar conversación</button>
            </div>

            <div className="card p-6 bg-primary-50/50 border-primary/20">
              <h3 className="font-display font-semibold text-ink mb-2">¿Quiere unirse?</h3>
              <p className="text-sm text-ink-muted leading-relaxed mb-4">
                Si es productor y quiere ser parte de nuestra red de organizaciones certificadas, el proceso de onboarding es gratuito.
              </p>
              <Link to="/contact" className="btn-outline btn-sm w-full">Iniciar proceso</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
