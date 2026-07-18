import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Check, MapPin, Calendar,
  Package, Thermometer, Truck, Download, MessageSquare,
  ChevronRight, ShieldCheck, Award, Share2, Printer, Phone, Mail,
  TrendingUp, Loader2
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import ProductCard from '../components/ProductCard';
import PriceChart from '../components/PriceChart';
import QuoteModal from '../components/QuoteModal';
import CertificationPdfModal from '../components/CertificationPdfModal';
import SafeImage from '../components/SafeImage';
import { formatPrice } from '../utils/format';
import { supabase } from '../lib/supabase';
import { getCategoryLabel } from '../data/mockData';
import { getSeasonText } from '../utils/helpers';

const TABS = [
  { id: 'specs', label: 'Especificaciones' },
  { id: 'logistics', label: 'Logística' },
  { id: 'commercial', label: 'Condiciones comerciales' },
  { id: 'certifications', label: 'Certificaciones' },
];

// Mapea el nombre de certificación (usado en product.certifications y en la DB) al slug del PDF.
const CERT_PDF_SLUG = {
  'Global GAP': 'global-gap',
  'SENASA': 'senasa',
  'Orgánico': 'organico',
  'Orgánico (USDA)': 'organico-usda',
  'Orgánico (EU)': 'organico-eu',
  'Fair Trade': 'fair-trade',
  'HACCP': 'haccp',
  'BRC': 'brc',
  'BRCGS': 'brc',
  'Campo Limpio': 'campo-limpio',
  'For Life': 'for-life',
  'GMP': 'gmp',
  'Grasp': 'grasp',
  'GRASP': 'grasp',
  'Huella de Carbono': 'huella-de-carbono',
  'Huella de Carbono (ISO 14064-1)': 'huella-de-carbono-iso-14064-1',
  'Kosher': 'kosher',
  'LEAF Marque': 'leaf-marque',
  'Rainforest Alliance': 'rainforest-alliance',
  'SMETA': 'smeta',
  'SPRING': 'spring',
  'EUDR Compliance': 'eudr-compliance',
  'FSMA 204 (Trazabilidad)': 'fsma-204-trazabilidad',
  'FSMA PSR': 'fsma-psr',
  'FSSC 22000': 'fssc-22000',
  'Gluten Free': 'gluten-free',
  'Halal': 'halal',
  'ISO 14001': 'iso-14001',
  'ISO 22000': 'iso-22000',
  'Orgánico (JAS)': 'organico-jas',
  'Regenerativa (RA)': 'regenerativa-ra',
  'RTPO Peru': 'rtpo-peru',
  'SA8000': 'sa8000',
};

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState('specs');
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [priceHistory, setPriceHistory] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        
        // Fetch product from products table (v_catalog view may not exist)
        const { data: productData, error: productError } = await supabase
          .from('products')
          .select(`
            id,
            slug,
            name,
            category,
            variety,
            description,
            caliber,
            packaging,
            min_order_kg,
            price_usd_kg,
            price_cif_kg,
            price_range,
            is_featured,
            weekly_change,
            monthly_volume,
            season_start,
            season_end,
            producer_id,
            ficha_tecnica_url
          `)
          .eq('slug', slug)
          .eq('is_active', true)
          .single();

        if (productError) throw productError;

        // Fetch producer info
        const { data: producerData, error: producerError } = await supabase
          .from('producers')
          .select('id, farm_name, zone, logo_url, banner_url, is_active')
          .eq('id', productData.producer_id)
          .eq('is_active', true)
          .single();

        if (producerError) throw producerError;

        // Fetch gallery images (ordered by position)
        const { data: galleryData } = await supabase
          .from('product_images')
          .select('url, position')
          .eq('product_id', productData.id)
          .order('position');

        // Main image = lowest-position image (fallback when no position=0 exists)
        const mainImageData = galleryData?.[0] || null;

        // Fetch Var. Referencial (last tx vs weighted yearly average)
        const { data: varRefData } = await supabase
          .from('v_var_referencial')
          .select('variation_percent, last_tx_date')
          .eq('slug', slug)
          .maybeSingle();

        // Fetch certifications
        const { data: certData } = await supabase
          .from('product_certifications')
          .select('certification_id, certifications(name, logo_url)')
          .eq('product_id', productData.id);

        const certifications = certData?.map(c => c.certifications?.name).filter(Boolean) || [];

        // Fetch price history
        const { data: priceHistoryData } = await supabase
          .from('product_price_history')
          .select('price_usd_kg, changed_at')
          .eq('product_id', productData.id)
          .order('changed_at', { ascending: true });

        if (priceHistoryData && priceHistoryData.length > 0) {
          setPriceHistory(
            priceHistoryData.map((entry) => {
              const d = new Date(entry.changed_at);
              const month = d.getMonth();
              const day = d.getDate();
              const year = d.getFullYear();
              return {
                value: entry.price_usd_kg,
                month,
                date: `${String(month + 1).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`,
              };
            })
          );
        }

        const mainImage = mainImageData?.url;
        const gallery = galleryData?.map(g => g.url) || (mainImage ? [mainImage] : []);

        const formattedProduct = {
          id: productData.id,
          slug: productData.slug,
          name: productData.name,
          variety: productData.variety,
          category: productData.category,
          description: productData.description,
          longDescription: productData.description,
          image: mainImage,
          fallback: mainImage,
          gallery,
          certifications,
          pricePerKg: { 
            fob: productData.price_usd_kg || 0, 
            cif: productData.price_cif_kg || (productData.price_usd_kg ? productData.price_usd_kg * 1.1 : 0), 
            range: productData.price_range || '' 
          },
          weeklyChange: varRefData?.variation_percent,
          lastTxDate: varRefData?.last_tx_date,
          monthlyVolume: productData.monthly_volume || 0,
          featured: productData.is_featured,
          origin: producerData?.farm_name ? `${producerData.farm_name}, ${producerData.zone}` : producerData?.zone,
          minOrder: productData.min_order_kg ? `${productData.min_order_kg / 1000} t` : 'Consultar',
          availability: getSeasonText(productData.season_start, productData.season_end),
          specs: {
            calibre: productData.caliber,
            empaque: productData.packaging,
            temperatura: 'Según especificación',
            vida_util: 'Según especificación',
            brix: 'Según especificación',
            contenedor: '40\' Reefer',
          },
          incoterms: ['FOB', 'CIF'],
          paymentTerms: 'LC irrevocable a la vista / 30% anticipo, 70% contra B/L',
          fichaTecnicaUrl: productData.ficha_tecnica_url || null,
        };
        setProduct(formattedProduct);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  // Para productos relacionados - SIEMPRE se ejecuta (Regla de Hooks)
  useEffect(() => {
    if (!product?.category || !product?.id) return;
    
    const fetchRelated = async () => {
      try {
        // Query products table directly (v_catalog view may not exist)
        const { data: relatedData, error: relatedError } = await supabase
          .from('products')
          .select(`
            id, slug, name, variety, category, description,
            price_usd_kg, price_cif_kg, price_range, weekly_change, monthly_volume,
            is_featured, producer_id
          `)
          .eq('category', product.category)
          .neq('id', product.id)
          .eq('is_active', true)
          .limit(3);

        if (!relatedError && relatedData) {
          const relatedIds = relatedData.map(p => p.producer_id).filter(Boolean);
          let producersMap = new Map();
          if (relatedIds.length > 0) {
            const { data: prods } = await supabase
              .from('producers')
              .select('id, farm_name, zone')
              .in('id', relatedIds);
            producersMap = new Map((prods || []).map(p => [p.id, p]));
          }

          const relatedProductIds = relatedData.map(p => p.id);
          let imagesMap = new Map();
          if (relatedProductIds.length > 0) {
            const { data: imgs } = await supabase
              .from('product_images')
              .select('product_id, url, position')
              .in('product_id', relatedProductIds)
              .order('position');
            (imgs || []).forEach(img => {
              if (!imagesMap.has(img.product_id)) imagesMap.set(img.product_id, img.url);
            });
          }

          setRelatedProducts(relatedData.map(p => {
            const producer = producersMap.get(p.producer_id);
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
              certifications: [],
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
          }));
        }
      } catch (err) {
        // silent — related products are non-critical
      }
    };
    fetchRelated();
  }, [product?.category, product?.id]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-ink-muted">Cargando producto...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Error al cargar</h1>
        <p className="text-danger mb-4">{error}</p>
        <Link to="/catalog" className="btn-primary mt-4">Volver al catálogo</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Producto no encontrado</h1>
        <Link to="/catalog" className="btn-primary mt-4">Volver al catálogo</Link>
      </div>
    );
  }

  const trend = product.weeklyChange > 0 ? 'up' : product.weeklyChange < 0 ? 'down' : 'flat';

  return (
    <div className="bg-cream animate-fade-in pb-20 lg:pb-0">
      <div className="container-page py-8 md:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6 flex-wrap">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/catalog" className="hover:text-primary">Catálogo</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink">{getCategoryLabel(product.category)}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink font-medium">{product.name}</span>
        </nav>

        <Link to="/" state={{ scrollTo: 'before-destacados' }} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </Link>

        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="card-flat overflow-hidden">
              <div className="aspect-[4/3] bg-stone-100 relative">
                <SafeImage
                  src={product.gallery[activeImg]}
                  fallback={product.fallback}
                  fallbacks={product.gallery.filter((_, i) => i !== activeImg)}
                  variant="product"
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.featured && (
                  <span className="absolute top-4 left-4 badge-secondary">Producto destacado</span>
                )}
                <div className="absolute bottom-4 right-4 flex gap-2">
                  <button className="p-2 rounded-md bg-white/90 backdrop-blur hover:bg-white text-ink" aria-label="Compartir"><Share2 className="h-4 w-4" /></button>
                  <button className="p-2 rounded-md bg-white/90 backdrop-blur hover:bg-white text-ink" aria-label="Imprimir"><Printer className="h-4 w-4" /></button>
                </div>
              </div>
              {product.gallery.length > 1 && (
                <div className="flex gap-2 p-3 border-t border-line overflow-x-auto scrollbar-none">
                  {product.gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition ${
                        activeImg === i ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        fallback={product.fallback}
                        fallbacks={product.gallery.filter((_, j) => j !== i)}
                        variant="product"
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-sm text-secondary font-semibold uppercase tracking-wider mb-2">
              <MapPin className="h-3.5 w-3.5" /> {product.origin}
            </div>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-ink text-balance leading-tight">{product.name}</h1>
            <p className="text-ink-muted mt-1">{product.variety}</p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {product.certifications.map(c => (
                <span key={c} className="badge-primary inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> {c}
                </span>
              ))}
            </div>

            <p className="mt-5 text-ink leading-relaxed text-balance">{product.longDescription}</p>

            {/* Precio */}
            <div className="mt-6 card p-5 bg-gradient-to-br from-primary-50/50 to-white">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft">Precio FOB Referencial</div>
                  <div className="font-mono font-bold text-3xl text-ink mt-1">
                    {formatPrice(product.pricePerKg.fob)}<span className="text-sm text-ink-soft">/kg</span>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded ${
                  trend === 'up' ? 'text-ink bg-green-50' : trend === 'down' ? 'text-danger bg-red-50' : 'text-ink-muted bg-stone-50'
                }`}>
                  {trend === 'up' ? <ArrowUp className="h-3.5 w-3.5" /> : trend === 'down' ? <ArrowDown className="h-3.5 w-3.5" /> : null}
                  {product.weeklyChange != null
                    ? `${Math.abs(product.weeklyChange).toFixed(1)}% Var.Ref.`
                    : '—'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft">Rango</div>
                  <div className="font-mono text-ink">{product.pricePerKg.range} USD/kg</div>
                </div>
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft">CIF +0.40</div>
                  <div className="font-mono text-ink">{formatPrice(product.pricePerKg.cif)}/kg</div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-line">
                <Calendar className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-2xs text-ink-soft uppercase tracking-wider">Temporada</div>
                  <div className="font-medium text-ink text-xs">{product.availability}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-line">
                <Package className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-2xs text-ink-soft uppercase tracking-wider">Pedido mín.</div>
                  <div className="font-medium text-ink text-xs">{product.minOrder}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button onClick={() => setQuoteOpen(true)} className="btn-primary flex-1">
                <MessageSquare className="h-4 w-4" /> Solicitar cotización
              </button>
              {product.fichaTecnicaUrl && (
                <a
                  href={product.fichaTecnicaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline flex-1"
                >
                  <Download className="h-4 w-4" /> Ficha técnica PDF
                </a>
              )}
            </div>

            <div className="mt-5 pt-5 border-t border-line grid grid-cols-2 gap-4 text-sm">
              <a href="tel:+51961862207" className="flex items-center gap-2 text-ink-muted hover:text-primary">
                <Phone className="h-4 w-4" /> +51 961 862 207
              </a>
              <a href="mailto:educadigital.correo@gmail.com" className="flex items-center gap-2 text-ink-muted hover:text-primary">
                <Mail className="h-4 w-4" /> educadigital.correo@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card-flat overflow-hidden mb-12">
          <div className="flex border-b border-line overflow-x-auto scrollbar-none">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${
                  tab === t.id ? 'border-primary text-primary' : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="p-6 md:p-8">
            {tab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="p-4 rounded-lg bg-stone-50/50 border border-line">
                    <div className="text-2xs uppercase tracking-wider text-ink-soft mb-1">{k.replace('_', ' ')}</div>
                    <div className="font-medium text-ink">{v}</div>
                  </div>
                ))}
              </div>
            )}
            {tab === 'logistics' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-ink mb-3 flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> Embarque</h4>
                  <ul className="space-y-2 text-sm text-ink-muted">
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Puerto de embarque: Callao / Paita</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Tiempo de tránsito: 18-32 días según destino</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Cadena de frío continua con data logger</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Consolidación de carga disponible</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-ink mb-3 flex items-center gap-2"><Thermometer className="h-4 w-4 text-primary" /> Cadena de frío</h4>
                  <ul className="space-y-2 text-sm text-ink-muted">
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Temperatura: {product.specs.temperatura}</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Contenedor 40' Reefer con atmósfera controlada</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Monitoreo remoto de temperatura y humedad</li>
                    <li className="flex items-start gap-2"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /> Pre-cooling dentro de las 4h post-cosecha</li>
                  </ul>
                </div>
              </div>
            )}
            {tab === 'commercial' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-ink mb-3">Incoterms</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.incoterms.map(i => <span key={i} className="badge-primary">{i}</span>)}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-ink mb-3">Condiciones de pago</h4>
                  <p className="text-sm text-ink-muted">{product.paymentTerms}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-ink mb-3">Documentación</h4>
                  <ul className="text-sm text-ink-muted space-y-1.5">
                    <li>· Certificado fitosanitario SENASA</li>
                    <li>· Certificado de origen</li>
                    <li>· Lista de empaque y B/L</li>
                    <li>· Análisis de laboratorio (residuos)</li>
                  </ul>
                </div>
              </div>
            )}
            {tab === 'certifications' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {product.certifications.map(c => {
                  const slug = CERT_PDF_SLUG[c];
                  const hasPdf = Boolean(slug);
                  const logoSrc = slug ? `/certifications/logos/${slug}.svg` : null;
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={!hasPdf}
                      onClick={() => hasPdf && setSelectedCert({
                        name: c,
                        pdfUrl: `/certifications/${slug}.pdf`,
                        logoUrl: logoSrc,
                      })}
                      className={
                        'text-left flex items-start gap-3 p-4 rounded-lg border border-line transition-colors ' +
                        (hasPdf
                          ? 'hover:border-primary hover:bg-primary-50 cursor-pointer'
                          : 'opacity-60 cursor-not-allowed')
                      }
                      title={hasPdf ? `Ver detalle de la certificación ${c} (PDF)` : `Detalle de ${c} en preparación`}
                    >
                      <div className="w-10 h-10 rounded-md bg-primary-50 text-primary flex items-center justify-center shrink-0 overflow-hidden">
                        {logoSrc ? (
                          <img src={logoSrc} alt={c} className="w-full h-full object-contain p-1" />
                        ) : (
                          <Award className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-ink">{c}</div>
                        <div className="text-xs text-ink-soft mt-0.5">
                          {hasPdf ? 'Certificación vigente · Ver detalle (PDF)' : 'Detalle en preparación'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chart + Top exports side */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg text-ink inline-flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" /> Tendencia de precio
              </h3>
              <span className="text-2xs text-ink-soft">USD/kg · {priceHistory.length} meses</span>
            </div>
            <PriceChart data={priceHistory} color="#1F4D2A" height={200} />
          </div>
          <div className="card p-6">
            <h3 className="font-display font-semibold text-lg text-ink mb-4">Información clave</h3>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-line pb-2">
                <dt className="text-ink-soft">Volumen mensual</dt>
                <dd className="font-mono font-semibold text-ink">{product.monthlyVolume} t</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-2">
                <dt className="text-ink-soft">Var. Referencial</dt>
                <dd className={`font-mono font-semibold ${trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-ink-muted'}`}>
                  {product.weeklyChange != null
                    ? `${trend === 'up' ? '+' : ''}${product.weeklyChange.toFixed(2)}%`
                    : 'Sin datos'}
                </dd>
              </div>
              <div className="flex justify-between border-b border-line pb-2">
                <dt className="text-ink-soft">Origen</dt>
                <dd className="font-medium text-ink text-right">{product.origin}</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-2">
                <dt className="text-ink-soft">Categoría</dt>
                <dd className="font-medium text-ink">{getCategoryLabel(product.category)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Temporada</dt>
                <dd className="font-medium text-ink text-right text-xs">{product.availability}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-6">
              <SectionHeader
                eyebrow="Productos relacionados"
                title="También en esta categoría"
              />
              <Link to={`/catalog?cat=${encodeURIComponent(product.category)}`} className="btn-outline btn-sm self-end">
                Ver más <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} preselectedSlug={product.slug} />
      <CertificationPdfModal certification={selectedCert} onClose={() => setSelectedCert(null)} />

      {/* Sticky mobile CTA bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-white/95 backdrop-blur border-t border-line px-4 py-3 z-40 flex items-center justify-between animate-slide-up-fade">
        <div>
          <span className="text-2xs text-ink-soft uppercase tracking-wider">FOB</span>
          <span className="font-mono font-bold text-lg text-ink ml-1">{formatPrice(product.pricePerKg.fob)}</span>
          <span className="text-xs text-ink-soft">/kg</span>
        </div>
        <button onClick={() => setQuoteOpen(true)} className="btn-primary btn-md">
          Solicitar Cotización
        </button>
      </div>
    </div>
  );
}
