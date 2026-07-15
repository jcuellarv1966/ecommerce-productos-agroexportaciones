import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft, MapPin, Award, Users, TrendingUp, Calendar,
  CheckCircle2, Building2, Mail, Phone, Sprout, FileText, Globe, Target,
  ArrowUp, ArrowDown, ChevronDown, Tag, X, ExternalLink
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import ProductCard from '../components/ProductCard';
import { formatNumber, formatPrice, formatDate } from '../utils/format';
import { supabase } from '../lib/supabase';
import { ZONE_LABELS } from '../data/mockData';
import { getColorForZone, getInitials } from '../utils/helpers';

const slugifyCert = (name) =>
  (name || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const normalizeCert = (c) => {
  if (c && typeof c === 'object') {
    const logoUrl = c.logoUrl || c.logo_url || (c.name ? `/certifications/logos/${slugifyCert(c.name)}.svg` : null);
    const pdfUrl = c.pdfUrl || (logoUrl ? logoUrl.replace('/logos/', '/').replace(/\.svg$/, '.pdf') : null);
    return { name: c.name, logoUrl, pdfUrl, description: c.description || null };
  }
  const slug = slugifyCert(c);
  return { name: c, logoUrl: `/certifications/logos/${slug}.svg`, pdfUrl: `/certifications/${slug}.pdf`, description: null };
};

const CURRENT_YEAR = new Date().getFullYear();
const BASE_YEAR = CURRENT_YEAR - 1; // último año calendario cerrado

export default function ProducerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producer, setProducer] = useState(null);
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState(String(BASE_YEAR));
  const [filters, setFilters] = useState({ product: '', buyer: '', dateFrom: '', dateTo: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [transactionsOpen, setTransactionsOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    if (!selectedCert) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setSelectedCert(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCert]);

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
        let fetchedTransactions = [];
        
        if (!isUUID) {
          // Fallback para IDs de prueba (p1, p2, p6) que vienen del HomePage
          if (id === 'p1') {
            producerData = {
              id: 'p1', producer_name: 'Cooperativa Agraria PURIFOR', zone: 'recuay',
              founded_year: 2014, estimated_members: 48, total_monthly_volume: 350,
              products: ['Palta Hass', 'Palta Fuerte', 'Melocotón'],
              certifications: ['Global GAP', 'Rainforest Alliance'],
              bio: 'Cooperativa ancashina con 48 productores y 15 sectores del Valle Fortaleza (Bolognesi). Para 2026 proyecta exportar 350 toneladas de palta Hass (+170% vs 2025), respaldada por las certificaciones Global GAP y Rainforest Alliance. La alianza estratégica con Antamina, TALSA, Ayni y Cedepas Norte ha elevado el rendimiento por hectárea de 6 a 15 toneladas.',
              sectors: 15, campaign2025: 130, campaign2026: 350, growth: 170,
              destinations: ['Reino Unido', 'Países Bajos', 'España', 'Alemania'],
              partners: ['Antamina', 'Cedepas Norte', 'TALSA', 'Ayni', 'SENASA'],
              phone: '+51 943 111 001', email: 'purifor@agroancash.pe'
            };
          } else if (id === 'p2') {
            producerData = {
              id: 'p2', producer_name: 'Asociación Valle de Casma', zone: 'casma',
              founded_year: 2012, estimated_members: 87, total_monthly_volume: 1640,
              products: ['Mango Kent', 'Limón Sutil', 'Pimiento Piquillo'],
              certifications: ['Global GAP', 'SMETA', 'HACCP'],
              bio: 'Agrupa a productores del valle de Casma, principal zona agroexportadora de mango Kent de Áncash con 5,000-6,000 ha y cerca de 5,000 agricultores. En la campaña 2026 fijó el precio mínimo de S/ 120 la java de 20 kg para mango marítimo. Exporta mango Kent, limón sutil y pimiento piquillo a Estados Unidos, Europa y Asia.',
              sectors: 8,
              destinations: ['Estados Unidos', 'Países Bajos', 'España', 'Reino Unido'],
              partners: ['Comité de Comercialización del Mango de Exportación', 'SENASA', 'MIDAGRI'],
              phone: '+51 943 111 002', email: 'vallecasma@agroancash.pe'
            };
          } else if (id === 'p6') {
            producerData = {
              id: 'p6', producer_name: 'Frutos del Pacífico', zone: 'huarmey',
              founded_year: 2018, estimated_members: 98, total_monthly_volume: 200,
              products: ['Mango Kent', 'Palta Hass'],
              certifications: ['Global GAP', 'GRASP', 'HACCP'],
              bio: 'Productores de mango Kent y palta Hass del valle de Huarmey. En febrero de 2026 concretaron su primera exportación de 19.6 toneladas a Francia, España, Rusia y Países Bajos. Cuentan con 186 hectáreas cultivadas, asistencia técnica de Antamina, y proyectan 200 toneladas exportadas en la campaña 2026.',
              sectors: 5, campaign2025: 80, campaign2026: 200, growth: 150,
              destinations: ['Francia', 'España', 'Rusia', 'Países Bajos', 'Estados Unidos'],
              partners: ['Antamina', 'Municipalidad de Huarmey', 'SENASA', 'Agencia Agraria Huarmey', 'ACUDIP'],
              phone: '+51 943 111 006', email: 'frutosdelpacifico@agroancash.pe'
            };
          } else {
            throw new Error('Productor no encontrado o ID inválido');
          }
        } else {
          // Fetch real producer details + product IDs + certifications + metadata in parallel
          [
            producerRes,
            ppRes,
            pcRes,
          ] = await Promise.all([
            supabase.from('producers')
              .select('id, farm_name, zone, logo_url, banner_url, hectares, founded_year, founded_source, export_since, is_active, profile_id, sectors, campaign_2025, campaign_2026, social_media, members, members_source, export_volume_tons, export_volume_source')
              .eq('id', id).eq('is_active', true).single(),
            supabase.from('product_producers')
              .select('product_id').eq('producer_id', id),
            supabase.from('producer_certifications')
              .select('certifications(name, logo_url, description)').eq('producer_id', id),
          ]);

          if (producerRes.error) throw producerRes.error;
          const data = producerRes.data;

          // Volumen exportado anual verificado/estimado por productor (fuente única de verdad)
          const totalVolume = Number(data.export_volume_tons) || 0;
          // Solo certificaciones a nivel productor (producer_certifications)
          const producerCerts = (pcRes.data || []).map(pc => pc.certifications).filter(c => c && c.name);

          // Fetch profile, destinations, partners, and transactions in parallel
          const [profileRes, destRes, partnerRes, txRes] = await Promise.all([
            supabase.from('profiles')
              .select('bio, phone, contact_email').eq('id', data.profile_id).single(),
            supabase.from('producer_destinations')
              .select('country').eq('producer_id', data.id),
            supabase.from('producer_partners')
              .select('partner_name').eq('producer_id', data.id),
            supabase.from('v_market_transactions')
              .select('code, date, product_name, buyer, destination, volume_kg, total_usd')
              .eq('producer_id', data.id)
              .order('date', { ascending: false }),
          ]);

          const profileBio = profileRes.data?.bio || null;
          const profilePhone = profileRes.data?.phone || null;
          const profileEmail = profileRes.data?.contact_email || null;
          const destinations = (destRes.data || []).map(d => d.country);
          const partners = (partnerRes.data || []).map(p => p.partner_name);
          fetchedTransactions = (txRes.data || []).map(tx => ({
            id: tx.code,
            code: tx.code,
            date: tx.date,
            product_name: tx.product_name || '',
            buyer: tx.buyer,
            destination: tx.destination,
            volumeKg: tx.volume_kg,
            totalUsd: tx.total_usd,
          }));

          const membersEst = data.members ?? null;
          const campaignGrowth = data.campaign_2025 && data.campaign_2025 > 0
            ? Math.round(((data.campaign_2026 - data.campaign_2025) / data.campaign_2025) * 100)
            : null;

          const socialMedia = data.social_media || {};
          const ruc = socialMedia.ruc || null;

          producerData = {
            ...data,
            producer_name: data.farm_name,
            founded_year: data.founded_year,
            estimated_members: membersEst,
            members_source: data.members_source || null,
            total_monthly_volume: totalVolume,
            certifications: producerCerts,
            bio: profileBio,
            phone: profilePhone,
            email: profileEmail,
            ruc,
            sectors: data.sectors,
            campaign2025: data.campaign_2025,
            campaign2026: data.campaign_2026,
            growth: campaignGrowth,
            destinations,
            partners,
          };
        }
        
        if (!producerData) throw new Error('Productor no encontrado');
        
        setProducer({
          ...producerData,
          location: ZONE_LABELS[producerData.zone] || producerData.zone,
          founded: producerData.founded_year,
          foundedSource: producerData.founded_source || null,
          members: producerData.estimated_members,
          membersSource: producerData.members_source || null,
          volume: producerData.total_monthly_volume,
          volumeSource: producerData.export_volume_source || null,
          certifications: Array.isArray(producerData.certifications) ? producerData.certifications : [],
          logo_url: producerData.logo_url || null,
          logo: getInitials(producerData.producer_name),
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
              supabase.from('product_images').select('product_id, url, position').in('product_id', prodIds).order('position'),
              supabase.from('product_certifications').select('product_id, certifications(name)').in('product_id', prodIds),
            ]);
            (imgsResult.data || []).forEach(img => {
              if (!imagesMap.has(img.product_id)) imagesMap.set(img.product_id, img.url);
            });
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

        // Transacciones: para UUIDs se obtienen de v_market_transactions (RLS pública);
        // para fallback (p1/p2/p6) se usan datos demo.
        if (isUUID) {
          setTransactions(fetchedTransactions);
        } else {
          setTransactions([
            { id: '1', code: 'INQ-A1B2C3D4', date: '2026-05-15', buyer: 'EuroFresh Imports', destination: 'Rotterdam, NL', volumeKg: 25000, totalUsd: 45000 },
            { id: '2', code: 'INQ-E5F6G7H8', date: '2026-06-02', buyer: 'Pacific Agro', destination: 'Los Angeles, US', volumeKg: 18000, totalUsd: 38500 }
          ]);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Años calendario disponibles en las transacciones (desc), p. ej. 2026, 2025, ...
  const availableYears = useMemo(() => {
    const years = new Set(transactions.map(t => new Date(t.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  }, [transactions]);

  const PERIODS = useMemo(
    () => ['Hoy', '7 días', '30 días', 'YTD', ...availableYears.map(String)],
    [availableYears]
  );

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    // Filtro por año calendario (período numérico de 4 dígitos)
    if (/^\d{4}$/.test(period)) {
      const y = Number(period);
      return transactions.filter(t => new Date(t.date).getFullYear() === y);
    }
    let cutoff;
    if (period === 'Hoy') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 1); }
    else if (period === '7 días') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 7); }
    else if (period === '30 días') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 30); }
    else if (period === 'YTD') cutoff = new Date(now.getFullYear(), 0, 1);
    else cutoff = new Date(now);
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d >= cutoff && d <= now;
    });
  }, [transactions, period]);

  const sortedTransactions = useMemo(() => {
    let sortable = filteredTransactions.filter(t => {
      if (filters.product && !(t.product_name || '').toLowerCase().includes(filters.product.toLowerCase())) return false;
      if (filters.buyer && !(t.buyer || '').toLowerCase().includes(filters.buyer.toLowerCase())) return false;
      if (filters.dateFrom) {
        const txDate = new Date(t.date);
        const from = new Date(filters.dateFrom);
        from.setHours(0, 0, 0, 0);
        if (txDate < from) return false;
      }
      if (filters.dateTo) {
        const txDate = new Date(t.date);
        const to = new Date(filters.dateTo);
        to.setHours(23, 59, 59, 999);
        if (txDate > to) return false;
      }
      return true;
    });

    sortable.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortable;
  }, [filteredTransactions, sortConfig, filters]);

  const summary = useMemo(() => {
    const total = sortedTransactions.reduce((s, t) => s + Number(t.totalUsd || 0), 0);
    const volume = sortedTransactions.reduce((s, t) => s + Number(t.volumeKg || 0), 0);
    return { total, count: sortedTransactions.length, volume };
  }, [sortedTransactions]);

  // Volumen exportado del año base (último cerrado): suma real de transacciones
  // de ese año, para que la cabecera coincida exactamente con el histórico.
  // Fallback a export_volume_tons si no hay transacciones de ese año.
  const baseYearVolume = useMemo(() => {
    const kg = transactions
      .filter(t => new Date(t.date).getFullYear() === BASE_YEAR)
      .reduce((s, t) => s + Number(t.volumeKg || 0), 0);
    if (kg > 0) return Math.round(kg / 1000);
    return producer ? Number(producer.volume) || 0 : 0;
  }, [transactions, producer]);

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
                <h1 className="font-display font-bold text-3xl md:text-4xl text-balance leading-tight text-white">{producer.name}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80 text-sm mt-3">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {producer.location}</span>
                  <span className="inline-flex items-center gap-1.5" title={producer.foundedSource || undefined}><Calendar className="h-4 w-4" /> Fundada en {producer.founded}</span>
                  <span className="inline-flex items-center gap-1.5" title={producer.membersSource || undefined}><Users className="h-4 w-4" /> {producer.members ? `${producer.membersSource && producer.membersSource.startsWith('Estimación') ? '≈' : ''}${producer.members} socios` : 'socios —'}</span>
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
            { icon: TrendingUp, value: `${formatNumber(baseYearVolume)} t`, label: `Volumen exportado ${BASE_YEAR}`, title: producer.volumeSource || undefined },
            { icon: Sprout, value: producer.products.length, label: 'Líneas de producto' },
            { icon: Users, value: producer.members ? `${producer.membersSource && producer.membersSource.startsWith('Estimación') ? '≈' : ''}${formatNumber(producer.members)}` : '—', label: 'Socios activos', title: producer.membersSource || undefined },
            { icon: Award, value: producer.certifications.length, label: 'Certificaciones' },
          ].map(s => (
            <div key={s.label} className="card p-5" title={s.title}>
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
                <div
                  onClick={() => setTransactionsOpen(!transactionsOpen)}
                  className="cursor-pointer select-none group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <SectionHeader
                      eyebrow="Operaciones formales"
                      title="Histórico de Transacciones"
                    />
                    <div className={`flex items-center gap-2 pt-1 shrink-0 transition-colors ${transactionsOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                      <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{transactionsOpen ? 'Ocultar' : 'Ver transacciones'}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${transactionsOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </div>

                {transactionsOpen && (
                  <>
                    <div className="mt-4 card p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Calendar className="h-4 w-4 text-ink-soft" />
                          <span className="text-ink-muted">Período:</span>
                          <div className="flex gap-1 bg-stone-100 p-0.5 rounded-md">
                            {PERIODS.map(p => (
                              <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 text-xs font-medium rounded ${period === p ? 'bg-white text-primary shadow-soft' : 'text-ink-muted hover:text-ink'}`}
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>
                        {(filters.product || filters.buyer || filters.dateFrom || filters.dateTo) && (
                          <button
                            onClick={() => setFilters({ product: '', buyer: '', dateFrom: '', dateTo: '' })}
                            className="text-ink-muted hover:text-ink text-sm whitespace-nowrap"
                          >
                            Limpiar filtros ✕
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0 max-w-[180px]">
                          <Tag className="h-4 w-4 text-ink-soft shrink-0" />
                          <input
                            type="text"
                            placeholder="Producto..."
                            value={filters.product}
                            onChange={(e) => setFilters(prev => ({ ...prev, product: e.target.value }))}
                            className="input py-1.5 text-sm min-w-0 w-full"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0 max-w-[180px]">
                          <Users className="h-4 w-4 text-ink-soft shrink-0" />
                          <input
                            type="text"
                            placeholder="Comprador..."
                            value={filters.buyer}
                            onChange={(e) => setFilters(prev => ({ ...prev, buyer: e.target.value }))}
                            className="input py-1.5 text-sm min-w-0 w-full"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm shrink-0">
                          <Calendar className="h-4 w-4 text-ink-soft shrink-0" />
                          <span className="text-ink-muted whitespace-nowrap">Desde:</span>
                          <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                            className="input w-auto py-1.5 text-sm shrink-0"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm shrink-0">
                          <Calendar className="h-4 w-4 text-ink-soft shrink-0" />
                          <span className="text-ink-muted whitespace-nowrap">Hasta:</span>
                          <input
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                            className="input w-auto py-1.5 text-sm shrink-0"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 card-flat overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="data-table min-w-[700px]">
                          <thead>
                            <tr>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'code',
                                    direction: prev.key === 'code' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-left"
                                >
                                  Código
                                  {sortConfig.key === 'code' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'date',
                                    direction: prev.key === 'date' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-left"
                                >
                                  Fecha
                                  {sortConfig.key === 'date' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'product_name',
                                    direction: prev.key === 'product_name' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-left"
                                >
                                  Producto
                                  {sortConfig.key === 'product_name' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'buyer',
                                    direction: prev.key === 'buyer' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-left"
                                >
                                  Comprador
                                  {sortConfig.key === 'buyer' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'destination',
                                    direction: prev.key === 'destination' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-left"
                                >
                                  Destino
                                  {sortConfig.key === 'destination' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'volumeKg',
                                    direction: prev.key === 'volumeKg' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-right"
                                >
                                  Volumen
                                  {sortConfig.key === 'volumeKg' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                              <th>
                                <button
                                  onClick={() => setSortConfig(prev => ({
                                    key: 'totalUsd',
                                    direction: prev.key === 'totalUsd' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                                  }))}
                                  className="flex items-center gap-1 w-full text-right"
                                >
                                  Monto
                                  {sortConfig.key === 'totalUsd' && (
                                    sortConfig.direction === 'asc' ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />
                                  )}
                                </button>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedTransactions.map(t => (
                              <tr key={t.id}>
                                <td className="font-mono text-xs text-ink-soft">{t.code}</td>
                                <td className="font-mono text-xs">{formatDate(t.date)}</td>
                                <td className="text-ink text-xs">{t.product_name || '—'}</td>
                                <td className="text-ink">{t.buyer}</td>
                                <td className="text-ink-muted text-xs">{t.destination}</td>
                                <td className="font-mono text-right">{formatNumber(t.volumeKg)} kg</td>
                                <td className="font-mono text-right font-semibold">{formatPrice(t.totalUsd)}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-stone-50 font-semibold">
                              <td colSpan={5} className="text-ink">Total</td>
                              <td className="font-mono text-right">{formatNumber(summary.volume)} kg</td>
                              <td className="font-mono text-right text-ink">{formatPrice(summary.total)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  </>
                )}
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
              {producer.certifications.length === 0 ? (
                <p className="text-sm text-ink-muted">Sin certificaciones registradas.</p>
              ) : (
                <ul className="space-y-1.5">
                  {producer.certifications.map((raw) => {
                    const cert = normalizeCert(raw);
                    return (
                      <li key={cert.name}>
                        <button
                          type="button"
                          onClick={() => cert.pdfUrl && setSelectedCert(cert)}
                          className="w-full flex items-center gap-3 text-sm text-ink rounded-lg p-2 -mx-2 hover:bg-surface-alt transition-colors text-left"
                          title={cert.description || `Ver certificado: ${cert.name}`}
                        >
                          {cert.logoUrl ? (
                            <img
                              src={cert.logoUrl}
                              alt={cert.name}
                              loading="lazy"
                              className="h-9 w-9 object-contain shrink-0"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          ) : (
                            <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                          )}
                          <span className="flex-1 font-medium leading-tight">{cert.name}</span>
                          <FileText className="h-4 w-4 text-ink-soft shrink-0" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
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
                {producer.phone && (
                  <a href={`tel:${producer.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2 text-ink-muted hover:text-primary">
                    <Phone className="h-4 w-4" /> {producer.phone}
                  </a>
                )}
                {producer.email && (
                  <a href={`mailto:${producer.email}`} className="flex items-center gap-2 text-ink-muted hover:text-primary">
                    <Mail className="h-4 w-4" /> {producer.email}
                  </a>
                )}
                {producer.ruc && (
                  <p className="flex items-center gap-2 text-ink-muted">
                    <FileText className="h-4 w-4" /> RUC: {producer.ruc}
                  </p>
                )}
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

      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedCert(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Certificado ${selectedCert.name}`}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-line">
              <div className="flex items-center gap-3 min-w-0">
                {selectedCert.logoUrl && (
                  <img src={selectedCert.logoUrl} alt="" className="h-7 w-7 object-contain shrink-0" />
                )}
                <h3 className="font-display font-semibold text-ink truncate">{selectedCert.name}</h3>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={selectedCert.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                >
                  <ExternalLink className="h-4 w-4" /> Abrir en pestaña
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="p-1.5 rounded-lg hover:bg-surface-alt text-ink-soft"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={selectedCert.pdfUrl}
              title={`Certificado ${selectedCert.name}`}
              className="flex-1 w-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
