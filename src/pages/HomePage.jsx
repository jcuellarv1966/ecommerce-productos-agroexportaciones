import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, ArrowUp, ArrowDown, ChevronDown, ChevronRight, TrendingUp,
  ShieldCheck, Globe2, Leaf, Truck, Award, Sprout, FileText,
  BarChart3, Users, Sparkles, CheckCircle2, Activity, Calendar,
  MapPinned, ExternalLink
} from 'lucide-react';
import MarketTicker from '../components/MarketTicker';
import SectionHeader from '../components/SectionHeader';
import ProductCard from '../components/ProductCard';
import IndicatorCard from '../components/IndicatorCard';
import NewsCard from '../components/NewsCard';
import MarketTable from '../components/MarketTable';
import QuoteModal from '../components/QuoteModal';
import SafeImage from '../components/SafeImage';
import { supabase } from '../lib/supabase';
import { formatNumber, formatDate } from '../utils/format';
import { getEvents, getNews, getProducers } from '../backend';
import { INDICATORS as MOCK_INDICATORS } from '../data/mockData';
import { getPortForZone } from '../utils/helpers';

const STATS = [
  { value: '487M', label: 'USD exportados YTD', sub: '+18% vs 2025', icon: TrendingUp },
  { value: '32.4M', label: 'USD en mayo 2026', sub: 'Mejor mes histórico', icon: BarChart3 },
  { value: '78,500 t', label: 'Volumen exportado YTD', sub: '+14% vs 2025', icon: Truck },
  { value: '186', label: 'Productores certificados', sub: 'En 5 valles', icon: Users },
];

const VALUE_PROPS = [
  { icon: ShieldCheck, title: 'Trazabilidad total', desc: 'Lote, fundo, valle y certificaciones de cada operación en un solo clic.' },
  { icon: Leaf, title: 'Origen sostenible', desc: 'Productores certificados Global GAP, orgánico y Fair Trade en los 5 valles.' },
  { icon: Globe2, title: 'Cobertura global', desc: 'Despachos FOB Callao y Paita a UE, EE.UU., Asia y Oceanía con cadena de frío.' },
  { icon: Award, title: 'Calidad verificada', desc: 'Inspección SENASA + análisis de laboratorio en cada embarque.' },
];

const STEPS = [
  { n: '01', title: 'Solicite cotización', desc: 'Indique producto, volumen, Incoterm y puerto de destino. Le respondemos en 24h.' },
  { n: '02', title: 'Reciba su oferta', desc: 'Comparativa de hasta 3 productores con precios, calidades y certificaciones.' },
  { n: '03', title: 'Confirme y contrate', desc: 'Firma de contrato B2B y coordinación logística con corredores autorizados.' },
  { n: '04', title: 'Reciba en destino', desc: 'Trazabilidad en tiempo real y documentos fitosanitarios digitales.' },
];

export default function HomePage() {
  const location = useLocation();
  const dataLoaded = useRef(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotesOpen, setQuotesOpen] = useState(false);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [topExports, setTopExports] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [news, setNews] = useState([]);
  const [sectorHighlight, setSectorHighlight] = useState(null);
  const [events, setEvents] = useState([]);
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const shouldScrollToCooperatives = location.state?.scrollTo === 'cooperatives';
    const shouldScrollToDestacados = location.state?.scrollTo === 'before-destacados';
    const shouldScrollToDashboard = location.state?.scrollTo === 'dashboard-ancash';
    if (shouldScrollToCooperatives || shouldScrollToDestacados || shouldScrollToDashboard) window.history.replaceState({}, document.title);

    const scrollToDashboard = () => {
      requestAnimationFrame(() => {
        const el = document.getElementById('dashboard-ancash');
        if (el) {
          const navbar = document.querySelector('header.sticky');
          const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 80;
          const y = el.getBoundingClientRect().top + window.scrollY - navbarHeight - 16;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
    };

    if (dataLoaded.current) {
      if (shouldScrollToCooperatives) {
        requestAnimationFrame(() => {
          const el = document.getElementById('cooperatives');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      if (shouldScrollToDestacados) {
        requestAnimationFrame(() => {
          const el = document.getElementById('before-destacados');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      if (shouldScrollToDashboard) {
        scrollToDashboard();
      }
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        // 1. Obtener productos destacados (consultar tablas directamente ya que v_catalog puede no existir)
        const { data: productsData, error: productsError } = await supabase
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
            season_start,
            season_end,
            caliber,
            packaging,
            producer_id
          `)
          .eq('is_featured', true)
          .eq('is_active', true)
          .order('name');

        if (productsError) throw productsError;

        // Fetch producer info for each product
        const producerIds = [...new Set(productsData?.map(p => p.producer_id).filter(Boolean) || [])];
        const { data: producersData } = await supabase
          .from('producers')
          .select('id, farm_name, zone')
          .in('id', producerIds)
          .eq('is_active', true);
        
        const producersMap = new Map((producersData || []).map(p => [p.id, p]));

        // Fetch main images for each product
        const productIds = productsData?.map(p => p.id) || [];
        let imagesMap = new Map();
        if (productIds.length > 0) {
          const { data: imagesData } = await supabase
            .from('product_images')
            .select('product_id, url, position')
            .in('product_id', productIds)
            .eq('position', 0);
          imagesMap = new Map((imagesData || []).map(img => [img.product_id, img.url]));
        }

        // Fetch certifications for each product
        let certData = null;
        if (productIds.length > 0) {
          const result = await supabase
            .from('product_certifications')
            .select('product_id, certifications(name)')
            .in('product_id', productIds);
          certData = result.data;
        }
        
        const certsMap = new Map();
        (certData || []).forEach(c => {
          if (c.certifications?.name) {
            const existing = certsMap.get(c.product_id) || [];
            existing.push(c.certifications.name);
            certsMap.set(c.product_id, existing);
          }
        });

        const formattedProducts = (productsData || []).map(p => {
          const producer = producersMap.get(p.producer_id);
          const mainImage = imagesMap.get(p.id);
          const certifications = certsMap.get(p.id) || [];
          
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
            certifications,
            pricePerKg: { 
              fob: p.price_usd_kg || 0, 
              cif: p.price_cif_kg || (p.price_usd_kg ? p.price_usd_kg * 1.1 : 0), 
              range: p.price_range || '' 
            },
            weeklyChange: p.weekly_change || 0,
            monthlyVolume: p.monthly_volume || 0,
            featured: p.is_featured,
            origin: producer ? `${producer.farm_name}, ${producer.zone}` : producer?.zone,
          };
        });
        setProducts(formattedProducts);

        // 1.5. Obtener KPIs del Hero (transacciones YTD + productores activos)
        try {
          const currentYear = new Date().getFullYear();
          const [txResult, prodCountResult] = await Promise.all([
            supabase
              .from('market_transactions')
              .select('total_usd, volume_kg, created_at')
              .gte('created_at', `${currentYear}-01-01`),
            supabase
              .from('producers')
              .select('id', { count: 'exact', head: true })
              .eq('is_active', true),
          ]);

          if (!txResult.error && txResult.data) {
            const transactions = txResult.data;
            const totalUsdYtd = transactions.reduce((sum, t) => sum + Number(t.total_usd || 0), 0);
            const totalVolumeYtd = transactions.reduce((sum, t) => sum + Number(t.volume_kg || 0), 0);

            // Calcular mejor mes (agrupar por mes)
            const monthlyUsd = {};
            transactions.forEach(t => {
              const month = t.created_at?.substring(0, 7); // YYYY-MM
              if (month) {
                monthlyUsd[month] = (monthlyUsd[month] || 0) + Number(t.total_usd || 0);
              }
            });
            const bestMonthUsd = Math.max(...Object.values(monthlyUsd), 0);

            const activeProducersCount = prodCountResult.count || 0;

            setKpis({
              usdYtd: totalUsdYtd,
              usdBestMonth: bestMonthUsd,
              volumeYtdKg: totalVolumeYtd,
              activeProducers: activeProducersCount,
            });
          }
        } catch (kpiErr) {
          console.warn('No se pudieron cargar KPIs de Supabase:', kpiErr);
        }

        // Helper to transform mock indicators format
        const transformMockIndicators = (mockData) => {
          return (mockData || []).map(ind => ({
            label: ind.label,
            value: ind.value || 0,
            unit: ind.unit || 'USD/kg',
            change: ind.change || 0,
            range: ind.range || '—',
            name: ind.label.split(' · ')[0],
            variety: ind.label.split(' · ')[1] || '',
            origin: ind.label.includes('Callao') ? 'Callao' : 'Paita',
            is_featured: false,
            source: ind.source || 'AgroAncash',
            pricePerKg: {
              fob: ind.value || 0,
              range: ind.range || '—'
            },
            weeklyChange: ind.change || 0,
            days_since_last_tx: null,
            monthlyVolume: 0,
          }));
        };

        // Transform catalog products to top exports format (YTD calculation) - Solo Región Ancash
        const ANcash_ZONES = ['callejon_de_huaylas', 'santa', 'casma', 'huarmey', 'recuay', 'sihuas', 'corongo', 'marañon'];
        const transformToTopExports = (productsData) => {
          if (!productsData || productsData.length === 0) return [];
          
          // Filtrar solo productos de la Región Ancash (si no tiene zona, se asume Ancash por defecto)
          const ancashProducts = productsData.filter(p => !p.zone || ANcash_ZONES.includes(p.zone));
          
          // Calculate total volume across all Ancash products
          const totalVolume = ancashProducts.reduce((sum, p) => sum + (Number(p.calculated_monthly_volume) || 0), 0);
          
          return ancashProducts
            .filter(p => (Number(p.calculated_monthly_volume) || 0) > 0)
            .sort((a, b) => (Number(b.calculated_monthly_volume) || 0) - (Number(a.calculated_monthly_volume) || 0))
            .slice(0, 6)
            .map((p, i) => ({
              product: p.name,
              variety: p.variety,
              volume: Number(p.calculated_monthly_volume) || 0,
              share: totalVolume > 0 ? Math.round(((Number(p.calculated_monthly_volume) || 0) / totalVolume) * 100) : 0,
              ytd: '+0%', // Placeholder - would need historical data for real YoY
              rank: i + 1,
            }));
        };

        // 2. Obtener indicadores de mercado desde vista v_market_indicators
        try {
          const { data: indicatorsData, error: indicatorsError } = await supabase
            .from('v_market_indicators')
            .select(`
              id,
              slug,
              name,
              variety,
              is_featured,
              price_usd_kg,
              price_cif_kg,
              price_range,
              calculated_weekly_change,
              calculated_monthly_volume,
              days_since_last_tx,
              producer_id,
              is_active,
              zone,
              farm_name
            `)
            .eq('is_active', true)
            .not('price_usd_kg', 'is', null)
            .order('calculated_monthly_volume', { ascending: false, nullsLast: true });

          if (!indicatorsError && indicatorsData && indicatorsData.length > 0) {
            const enrichedData = indicatorsData;

            setIndicators(transformToIndicators(enrichedData));
            setTopExports(transformToTopExports(enrichedData));
          } else if (indicatorsError) {
            console.warn('No se pudo cargar indicadores de Supabase, usando mockData:', indicatorsError.message);
            setIndicators(transformMockIndicators(MOCK_INDICATORS.weekly));
            setTopExports(transformToTopExports(MOCK_INDICATORS.weekly.map(m => ({
              name: m.label.split(' · ')[0],
              variety: m.label.split(' · ')[1] || '',
              monthly_volume: m.value * 10,
            }))));
          }
        } catch (indErr) {
          console.warn('Excepción al cargar indicadores de Supabase:', indErr);
          setIndicators(transformMockIndicators(MOCK_INDICATORS.weekly));
          setTopExports(transformToTopExports(MOCK_INDICATORS.weekly.map(m => ({
            name: m.label.split(' · ')[0],
            variety: m.label.split(' · ')[1] || '',
            monthly_volume: m.value * 10,
          }))));
        }

        // 3. Obtener ferias/eventos de forma segura (con fallback a mockData)
        try {
          const { data: eventsData, error: eventsError } = await supabase
            .from('events')
            .select('*')
            .order('date', { ascending: true });

          if (!eventsError && eventsData && eventsData.length > 0) {
            const formattedEvents = eventsData.map(ev => ({
              id: ev.id,
              slug: ev.slug,
              name: ev.name,
              organizer: ev.organizer,
              date: ev.date,
              endDate: ev.end_date,
              location: ev.location,
              country: ev.country,
              sector: ev.sector,
              contact: ev.contact,
              image: ev.image,
              fallback: ev.fallback,
              featured: ev.featured
            }));
            setEvents(formattedEvents);
          } else if (eventsError) {
            console.warn('No se pudo cargar la tabla de eventos de Supabase, usando mockData:', eventsError.message);
          }
        } catch (evErr) {
          console.warn('Excepción al cargar eventos de Supabase:', evErr);
        }

        // 3. Obtener noticias
        try {
          const { data: newsData, error: newsError } = await supabase
            .from('news')
            .select('*')
            .order('date', { ascending: false })
            .limit(10);

          if (!newsError && newsData && newsData.length > 0) {
            const formattedNews = newsData.map(n => ({
              id: n.id,
              slug: n.slug,
              title: n.title,
              summary: n.summary,
              body: n.body,
              category: n.category,
              date: n.date,
              readTime: n.read_time || n.readTime || 3,
              author: n.author,
              image: n.image,
              fallback: n.fallback,
              featured: n.featured,
            }));
            setNews(formattedNews);
          } else if (newsError) {
            console.warn('No se pudo cargar la tabla de noticias de Supabase, usando mockData:', newsError.message);
            const { data: newsData, error: newsError2 } = await getNews();
            if (!newsError2 && newsData && newsData.length > 0) {
              setNews(newsData);
            }
          }
        } catch (newsErr) {
          console.warn('Excepción al cargar noticias de Supabase:', newsErr);
          const { data: newsData, error: newsError2 } = await getNews();
          if (!newsError2 && newsData && newsData.length > 0) {
            setNews(newsData);
          }
        }

        // 4. Obtener cifra destacada del sector
        try {
          const { data: highlightData, error: highlightError } = await supabase
            .from('sector_highlights')
            .select('*')
            .eq('is_active', true)
            .not('value', 'is', null)
            .order('year', { ascending: false })
            .limit(1)
            .single();

          if (!highlightError && highlightData) {
            setSectorHighlight({
              title: highlightData.title,
              value: highlightData.value,
              unit: highlightData.unit,
              growth: highlightData.growth,
              year: highlightData.year,
              source: highlightData.source,
              product: highlightData.product,
            });
          } else if (highlightError) {
            console.warn('No se pudo cargar sector_highlights, usando fallback:', highlightError.message);
          }
        } catch (highlightErr) {
          console.warn('Excepción al cargar sector_highlights:', highlightErr);
        }

        // 5. Obtener productores (consultar tabla producers directamente)
        try {
          const { data: producersData, error: producersError } = await supabase
            .from('producers')
            .select(`
              id,
              farm_name,
              zone,
              logo_url,
              banner_url,
              hectares,
              is_active
            `)
            .eq('is_active', true)
            .limit(6);

          if (!producersError && producersData && producersData.length > 0) {
            // Fetch product counts and volumes for each producer
            const producerIds = producersData.map(p => p.id);
            const { data: productsData } = await supabase
              .from('products')
              .select('id, producer_id, monthly_volume, name')
              .eq('is_active', true)
              .in('producer_id', producerIds);
            
            const productsByProducer = new Map();
            (productsData || []).forEach(p => {
              const existing = productsByProducer.get(p.producer_id) || { count: 0, volume: 0, names: [] };
              existing.count += 1;
              existing.volume += Number(p.monthly_volume) || 0;
              existing.names.push(p.name);
              productsByProducer.set(p.producer_id, existing);
            });

            // Fetch certifications count for each producer
            const productIdsForCerts = productsData?.map(p => p.id) || [];
            let certsData = null;
            if (productIdsForCerts.length > 0) {
              const result = await supabase
                .from('product_certifications')
                .select('product_id, certification_id')
                .in('product_id', productIdsForCerts);
              certsData = result.data;
            }
            
            const certsByProducer = new Map();
            if (certsData) {
              const producerProductMap = new Map();
              productsData?.forEach(p => {
                producerProductMap.set(p.id, p.producer_id);
              });
              certsData.forEach(c => {
                const producerId = producerProductMap.get(c.product_id);
                if (producerId) {
                  const existing = certsByProducer.get(producerId) || new Set();
                  existing.add(c.certification_id);
                  certsByProducer.set(producerId, existing);
                }
              });
            }

            const colors = ['bg-primary-700', 'bg-secondary-600', 'bg-primary', 'bg-amber-600', 'bg-emerald-600', 'bg-sky-600'];
            const formattedProducers = producersData
              .map(p => {
                const prodInfo = productsByProducer.get(p.id) || { count: 0, volume: 0, names: [] };
                return { p, prodInfo };
              })
              .sort((a, b) => (b.prodInfo.volume || 0) - (a.prodInfo.volume || 0))
              .slice(0, 6)
              .map(({ p, prodInfo }, i) => {
                const certCount = certsByProducer.get(p.id)?.size || 0;
                return {
                  id: p.id,
                  name: p.farm_name,
                  volume: prodInfo.volume || 0,
                  products: prodInfo.names.slice(0, 3).join(' · ') || 'Productos agrícolas',
                  certs: certCount,
                  color: colors[i % colors.length]
                };
              });
            setProducers(formattedProducers);
          } else if (producersError) {
            console.warn('No se pudo cargar la tabla de productores de Supabase, usando mockData:', producersError.message);
            const { data: producersData, error: producersError2 } = await getProducers();
            if (!producersError2 && producersData && producersData.length > 0) {
              const colors = ['bg-primary-700', 'bg-secondary-600', 'bg-primary'];
              const formattedProducers = producersData.map((p, i) => ({
                id: p.id,
                name: p.name,
                volume: p.volume || 0,
                products: Array.isArray(p.products) && p.products.length > 0 
                  ? p.products.slice(0, 3).join(' · ') 
                  : 'Productos agrícolas',
                certs: Array.isArray(p.certifications) ? p.certifications.length : 0,
                color: colors[i % colors.length]
              }));
              setProducers(formattedProducers);
            }
          }
        } catch (prodErr) {
          console.warn('Excepción al cargar productores de Supabase:', prodErr);
          const { data: producersData, error: producersError2 } = await getProducers();
          if (!producersError2 && producersData && producersData.length > 0) {
            const colors = ['bg-primary-700', 'bg-secondary-600', 'bg-primary'];
            const formattedProducers = producersData.map((p, i) => ({
              id: p.id,
              name: p.name,
              volume: p.volume || 0,
              products: Array.isArray(p.products) && p.products.length > 0 
                ? p.products.slice(0, 3).join(' · ') 
                : 'Productos agrícolas',
              certs: Array.isArray(p.certifications) ? p.certifications.length : 0,
              color: colors[i % colors.length]
            }));
            setProducers(formattedProducers);
          }
        }

      } catch (err) {
        console.error('Error cargando datos de la página de inicio:', err);
        setError(err.message);
      } finally {
        setLoading(false);
        dataLoaded.current = true;
        if (shouldScrollToCooperatives) {
          requestAnimationFrame(() => {
            const el = document.getElementById('cooperatives');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
        if (shouldScrollToDestacados) {
          requestAnimationFrame(() => {
            const el = document.getElementById('before-destacados');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
        if (shouldScrollToDashboard) {
          scrollToDashboard();
        }
      }
    };

    fetchData();
  }, []);

  // Transform catalog products to indicator format
  const transformToIndicators = (productsData) => {
    return (productsData || []).map(p => ({
      label: `${p.name} · FOB ${getPortForZone(p.zone)}`,
      value: p.price_usd_kg || 0,
      unit: 'USD/kg',
      change: p.calculated_weekly_change || 0,
      range: p.price_range || '—',
      slug: p.slug,
      name: p.name,
      variety: p.variety,
      origin: p.zone || getPortForZone(p.zone),
      is_featured: p.is_featured,
      source: '—',
      days_since_last_tx: p.days_since_last_tx,
      pricePerKg: {
        fob: p.price_usd_kg || 0,
        range: p.price_range || '—'
      },
      weeklyChange: p.calculated_weekly_change || 0,
      monthlyVolume: p.calculated_monthly_volume || 0,
    }));
  };

  const featuredNews = news.filter(n => n.featured);
  const latestNews = news.filter(n => !n.featured);

  // Formatear KPIs para UI (fallback a hardcoded si no hay datos)
  const getKpiValue = (key, fallback) => {
    if (!kpis) return fallback;
    switch (key) {
      case 'usdYtd': return (kpis.usdYtd / 1e6).toFixed(1) + 'M';
      case 'usdBestMonth': return (kpis.usdBestMonth / 1e6).toFixed(1) + 'M';
      case 'volumeYtd': return formatNumber(Math.round(kpis.volumeYtdKg / 1000)) + ' t';
      case 'producers': return String(kpis.activeProducers);
      default: return fallback;
    }
  };

  const getKpiSub = (key, fallback) => {
    if (!kpis) return fallback;
    switch (key) {
      case 'usdYtd': return '+18% vs 2025'; // Placeholder - necesita datos 2025
      case 'usdBestMonth': return 'Mejor mes histórico';
      case 'volumeYtd': return '+14% vs 2025'; // Placeholder
      case 'producers': return 'En 5 valles';
      default: return fallback;
    }
  };

  return (
    <div className="animate-fade-in">
      <MarketTicker items={indicators.slice(0, 12)} />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-800 via-primary to-primary-700 text-white overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary-light/30 rounded-full blur-3xl" />

        <div className="container-page relative py-16 md:py-24 lg:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium backdrop-blur mb-6">
              <Sparkles className="h-3.5 w-3.5 text-secondary-light" />
              Plataforma B2B · 5 valles de Ancash · 186 productores certificados
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-balance leading-[1.05] tracking-tight text-white">
              La <span className="text-secondary-light">bolsa de productos</span> agrícolas de los valles de Ancash
            </h1>
            <p className="mt-6 text-lg text-white/80 text-balance max-w-2xl leading-relaxed">
              Cotizaciones en vivo, catálogo trazable y conexión directa con productores certificados de palta, mango, arándano, quinua, café y más. Del campo ancashino al puerto de destino.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link to="/catalog" className="btn-secondary btn-lg">
                Explorar catálogo <ArrowRight className="h-5 w-5" />
              </Link>
              <button onClick={() => setQuoteOpen(true)} className="btn-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 backdrop-blur inline-flex items-center justify-center font-medium rounded-md transition">
                Solicitar cotización B2B
              </button>
            </div>
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
              <div className="border-l-2 border-secondary pl-3">
                <div className="font-display font-bold text-xl sm:text-2xl text-white">{getKpiValue('usdYtd', '487M')}</div>
                <div className="text-2xs uppercase tracking-wider text-white/60 mt-1 leading-tight">USD exportados YTD</div>
              </div>
              <div className="border-l-2 border-secondary pl-3">
                <div className="font-display font-bold text-xl sm:text-2xl text-white">{getKpiValue('usdBestMonth', '32.4M')}</div>
                <div className="text-2xs uppercase tracking-wider text-white/60 mt-1 leading-tight">USD mejor mes</div>
              </div>
              <div className="border-l-2 border-secondary pl-3">
                <div className="font-display font-bold text-xl sm:text-2xl text-white">{getKpiValue('volumeYtd', '78,500 t')}</div>
                <div className="text-2xs uppercase tracking-wider text-white/60 mt-1 leading-tight">Volumen YTD</div>
              </div>
              <div className="border-l-2 border-secondary pl-3">
                <div className="font-display font-bold text-xl sm:text-2xl text-white">{getKpiValue('producers', '186')}</div>
                <div className="text-2xs uppercase tracking-wider text-white/60 mt-1 leading-tight">Productores activos</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-pop">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-green-400 animate-pulse-dot" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Indicadores en vivo</span>
                </div>
                <span className="text-2xs font-mono text-white/50">{formatDate('2026-06-05')}</span>
              </div>
              <div className="space-y-2">
                  {indicators.filter(ind => ind.is_featured).slice(0, 12).length > 0 ? (
                    indicators.filter(ind => ind.is_featured).slice(0, 12).map(ind => {
                    const up = ind.change >= 0;
                    return (
                      <div key={ind.label} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-white/90 font-medium truncate">{ind.name}</div>
                          <div className="text-2xs text-white/50 font-mono">{ind.range}</div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <div className="font-mono font-semibold text-white">${(ind.value || 0).toFixed(2)}</div>
                          <div className={`text-2xs font-semibold inline-flex items-center gap-0.5 ${up ? 'text-green-400' : 'text-red-400'}`}>
                            {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                            {Math.abs(ind.change || 0).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-white/50 text-sm text-center py-4">Cargando indicadores...</div>
                )}
              </div>
              <Link to="/quotes" className="mt-4 text-xs text-secondary-light hover:text-secondary inline-flex items-center gap-1 font-medium">
                Ver todos los indicadores <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mercado / Tabla cotizaciones */}
      <section className="py-8 md:py-12">
        <div className="container-page">
          <div
            onClick={() => setQuotesOpen(!quotesOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4 mb-8">
              <SectionHeader
                eyebrow="Mercado en vivo"
                title="Cotizaciones de la semana"
                subtitle="Precios FOB referenciales en puertos de Callao y Paita, actualizados diariamente."
              />
              <div className="flex items-center gap-3 pt-1 shrink-0">
                <Link to="/quotes" onClick={(e) => e.stopPropagation()} className="btn-outline self-start md:self-end">
                  Ver histórico <ArrowRight className="h-4 w-4" />
                </Link>
                <div className={`flex items-center gap-2 transition-colors ${quotesOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                  <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{quotesOpen ? 'Ocultar' : 'Ver cotizaciones'}</span>
                  <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${quotesOpen ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </div>
          </div>

          {quotesOpen && (
            <div className="card-flat overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-stone-50/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-success animate-pulse-dot" />
                  <span className="text-sm font-medium text-ink">Sesión abierta</span>
                  <span className="text-2xs text-ink-soft">· Última actualización 14:32 PET</span>
                </div>
                <span className="badge-primary">{indicators.length} productos</span>
              </div>
              {indicators.length > 0 ? (
                <MarketTable data={indicators.map((ind, i) => ({
                  id: ind.id || `ind-${i}`,
                  slug: ind.slug || ind.name?.toLowerCase().replace(/\s+/g, '-') || `ind-${i}`,
                  name: ind.name,
                  variety: ind.variety,
                  origin: ind.origin,
                  pricePerKg: { fob: ind.value || 0, range: ind.range },
                  weeklyChange: ind.change || 0,
                  daysSinceLastTx: ind.days_since_last_tx,
                  monthlyVolume: ind.monthlyVolume || 0,
                }))} />
              ) : (
                <div className="p-8 text-center text-ink-muted">
                  <Activity className="h-6 w-6 mx-auto mb-2 animate-spin text-primary" />
                  <p>Cargando cotizaciones...</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Indicadores Cards */}
      <section className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <div
            onClick={() => setIndicatorsOpen(!indicatorsOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4">
              <SectionHeader
                eyebrow="Indicadores"
                title="Tendencia, máximo y mínimo"
                subtitle="Los doce productos más transados en la plataforma, con variación semanal y rango de 12 meses."
              />
              <div className={`flex items-center gap-2 pt-1 shrink-0 transition-colors ${indicatorsOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{indicatorsOpen ? 'Ocultar' : 'Ver indicadores'}</span>
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${indicatorsOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>

          {indicatorsOpen && (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {indicators.length > 0 ? (
                indicators.slice(0, 12).map(ind => (
                  <IndicatorCard
                    key={ind.label}
                    label={ind.name}
                    value={ind.value || 0}
                    unit={ind.unit}
                    change={ind.change || 0}
                    range={ind.range}
                    volume={ind.monthlyVolume || 0}
                    source={ind.source}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-8 text-ink-muted">
                  <Activity className="h-6 w-6 mx-auto mb-2 animate-spin text-primary" />
                  <p>Cargando indicadores...</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Top Exportados */}
      <section className="py-8 md:py-12">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <SectionHeader
                eyebrow="Top exportados YTD"
                title="Lo más transado en la plataforma"
                subtitle="Volumen acumulado y participación por producto en las exportaciones agroancashinas de 2026."
              />
              <div className="mt-8 space-y-3">
                {topExports.length > 0 ? (
                  topExports.map((t, i) => (
                    <div key={t.product} className="flex items-center gap-3">
                      <div className="w-6 text-sm font-mono text-ink-soft">#{i + 1}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-ink">{t.product}</span>
                          <span className="text-xs text-ink-muted">{t.share}% · {formatNumber(t.volume)} t</span>
                        </div>
                        <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-primary-light" style={{ width: `${Math.max(t.share * 2, 5)}%` }} />
                        </div>
                      </div>
                      <span className="text-2xs font-semibold text-ink bg-green-50 px-1.5 py-0.5 rounded">{t.ytd}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-ink-muted">
                    <Activity className="h-6 w-6 mx-auto mb-2 animate-spin text-primary" />
                    <p>Cargando top exportados...</p>
                  </div>
                )}
              </div>
              <div className="mt-8 p-4 rounded-xl bg-primary-50 border border-primary-100">
                <div className="text-2xs uppercase tracking-wider text-primary font-semibold mb-1">Cifra destacada del sector</div>
                <div className="font-display font-bold text-ink text-lg leading-tight">
                  {sectorHighlight
                    ? `${sectorHighlight.value} ${sectorHighlight.unit} de ${sectorHighlight.product} en ${sectorHighlight.year} (${sectorHighlight.growth >= 0 ? '+' : ''}${sectorHighlight.growth}% vs ${sectorHighlight.year - 1})`
                    : 'Perú proyecta 773 mil t de palta Hass en 2026 (+7% vs récord 2025)'}
                </div>
                <div className="text-2xs text-ink-muted mt-1">
                  Fuente: {sectorHighlight?.source || 'ProHass · Midagri'}
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <div className="card p-6">
                <TrendingUp className="h-5 w-5 text-primary mb-3" />
                <div className="font-display font-bold text-3xl text-ink">{getKpiValue('usdYtd', '487M')}</div>
                <div className="text-sm text-ink-muted mt-1">USD exportados YTD</div>
                <div className="text-2xs text-success font-semibold mt-2">{getKpiSub('usdYtd', '+18% vs 2025')}</div>
              </div>
              <div className="card p-6">
                <BarChart3 className="h-5 w-5 text-primary mb-3" />
                <div className="font-display font-bold text-3xl text-ink">{getKpiValue('usdBestMonth', '32.4M')}</div>
                <div className="text-sm text-ink-muted mt-1">USD mejor mes</div>
                <div className="text-2xs text-success font-semibold mt-2">{getKpiSub('usdBestMonth', 'Mejor mes histórico')}</div>
              </div>
              <div className="card p-6">
                <Truck className="h-5 w-5 text-primary mb-3" />
                <div className="font-display font-bold text-3xl text-ink">{getKpiValue('volumeYtd', '78,500 t')}</div>
                <div className="text-sm text-ink-muted mt-1">Volumen exportado YTD</div>
                <div className="text-2xs text-success font-semibold mt-2">{getKpiSub('volumeYtd', '+14% vs 2025')}</div>
              </div>
              <div className="card p-6">
                <Users className="h-5 w-5 text-primary mb-3" />
                <div className="font-display font-bold text-3xl text-ink">{getKpiValue('producers', '186')}</div>
                <div className="text-sm text-ink-muted mt-1">Productores certificados</div>
                <div className="text-2xs text-success font-semibold mt-2">{getKpiSub('producers', 'En 5 valles')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Próximos eventos del sector */}
      <section className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
            <SectionHeader
              eyebrow="Agenda 2026-2027"
              title="Próximas ferias internacionales"
              subtitle="Conecte con productores, importadores y brokers en las principales ferias agroexportadoras del mundo."
            />
            <a href="https://expoalimentariaperu.com/" target="_blank" rel="noreferrer" className="btn-outline self-start md:self-end">
              Calendario ADEX <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {events.map(ev => (
              <Link key={ev.id} to={`/events/${ev.slug}`} className="card overflow-hidden group flex flex-col">
                <div className="relative h-36 bg-stone-100">
                  <SafeImage src={ev.image} alt={ev.name} fallback={ev.fallback} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  {ev.featured && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-secondary text-ink text-2xs font-bold shadow-sm">
                      Destacado
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-white/95 backdrop-blur text-2xs font-mono font-semibold text-ink shadow-sm">
                    <Calendar className="inline h-3 w-3 mr-1 -mt-0.5" />
                    {formatDate(ev.date)}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-2xs text-ink-soft mb-1.5">
                    <MapPinned className="h-3 w-3 text-primary" />
                    <span className="truncate">{ev.country}</span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-ink leading-tight group-hover:text-primary transition">{ev.name}</h3>
                  <div className="text-xs text-ink-muted mt-1 line-clamp-2">{ev.organizer} · {ev.sector}</div>
                  <div className="mt-auto pt-3 text-2xs text-ink-soft line-clamp-1">{ev.location}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Productos destacados */}
      <span id="before-destacados" />
      <section className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                <p className="mt-4 text-ink-muted">Cargando productos desde la base de datos...</p>
              </div>
            ) : error ? (
              <div className="col-span-full text-center py-12">
                <p className="text-danger">Error al cargar productos: {error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-4 btn-primary"
                >
                  Reintentar
                </button>
              </div>
            ) : products.length > 0 ? (
              products.map(p => <ProductCard key={p.id} product={p} />)
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-ink-muted">No hay productos destacados disponibles en este momento.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ¿Cómo funciona? */}
      <section id="before-cooperatives" className="py-8 md:py-12">
        <div className="container-page">
          <SectionHeader
            eyebrow="¿Cómo funciona?"
            title="Comercio B2B en 4 pasos"
            subtitle="Diseñado para importadores, retailers y brokers que buscan proveedores agrícolas confiables en Perú."
            align="center"
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(step => (
              <div key={step.n} className="card p-6 relative">
                <div className="font-mono font-bold text-5xl text-primary/15 absolute top-4 right-5">{step.n}</div>
                <div className="font-display font-bold text-lg text-ink mt-2">{step.title}</div>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Productores destacados */}
      <section id="cooperatives" className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
            <SectionHeader
              eyebrow="Productores"
              title="Cooperativas y asociaciones top"
              subtitle="Las 6 organizaciones con mayor volumen exportado a través de la plataforma."
            />
            <Link to="/producers" className="btn-outline self-start md:self-end">
              Ver directorio <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {producers.map(p => (
              <Link key={p.id} to={`/producers/${p.id}`} className="card p-6 group">
                <div className="flex items-start gap-4">
                  <div className={`${p.color} w-14 h-14 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0 uppercase`}>
                    {String(p.name || 'PR').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-semibold text-ink group-hover:text-primary transition">{p.name || 'Productor'}</div>
                    <div className="text-xs text-ink-soft mt-0.5">{p.products}</div>
                  </div>
                </div>
                <div className="mt-5 pt-5 border-t border-line/70 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft">Volumen YTD</div>
                    <div className="font-mono font-bold text-ink">{formatNumber(p.volume)} t</div>
                  </div>
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft">Certificaciones</div>
                    <div className="font-mono font-bold text-ink">{p.certs}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Intelligence */}
      <section id="dashboard-ancash" className="py-8 md:py-12 bg-gradient-to-br from-primary-50/50 to-secondary-50/30">
        <div className="container-page">
          <SectionHeader
            eyebrow="Inteligencia comercial"
            title="Dashboard de exportaciones de Áncash"
            subtitle="Métricas agregadas por valle, directorio completo de productores y perfil de compradores internacionales."
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link to="/resumen-exportador" className="card p-6 group hover:border-primary/30 transition">
              <BarChart3 className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition">Resumen exportador</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                KPIs consolidados por zona: volumen, productores activos, certificaciones, destinos y socios comerciales.
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4">
                Explorar <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link to="/compradores-internacionales" className="card p-6 group hover:border-primary/30 transition">
              <Globe2 className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition">Compradores internacionales</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                Perfiles de empresas importadoras por país, producto de interés, certificaciones requeridas y contacto directo.
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4">
                Explorar <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Noticias */}
      <section className="py-8 md:py-12">
        <div className="container-page">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
            <SectionHeader
              eyebrow="Sala de prensa"
              title="Noticias del sector"
              subtitle="Análisis, regulación, ferias y casos de éxito del ecosistema agroexportador ancashino."
            />
            <Link to="/news" className="btn-outline self-start md:self-end">
              Todas las noticias <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {featuredNews.slice(0, 1).map(n => (
              <div key={n.id} className="lg:col-span-7">
                <NewsCard news={n} variant="featured" />
              </div>
            ))}
            <div className="lg:col-span-5 space-y-4">
              {latestNews.filter(n => !n.featured).slice(0, 3).map(n => (
                <NewsCard key={n.id} news={n} variant="compact" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="py-8 md:py-12 bg-primary-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-10" />
        <div className="container-page relative">
          <SectionHeader
            eyebrow="Por qué AgroAncash"
            title="La forma más confiable de comprar productos de Ancash"
            subtitle="Infraestructura B2B diseñada para minimizar el riesgo y maximizar la transparencia en cada embarque."
            light
          />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUE_PROPS.map(v => (
              <div key={v.title} className="group">
                <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-4 group-hover:bg-secondary group-hover:border-secondary transition">
                  <v.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white">{v.title}</h3>
                <p className="text-sm text-white/70 mt-2 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-8 md:py-12">
        <div className="container-page">
          <div className="card-flat overflow-hidden grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 md:p-12">
              <span className="badge-primary mb-4">¿Es productor?</span>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-balance text-ink">Únase a la plataforma y venda directamente al mercado global</h2>
              <p className="text-ink-muted mt-3 text-balance">
                Onboarding gratuito, gestión documental fitosanitaria, conexión con importadores verificados y liquidación en USD. Sin intermediarios.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-ink">
                {['Onboarding y verificación gratuita', 'Pagos en USD con LC o transferencia SWIFT', 'Soporte multilingüe 24/7 (ES/EN/中文)'].map(b => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" /> {b}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/contact" className="btn-primary px-6 py-3">Registrar mi organización <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/producers" className="btn-outline px-6 py-3">Ver productores</Link>
              </div>
            </div>
            <div className="hidden lg:block relative bg-gradient-to-br from-primary to-primary-800 p-12 text-white">
              <Sprout className="absolute -bottom-8 -right-8 h-72 w-72 text-white/5" />
              <FileText className="h-8 w-8 text-secondary-light mb-4" />
              <h3 className="font-display font-bold text-2xl text-balance text-white">Documentación al día</h3>
              <p className="text-white/70 text-sm mt-2 mb-6">Acceda a la campaña fitosanitaria SENASA 2026 y a las próximas ferias del sector.</p>
              <div className="space-y-3">
                {['SENASA · Anexo 1.1.A Lineamientos MIP', 'SENASA · Anexo 2.1 Tránsito interno de productos vegetales', 'Expoalimentaria 2026 · 23-25 sept · Jockey'].map(d => (
                  <a key={d} href="#" className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition group">
                    <span className="text-sm text-white/90">{d}</span>
                    <ArrowRight className="h-4 w-4 text-secondary-light group-hover:translate-x-1 transition" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </div>
  );
}
