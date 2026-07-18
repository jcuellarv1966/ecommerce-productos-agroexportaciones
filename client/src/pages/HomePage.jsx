import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, ArrowUp, ArrowDown, ChevronRight, TrendingUp,
  ShieldCheck, Globe2, Leaf, Truck, Award, Sprout, FileText,
  BarChart3, Users, Sparkles, CheckCircle2, Activity, Calendar,
  MapPinned, MapPin, ExternalLink, Package
} from 'lucide-react';
import MarketTicker from '../components/MarketTicker';
import SectionHeader from '../components/SectionHeader';
import ProductCard from '../components/ProductCard';
import NewsCard from '../components/NewsCard';
import MarketTable from '../components/MarketTable';
import QuoteModal from '../components/QuoteModal';
import SocialProofBar from '../components/SocialProofBar';
import AnimatedSection from '../components/AnimatedSection';
import StaggerChildren from '../components/StaggerChildren';
import AnimatedCounter from '../components/AnimatedCounter';
import HeroCarousel from '../components/HeroCarousel';
import SafeImage from '../components/SafeImage';
import { supabase } from '../lib/supabase';
import { formatNumber, formatDate } from '../utils/format';
import { getNews, getProducers } from '../backend';
import { INDICATORS as MOCK_INDICATORS, ZONE_LABELS } from '../data/mockData';
import { getPortForZone, getColorForZone, getInitials } from '../utils/helpers';

const VALUE_PROPS = [
  { icon: ShieldCheck, title: 'Trazabilidad total', desc: 'Lote, fundo, valle y certificaciones de cada operación en un solo clic.' },
  { icon: Leaf, title: 'Origen sostenible', desc: 'Productores certificados Global GAP, orgánico y Fair Trade en los 5 valles.' },
  { icon: Globe2, title: 'Cobertura global', desc: 'Despachos FOB Callao y Paita a UE, EE.UU., Asia y Oceanía con cadena de frío.' },
  { icon: Award, title: 'Calidad verificada', desc: 'Inspección SENASA + análisis de laboratorio en cada embarque.' },
];

const STEPS = [
  { n: '01', icon: FileText, title: 'Solicite cotización', desc: 'Indique producto, volumen, Incoterm y puerto de destino.' },
  { n: '02', icon: Users, title: 'Reciba su oferta', desc: 'Comparativa de hasta 3 productores con precios y certificaciones.' },
  { n: '03', icon: CheckCircle2, title: 'Confirme y contrate', desc: 'Firma de contrato B2B y coordinación logística con corredores.' },
  { n: '04', icon: Truck, title: 'Reciba en destino', desc: 'Trazabilidad en tiempo real y documentos fitosanitarios digitales.' },
];

// Carrusel del Hero: usa imágenes reales de productos desde Supabase (garantizan
// ser productos agrícolas de Ancash). Fallback estático si la DB no responde.
const FALLBACK_HERO_SLIDES = [
  { url: 'https://images.pexels.com/photos/7421202/pexels-photo-7421202.jpeg', alt: 'Quinua blanca en grano', label: 'Quinua Blanca', sub: 'Granos andinos de altura' },
  { url: 'https://images.pexels.com/photos/3737417/pexels-photo-3737417.jpeg', alt: 'Palta hass fresca', label: 'Palta Hass', sub: 'Producto estrella de exportación' },
  { url: 'https://images.pexels.com/photos/4223699/pexels-photo-4223699.jpeg', alt: 'Espárragos verdes frescos', label: 'Espárragos Verdes', sub: 'Primer producto de exportación' },
  { url: 'https://images.pexels.com/photos/26151084/pexels-photo-26151084.jpeg', alt: 'Arándanos frescos', label: 'Arándanos', sub: 'Superalimento de exportación' },
  { url: 'https://images.pexels.com/photos/5552978/pexels-photo-5552978.jpeg', alt: 'Granadas frescas', label: 'Granada', sub: 'Rica en antioxidantes' },
];

export default function HomePage() {
  const location = useLocation();
  const dataLoaded = useRef(false);
  const pendingScrollRef = useRef(null);

  const scrollToElement = (id, behavior = 'instant') => {
    const el = document.getElementById(id);
    if (el) {
      const navbar = document.querySelector('header.sticky');
      const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 80;
      const y = el.getBoundingClientRect().top + window.scrollY - navbarHeight - 16;
      window.scrollTo({ top: y, behavior });
    }
  };

  useEffect(() => {
    const target = location.state?.scrollTo;
    const validTargets = ['cooperatives', 'before-destacados', 'dashboard-ancash', 'before-news'];
    if (target && validTargets.includes(target)) {
      pendingScrollRef.current = target;
      window.history.replaceState({}, document.title);
      scrollToElement(target);
    }
  }, []);

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [producers, setProducers] = useState([]);
  const [heroSlides, setHeroSlides] = useState(FALLBACK_HERO_SLIDES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (dataLoaded.current) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        // 0. Carrusel del Hero con imágenes reales de productos (Supabase)
        try {
          const HERO_PRODUCT_IDS = [
            'b2a13b0b-3f11-489d-9956-aad0381f5491', // Quinua Blanca
            'd1064453-e1e9-4bae-b401-71e54b31f873', // Palta Hass Estanislao
            'a0000008-0000-0000-0000-000000000002', // Espárrago Verde Athos
            'd0000014-0000-0000-0000-000000000014', // Arándano de Sierra Athos
            'a0000008-0000-0000-0000-000000000001', // Granada Wonderful Athos
            'd0000015-0000-0000-0000-000000000015', // Cacao Fino Conchucos
            'd2000003-0000-0000-0000-000000000003', // Aguaymanto
            'd42a9ff4-51e4-4289-afc5-2b79f75f2350', // Mango Kent
            'c9999999-9999-9999-9999-999999999992', // Maracuyá
            'd0000003-0000-0000-0000-000000000003', // Espárrago Verde Fresco
          ];
          const { data: heroImgs, error: heroErr } = await supabase
            .from('product_images')
            .select('product_id, url, position')
            .in('product_id', HERO_PRODUCT_IDS)
            .order('position');
          const { data: heroProds } = await supabase
            .from('products')
            .select('id, name, category')
            .in('id', HERO_PRODUCT_IDS);
          if (!heroErr && heroImgs && heroImgs.length > 0 && heroProds) {
            const nameMap = new Map(heroProds.map(p => [p.id, p.name]));
            const byProduct = new Map();
            heroImgs.forEach(img => {
              if (img.position === 0 && !byProduct.has(img.product_id)) {
                byProduct.set(img.product_id, img.url);
              }
            });
            const slides = HERO_PRODUCT_IDS
              .filter(id => byProduct.get(id))
              .map(id => ({
                url: byProduct.get(id),
                alt: nameMap.get(id) || 'Producto agrícola de Ancash',
                label: nameMap.get(id) || 'Producto',
                sub: 'Exportación Ancash',
              }));
            if (slides.length > 0) setHeroSlides(slides);
          }
        } catch (heroLoadErr) {
          console.warn('No se pudieron cargar imágenes del hero:', heroLoadErr);
        }

        // 1. Productos destacados
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select(`id, slug, name, category, variety, description, price_usd_kg, price_cif_kg, price_range, min_order_kg, is_featured, weekly_change, monthly_volume, season_start, season_end, caliber, packaging, producer_id`)
          .eq('is_featured', true)
          .eq('is_active', true)
          .order('name');

        if (productsError) throw productsError;

        const producerIds = [...new Set(productsData?.map(p => p.producer_id).filter(Boolean) || [])];
        const { data: producersData } = await supabase.from('producers').select('id, farm_name, zone').in('id', producerIds).eq('is_active', true);
        const producersMap = new Map((producersData || []).map(p => [p.id, p]));

        const productIds = productsData?.map(p => p.id) || [];
        let imagesMap = new Map();
        if (productIds.length > 0) {
          const { data: imagesData } = await supabase.from('product_images').select('product_id, url, position').in('product_id', productIds).order('position');
          (imagesData || []).forEach(img => { if (!imagesMap.has(img.product_id)) imagesMap.set(img.product_id, img.url); });
        }

        let certData = null;
        if (productIds.length > 0) {
          const result = await supabase.from('product_certifications').select('product_id, certifications(name)').in('product_id', productIds);
          certData = result.data;
        }
        const certsMap = new Map();
        (certData || []).forEach(c => { if (c.certifications?.name) { const existing = certsMap.get(c.product_id) || []; existing.push(c.certifications.name); certsMap.set(c.product_id, existing); } });

        const formattedProducts = (productsData || []).map(p => {
          const producer = producersMap.get(p.producer_id);
          const mainImage = imagesMap.get(p.id);
          return {
            id: p.id, slug: p.slug, name: p.name, variety: p.variety, category: p.category, description: p.description,
            image: mainImage, fallback: mainImage, gallery: mainImage ? [mainImage] : [], certifications: certsMap.get(p.id) || [],
            pricePerKg: { fob: p.price_usd_kg || 0, cif: p.price_cif_kg || (p.price_usd_kg ? p.price_usd_kg * 1.1 : 0), range: p.price_range || '' },
            weeklyChange: p.weekly_change || 0, monthlyVolume: p.monthly_volume || 0, featured: p.is_featured,
            origin: producer ? `${producer.farm_name}, ${producer.zone}` : producer?.zone,
          };
        });
        setProducts(formattedProducts);

        // 2. KPIs del Hero
        try {
          const currentYear = new Date().getFullYear();
          const [txResult, prodCountResult] = await Promise.all([
            supabase.from('market_transactions').select('total_usd, volume_kg, date').gte('date', `${currentYear}-01-01`),
            supabase.from('producers').select('id', { count: 'exact', head: true }).eq('is_active', true),
          ]);
          if (!txResult.error && txResult.data) {
            const transactions = txResult.data;
            const totalUsdYtd = transactions.reduce((sum, t) => sum + Number(t.total_usd || 0), 0);
            const totalVolumeYtd = transactions.reduce((sum, t) => sum + Number(t.volume_kg || 0), 0);
            const monthlyUsd = {};
            transactions.forEach(t => { const month = t.date?.substring(0, 7); if (month) monthlyUsd[month] = (monthlyUsd[month] || 0) + Number(t.total_usd || 0); });
            const bestMonthUsd = Math.max(...Object.values(monthlyUsd), 0);
            setKpis({ usdYtd: totalUsdYtd, usdBestMonth: bestMonthUsd, volumeYtdKg: totalVolumeYtd, activeProducers: prodCountResult.count || 0 });
          }
        } catch (kpiErr) { console.warn('No se pudieron cargar KPIs:', kpiErr); }

        // 3. Indicadores de mercado (solo top 5 para home)
        const transformMockIndicators = (mockData) => (mockData || []).map(ind => ({
          label: ind.label, value: ind.value || 0, unit: ind.unit || 'USD/kg', change: ind.change || 0, range: ind.range || '—',
          name: ind.label.split(' · ')[0], variety: ind.label.split(' · ')[1] || '', origin: ind.label.includes('Callao') ? 'Callao' : 'Paita',
          is_featured: false, source: ind.source || 'AgroAncash',
          pricePerKg: { fob: ind.value || 0, range: ind.range || '—' }, weeklyChange: ind.change || 0, monthlyVolume: 0,
        }));

        try {
          const { data: indicatorsData, error: indicatorsError } = await supabase
            .from('v_market_indicators')
            .select(`id, slug, name, variety, is_featured, price_usd_kg, price_cif_kg, price_range, calculated_weekly_change, calculated_monthly_volume, days_since_last_tx, producer_id, is_active, zone, farm_name`)
            .eq('is_active', true).not('price_usd_kg', 'is', null)
            .order('calculated_monthly_volume', { ascending: false, nullsLast: true });

          if (!indicatorsError && indicatorsData && indicatorsData.length > 0) {
            setIndicators(indicatorsData.map(p => ({
              label: `${p.name} · FOB ${getPortForZone(p.zone)}`, value: p.price_usd_kg || 0, unit: 'USD/kg', change: p.calculated_weekly_change || 0,
              range: p.price_range || '—', slug: p.slug, name: p.name, variety: p.variety, origin: p.zone || getPortForZone(p.zone),
              is_featured: p.is_featured, source: '—', days_since_last_tx: p.days_since_last_tx,
              pricePerKg: { fob: p.price_usd_kg || 0, range: p.price_range || '—' }, weeklyChange: p.calculated_weekly_change || 0, monthlyVolume: p.calculated_monthly_volume || 0,
            })));
          } else { setIndicators(transformMockIndicators(MOCK_INDICATORS.weekly)); }
        } catch { setIndicators(transformMockIndicators(MOCK_INDICATORS.weekly)); }

        // 4. Eventos
        try {
          const { data: eventsData, error: eventsError } = await supabase.from('events').select('*').order('date', { ascending: true });
          if (!eventsError && eventsData && eventsData.length > 0) {
            setEvents(eventsData.map(ev => ({ id: ev.id, slug: ev.slug, name: ev.name, organizer: ev.organizer, date: ev.date, endDate: ev.end_date, location: ev.location, country: ev.country, sector: ev.sector, contact: ev.contact, image: ev.image, fallback: ev.fallback, featured: ev.featured })));
          }
        } catch (evErr) { console.warn('Error eventos:', evErr); }

        // 5. Noticias
        try {
          const { data: newsData, error: newsError } = await supabase.from('news').select('*').order('date', { ascending: false }).limit(10);
          if (!newsError && newsData && newsData.length > 0) {
            setNews(newsData.map(n => ({ id: n.id, slug: n.slug, title: n.title, summary: n.summary, body: n.body, category: n.category, date: n.date, readTime: n.read_time || n.readTime || 3, author: n.author, image: n.image, fallback: n.fallback, featured: n.featured })));
          } else {
            const { data: newsFallback } = await getNews();
            if (newsFallback && newsFallback.length > 0) setNews(newsFallback);
          }
        } catch { const { data: newsFallback } = await getNews(); if (newsFallback && newsFallback.length > 0) setNews(newsFallback); }

        // 6. Productores (top por volumen — misma forma de datos que /producers)
        try {
          const { data: producersData, error: producersError } = await supabase
            .from('producers')
            .select('id, farm_name, zone, logo_url, hectares, founded_year, founded_source, is_active, members, members_source, export_volume_tons')
            .eq('is_active', true);
          if (!producersError && producersData && producersData.length > 0) {
            const pIds = producersData.map(p => p.id);
            // Productos por productor (junction N:M)
            const { data: ppData } = await supabase.from('product_producers').select('producer_id, product_id').in('producer_id', pIds);
            const ppProductIds = (ppData || []).map(p => p.product_id).filter(Boolean);
            const { data: productsData } = await supabase
              .from('products').select('id, producer_id, monthly_volume, name, is_active').in('id', ppProductIds).eq('is_active', true);
            const productDataMap = new Map((productsData || []).map(p => [p.id, p]));
            const producerProductIds = new Map();
            (ppData || []).forEach(pp => { const ids = producerProductIds.get(pp.producer_id) || []; ids.push(pp.product_id); producerProductIds.set(pp.producer_id, ids); });
            const productsByProducer = new Map();
            pIds.forEach(pid => {
              const productIds = producerProductIds.get(pid) || [];
              const products = productIds.map(id => productDataMap.get(id)).filter(Boolean);
              productsByProducer.set(pid, {
                count: products.length,
                volume: products.reduce((s, p) => s + (Number(p.monthly_volume) || 0), 0),
                names: products.map(p => p.name),
              });
            });
            // Certificaciones por productor
            const { data: producerCertsData } = await supabase
              .from('producer_certifications').select('producer_id, certifications(name)').in('producer_id', pIds);
            const certsByProducer = new Map();
            (producerCertsData || []).forEach(pc => {
              if (pc.producer_id && pc.certifications?.name) {
                const existing = certsByProducer.get(pc.producer_id) || new Set();
                existing.add(pc.certifications.name);
                certsByProducer.set(pc.producer_id, existing);
              }
            });

            const formatted = producersData.map(p => {
              const prodInfo = productsByProducer.get(p.id) || { count: 0, volume: 0, names: [] };
              return {
                id: p.id,
                name: p.farm_name,
                location: ZONE_LABELS[p.zone] || p.zone,
                zone: p.zone,
                products: prodInfo.names || [],
                volume: Number(prodInfo.volume) || 0,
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
            }).sort((a, b) => b.volume - a.volume).slice(0, 6);
            setProducers(formatted);
          }
        } catch {}

      } catch (err) { setError(err.message); } finally {
        setLoading(false);
        dataLoaded.current = true;
        if (pendingScrollRef.current) { requestAnimationFrame(() => { scrollToElement(pendingScrollRef.current, 'instant'); pendingScrollRef.current = null; }); }
      }
    };
    fetchData();
  }, []);

  const featuredNews = news.filter(n => n.featured);
  const latestNews = news.filter(n => !n.featured);

  const getKpiValue = (key, fallback) => {
    if (!kpis) return fallback;
    switch (key) {
      case 'usdYtd': return (kpis.usdYtd / 1e6).toFixed(1);
      case 'usdBestMonth': return (kpis.usdBestMonth / 1e6).toFixed(1);
      case 'volumeYtd': return formatNumber(Math.round(kpis.volumeYtdKg / 1000));
      case 'producers': return String(kpis.activeProducers);
      default: return fallback;
    }
  };

  return (
    <div className="animate-fade-in">
      {/* 1. MarketTicker — Atención: social proof de actividad */}
      <MarketTicker items={indicators.slice(0, 12)} />

      {/* 2. Hero Rediseñado — Atención + Interés: slider de imágenes como fondo + texto en primer plano */}
      <section className="relative bg-ink text-white overflow-hidden">
        {/* Carrusel como fondo a pantalla completa */}
        <HeroCarousel slides={heroSlides} className="z-0" />

        {/* Capa de contenido sobre el fondo */}
        <div className="relative z-10">
          <div className="absolute inset-0 grid-bg opacity-[0.06]" />
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-secondary/15 rounded-full blur-3xl pointer-events-none" />

          <div className="container-page relative py-16 md:py-24 lg:py-32">
            <div className="max-w-2xl">
              <AnimatedSection animation="fade-up">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium backdrop-blur mb-6">
                  <Sparkles className="h-3.5 w-3.5 text-secondary-light" />
                  v2.1 · Plataforma B2B · 5 valles de Ancash · 186 productores certificados
                </span>
              </AnimatedSection>

              <AnimatedSection animation="fade-up" delay={100}>
                <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-balance leading-[1.05] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]">
                  Productos agrícolas peruanos <span className="text-secondary-light">para el mundo</span>
                </h1>
              </AnimatedSection>

              <AnimatedSection animation="fade-up" delay={200}>
                <p className="mt-6 text-lg text-white/85 text-balance leading-relaxed drop-shadow">
                  Conectamos productores de Ancash con compradores internacionales. Precios en tiempo real, cotización directa, envío certificado con 31 certificaciones internacionales.
                </p>
              </AnimatedSection>

              <AnimatedSection animation="fade-up" delay={300}>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link to="/catalog" className="btn-secondary btn-lg shadow-lg hover:shadow-xl transition-shadow">
                    Explorar Catálogo <ArrowRight className="h-5 w-5" />
                  </Link>
                  <button onClick={() => setQuoteOpen(true)} className="btn-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 backdrop-blur inline-flex items-center justify-center font-medium rounded-md transition">
                    Solicitar Cotización B2B
                  </button>
                </div>
              </AnimatedSection>

              <AnimatedSection animation="fade-up" delay={400}>
                <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div className="border-l-2 border-secondary pl-3">
                    <div className="font-mono font-bold text-xl sm:text-2xl text-white drop-shadow">
                      <AnimatedCounter value={getKpiValue('usdYtd', '487')} suffix="M" />
                    </div>
                    <div className="text-2xs uppercase tracking-wider text-white/70 mt-1 leading-tight">USD exportados Áncash YTD</div>
                  </div>
                  <div className="border-l-2 border-secondary pl-3">
                    <div className="font-mono font-bold text-xl sm:text-2xl text-white drop-shadow">
                      <AnimatedCounter value={getKpiValue('usdBestMonth', '32.4')} suffix="M" />
                    </div>
                    <div className="text-2xs uppercase tracking-wider text-white/70 mt-1 leading-tight">Mejor mes Áncash</div>
                  </div>
                  <div className="border-l-2 border-secondary pl-3">
                    <div className="font-mono font-bold text-xl sm:text-2xl text-white drop-shadow">
                      <AnimatedCounter value={kpis ? Math.round(kpis.volumeYtdKg / 1000) : '78500'} />
                    </div>
                    <div className="text-2xs uppercase tracking-wider text-white/70 mt-1 leading-tight">Toneladas Áncash YTD</div>
                  </div>
                  <div className="border-l-2 border-secondary pl-3">
                    <div className="font-mono font-bold text-xl sm:text-2xl text-white drop-shadow">
                      <AnimatedCounter value={kpis?.activeProducers || 186} />
                    </div>
                    <div className="text-2xs uppercase tracking-wider text-white/70 mt-1 leading-tight">Productores activos</div>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SocialProofBar — Interés: confianza con certificaciones */}
      <SocialProofBar />

      {/* 4. Productos Destacados — Interés: catálogo (subido de posición 7) */}
      <section className="py-10 md:py-14">
        <div className="container-page">
          <span id="before-destacados" />
          <AnimatedSection>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
              <SectionHeader
                eyebrow="Catálogo"
                title="Productos destacados"
                subtitle="Selección curada de los productos con mayor demanda B2B esta temporada."
              />
              <Link to="/catalog" className="btn-outline self-start md:self-end">
                Ver catálogo completo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </AnimatedSection>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-xl border border-line overflow-hidden">
                  <div className="aspect-[4/3] skeleton" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 skeleton rounded w-3/4" />
                    <div className="h-4 skeleton rounded w-1/2" />
                    <div className="h-3 skeleton rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" stagger={100}>
              {products.slice(0, 6).map(p => <ProductCard key={p.id} product={p} />)}
            </StaggerChildren>
          ) : (
            <div className="text-center py-12 text-ink-muted">No hay productos destacados disponibles.</div>
          )}
        </div>
      </section>

      {/* 5. Cómo Funciona — Interés: educación (conectores visuales) */}
      <section id="before-cooperatives" className="py-10 md:py-14 bg-stone-50/50">
        <div className="container-page">
          <AnimatedSection>
            <SectionHeader
              eyebrow="¿Cómo funciona?"
              title="Comercio B2B en 4 pasos"
              subtitle="Diseñado para importadores, retailers y brokers que buscan proveedores confiables."
              align="center"
            />
          </AnimatedSection>
          <div className="mt-14 relative">
            {/* Línea conectora minimalista (solo md+) */}
            <div className="hidden md:block absolute left-0 right-0 top-7 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
            <div className="hidden md:block absolute left-0 right-0 top-7 h-px bg-gradient-to-r from-primary/70 via-secondary/60 to-primary/70 opacity-0 animate-draw-line" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-6 relative">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <AnimatedSection key={step.n} delay={i * 150} animation="fade-up">
                    <div className="group relative flex flex-col items-center text-center">
                      {/* Nodo conector */}
                      <div className="relative mb-5">
                        <span className="absolute inset-0 rounded-full bg-primary/10 scale-0 group-hover:scale-125 transition-transform duration-500" />
                        <div className="relative w-14 h-14 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-primary transition-all duration-500 group-hover:border-primary group-hover:shadow-md group-hover:-translate-y-1">
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-white text-[11px] font-mono font-bold flex items-center justify-center shadow-sm">
                          {step.n}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-ink">{step.title}</h3>
                      <p className="text-sm text-ink-muted mt-2 leading-relaxed max-w-[15rem]">{step.desc}</p>
                    </div>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Cotizaciones en Vivo — Deseo: datos de mercado (simplificado, top 5) */}
      <section className="py-10 md:py-14">
        <div className="container-page">
          <AnimatedSection>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
              <SectionHeader
                eyebrow="Mercado en vivo"
                title="Cotizaciones de la semana"
                subtitle="Precios FOB referenciales en puertos de Callao y Paita."
              />
              <Link to="/quotes" className="btn-outline self-start md:self-end">
                Ver todas las cotizaciones <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={100}>
            <div className="card-flat overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-stone-50/40 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse-dot" />
                <span className="text-sm font-medium text-ink">Sesión abierta</span>
                <span className="badge-primary ml-auto">{indicators.length} productos</span>
              </div>
              {indicators.length > 0 ? (
                <MarketTable data={indicators.slice(0, 8).map((ind, i) => ({
                  id: ind.id || `ind-${i}`, slug: ind.slug || ind.name?.toLowerCase().replace(/\s+/g, '-') || `ind-${i}`,
                  name: ind.name, variety: ind.variety, origin: ind.origin,
                  pricePerKg: { fob: ind.value || 0, range: ind.range }, weeklyChange: ind.change || 0,
                  daysSinceLastTx: ind.days_since_last_tx, monthlyVolume: ind.monthlyVolume || 0,
                }))} />
              ) : (
                <div className="p-8 text-center text-ink-muted">
                  <Activity className="h-6 w-6 mx-auto mb-2 animate-spin text-primary" />
                  <p>Cargando cotizaciones...</p>
                </div>
              )}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* 7. Productores — Deseo: confianza */}
      <section id="cooperatives" className="py-10 md:py-14 bg-stone-50/50">
        <div className="container-page">
          <AnimatedSection>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
              <SectionHeader
                eyebrow="Productores"
                title="Cooperativas y asociaciones top"
                subtitle="Las organizaciones con mayor volumen exportado a través de la plataforma."
              />
              <Link to="/producers" className="btn-outline self-start md:self-end">
                Ver directorio <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </AnimatedSection>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {producers.map(p => (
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
        </div>
      </section>

      {/* 8. Noticias — Deseo: autoridad (reducido a 2 noticias) */}
      <section className="py-10 md:py-14">
        <div className="container-page">
          <AnimatedSection>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
              <SectionHeader
                eyebrow="Sala de prensa"
                title="Noticias del sector"
                subtitle="Análisis, regulación y casos de éxito del ecosistema agroexportador."
              />
              <Link to="/news" className="btn-outline self-start md:self-end">
                Todas las noticias <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 lg:order-1 space-y-4">
              {latestNews.filter(n => !n.featured).slice(0, 3).map((n, i) => (
                <AnimatedSection key={n.id} delay={i * 100}>
                  <NewsCard news={n} variant="compact" />
                </AnimatedSection>
              ))}
            </div>
            {featuredNews.slice(0, 1).map(n => (
              <AnimatedSection key={n.id} className="lg:col-span-7 lg:order-2" animation="fade-up">
                <NewsCard news={n} variant="featured" />
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Dashboard Intelligence — Deseo: valor agregado */}
      <section id="dashboard-ancash" className="py-10 md:py-14 gradient-warm">
        <div className="container-page">
          <AnimatedSection>
            <SectionHeader
              eyebrow="Inteligencia comercial"
              title="Dashboard de exportaciones"
              subtitle="Métricas agregadas por valle, directorio de productores y perfil de compradores."
            />
          </AnimatedSection>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link to="/resumen-exportador" className="card p-6 group hover:border-primary/30 transition">
              <BarChart3 className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition">Resumen exportador</h3>
              <p className="text-sm text-ink-muted mt-2">KPIs consolidados por zona: volumen, productores, certificaciones y destinos.</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4">Explorar <ArrowRight className="h-4 w-4" /></span>
            </Link>
            <Link to="/producers" className="card p-6 group hover:border-primary/30 transition">
              <Users className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition">Directorio de productores</h3>
              <p className="text-sm text-ink-muted mt-2">Cooperativas certificadas con contacto directo, volumen y perfil exportador.</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4">Explorar <ArrowRight className="h-4 w-4" /></span>
            </Link>
            <Link to="/compradores-internacionales" className="card p-6 group hover:border-primary/30 transition">
              <Globe2 className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition">Compradores internacionales</h3>
              <p className="text-sm text-ink-muted mt-2">Perfiles de empresas importadoras por país, producto y contacto directo.</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4">Explorar <ArrowRight className="h-4 w-4" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Value Props — Acción: razones para elegirnos */}
      <section className="py-10 md:py-14 bg-primary-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-10" />
        <div className="container-page relative">
          <AnimatedSection>
            <SectionHeader
              eyebrow="Por qué AgroAncash"
              title="La forma más confiable de comprar productos de Ancash"
              subtitle="Infraestructura B2B diseñada para minimizar el riesgo y maximizar la transparencia."
              light
            />
          </AnimatedSection>
          <StaggerChildren className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" stagger={100}>
            {VALUE_PROPS.map(v => (
              <div key={v.title} className="group">
                <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-4 group-hover:bg-secondary group-hover:border-secondary transition">
                  <v.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white">{v.title}</h3>
                <p className="text-sm text-white/70 mt-2 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* 11. CTA Final — ACCIÓN: dominante, un solo panel */}
      <section className="py-10 md:py-14">
        <div className="container-page">
          <AnimatedSection animation="scale-in">
            <div className="bg-gradient-to-br from-primary to-primary-800 rounded-2xl p-8 md:p-12 text-white text-center relative overflow-hidden">
              <Sprout className="absolute -bottom-8 -right-8 h-72 w-72 text-white/5" />
              <div className="relative">
                <span className="badge bg-white/15 text-white/90 mb-4 inline-flex">¿Eres productor?</span>
                <h2 className="font-display font-bold text-3xl md:text-4xl text-balance text-white max-w-2xl mx-auto">
                  Únete a +156 productores de Ancash que ya exportan al mundo
                </h2>
                <p className="text-white/70 mt-3 text-balance max-w-xl mx-auto">
                  Certificaciones internacionales, soporte logístico y acceso directo a compradores en 45+ países.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/registro-productor" className="btn-secondary px-8 py-3 text-base">
                    Registrarse como Productor <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/producers" className="bg-white/10 border border-white/20 text-white hover:bg-white/20 px-8 py-3 text-base rounded-md font-medium inline-flex items-center justify-center gap-2 transition">
                    Ver Productores
                  </Link>
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/70">
                  {['Sin costo de registro', 'Soporte logístico', '31 Certificaciones', 'Acceso a compradores'].map(b => (
                    <span key={b} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-secondary-light" /> {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </div>
  );
}
