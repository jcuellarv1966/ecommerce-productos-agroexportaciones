import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUp, ArrowDown, Activity, Calendar, ChevronDown, ChevronRight,
  Download, FileSpreadsheet, Globe2, Building2, Users, TrendingUp, FileText, Tag
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import IndicatorCard from '../components/IndicatorCard';
import MarketTable from '../components/MarketTable';
import { formatPrice, formatNumber, formatDate } from '../utils/format';
import { exportToCSV, exportToExcel } from '../utils/export';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { SECTOR_2026 } from '../data/mockData';
import { getSectorKPI, getTopProductsYTD, getDailySummary } from '../backend';
const PERIODS = ['Hoy', '7 días', '30 días', 'YTD'];

const CURRENCIES = [
  { id: 'USD', label: 'Dólar (USD)' },
  { id: 'EUR', label: 'Euro (EUR)' },
  { id: 'PEN', label: 'Sol (PEN)' },
];

// Columnas para exportar cotizaciones (tabla de precios por producto)
const COLS_COTIZACIONES = [
  { key: 'name',          label: 'Producto' },
  { key: 'variety',       label: 'Variedad' },
  { key: 'zone',          label: 'Origen' },
  { key: 'price_usd_kg',  label: 'Precio FOB (USD/kg)' },
  { key: 'price_cif_kg',  label: 'Precio CIF (USD/kg)' },
  { key: 'price_range',   label: 'Rango de precios' },
  { key: 'calculated_weekly_change', label: 'Vs. Ref. (%)' },
  { key: 'days_since_last_tx', label: 'Últ. Txn' },
  { key: 'calculated_monthly_volume', label: 'Volumen mensual (t)' },
];

// Columnas para exportar transacciones históricas
const COLS_TRANSACCIONES = [
  { key: 'code',              label: 'Código' },
  { key: 'date',              label: 'Fecha' },
  { key: 'producer_name',     label: 'Productor / Asociación' },
  { key: 'buyer_anonymized',  label: 'Comprador' },
  { key: 'product_name',      label: 'Producto' },
  { key: 'volume_kg',         label: 'Volumen (kg)' },
  { key: 'price_usd_kg',      label: 'Precio USD/kg' },
  { key: 'total_usd',         label: 'Monto total (USD)' },
  { key: 'source',            label: 'Fuente' },
];

export default function QuotesPage() {
  const { profile } = useAuth();
  const location = useLocation();
  const [period, setPeriod] = useState('YTD');
  const [currency, setCurrency] = useState('USD');
  const [transactions, setTransactions] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [sectorData, setSectorData] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [adminInquiries, setAdminInquiries] = useState([]);
  const [topExports, setTopExports] = useState([]);
  const [dailySummary, setDailySummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportBtnRef = useRef(null);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [filters, setFilters] = useState({ producer: '', buyer: '', product: '', dateFrom: '', dateTo: '' });
  const [catalogOriginFilter, setCatalogOriginFilter] = useState('');
  const [catalogProductFilter, setCatalogProductFilter] = useState('');
  const [indicatorProductFilter, setIndicatorProductFilter] = useState('');
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(e) {
      if (exportBtnRef && exportBtnRef.current && !exportBtnRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Exportar cotizaciones por producto
  const handleExportCotizaciones = (format) => {
    setExportMenuOpen(false);
    const filename = `cotizaciones-ancash-${new Date().toISOString().slice(0,10)}`;
    if (format === 'csv') exportToCSV(catalogProducts, COLS_COTIZACIONES, filename);
    else exportToExcel(catalogProducts, COLS_COTIZACIONES, filename, 'Cotizaciones');
  };

  // Exportar historial de transacciones (período actual con filtros)
  const handleExportTransacciones = (format) => {
    const rows = sortedTransactions.map(t => ({
      code: t.code,
      date: t.date,
      producer_name: t.producers?.farm_name || '',
      buyer_anonymized: t.buyer_anonymized,
      product_name: t.products?.name || '',
      volume_kg: t.volume_kg,
      price_usd_kg: t.price_usd_kg,
      total_usd: t.total_usd,
      source: t.source || 'SUNAT / MIDAGRI',
    }));
    const filename = `transacciones-ancash-${period.replace(' ', '')}-${new Date().toISOString().slice(0,10)}`;
    if (format === 'csv') exportToCSV(rows, COLS_TRANSACCIONES, filename);
    else exportToExcel(rows, COLS_TRANSACCIONES, filename, `Transacciones ${period}`);
  };

  useEffect(() => {
    let ignore = false;

    async function fetchData() {
      setLoading(true);

      try {
        // Intentar cargar desde Supabase con manejo de errores
        let txResult, catResult, sectorResult;
        
        // Transacciones con manejo de errores
        try {
          txResult = await supabase
            .from('market_transactions')
            .select('*, producers!inner(farm_name), products!inner(name)')
            .order('date', { ascending: false });
        } catch (err) {
          console.warn('Transactions query failed, usando mock:', err);
          txResult = { data: null, error: null };
        }
        
        // Catálogo con manejo de errores (vista v_market_indicators que incluye zone desde productores)
        try {
          catResult = await supabase
            .from('v_market_indicators')
            .select('id, slug, name, variety, category, price_usd_kg, price_cif_kg, price_range, calculated_weekly_change, days_since_last_tx, calculated_monthly_volume, is_active, producer_id, zone')
            .eq('is_active', true)
            .order('name', { ascending: true });
        } catch (err) {
          console.warn('Catalog query failed, usando mock:', err);
          catResult = { data: null, error: null };
        }
        
        // Sector KPI con manejo de errores
        try {
          sectorResult = await getSectorKPI('Q1', 2026);
        } catch (err) {
          console.warn('Sector KPI failed, usando mock:', err);
          sectorResult = { data: null, error: null };
        }

        // Top productos YTD desde la BD (datos institucionales)
        try {
          const topResult = await getTopProductsYTD(2026, 3);
          if (topResult.data) {
            setTopExports(topResult.data);
          }
        } catch (err) {
          console.warn('Top products YTD query failed:', err);
        }

        // Resumen del día desde la BD (datos institucionales)
        try {
          const dsResult = await getDailySummary();
          if (dsResult.data) {
            setDailySummary(dsResult.data);
          }
        } catch (err) {
          console.warn('Daily summary query failed:', err);
        }

        if (!ignore) {
          if (txResult.data) setTransactions(txResult.data);

          if (catResult.data && catResult.data.length > 0) {
            setCatalogProducts(catResult.data);
            const mappedIndicators = catResult.data.map(p => ({
              label: p.name,
              value: p.price_usd_kg || 0,
              unit: 'USD/kg',
              change: p.calculated_weekly_change || 0,
              range: p.price_range || '0.00 - 0.00'
            }));
            setIndicators(mappedIndicators);
          }
          
          // Si sectorResult.data es null, usar datos mockeados
          if (sectorResult.data) {
            setSectorData({
              totalUsdBn: sectorResult.data.total_exports_usd_bn,
              growth: sectorResult.data.growth_yoy,
              companies: sectorResult.data.active_companies,
              topProduct: sectorResult.data.top_product,
              topProductGrowth: sectorResult.data.top_product_growth,
              topProductUsd: sectorResult.data.top_product_volume,
              topCompanies: sectorResult.data.top_companies,
              ancashPartnerships: sectorResult.data.ancash_partnerships,
            });
          } else {
            setSectorData(SECTOR_2026.q1);
          }
          
          setLoading(false);
        }
      } catch (error) {
        if (!ignore) {
          console.error('Error loading data from Supabase:', error);
          // Usar datos mockeados completos como respaldo
          setSectorData(SECTOR_2026.q1);
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    async function fetchAdminData() {
      if (profile?.role === 'admin') {
        try {
          const { data: inqData, error } = await supabase
            .from('inquiries')
            .select(`
              id, created_at, contact_company, contact_country, quantity_kg, status,
              products(name)
            `)
            .order('created_at', { ascending: false });

          if (!error && inqData) {
            setAdminInquiries(inqData);
          }
        } catch (error) {
          console.error('Error loading admin inquiries:', error);
        }
      }
    }
    fetchAdminData();
  }, [profile]);

  useEffect(() => {
    if (!loading && location.hash) {
      const id = location.hash.substring(1);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          const y = element.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [loading, location.hash]);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let cutoff;
    if (period === 'Hoy') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 1); }
    else if (period === '7 días') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 7); }
    else if (period === '30 días') { cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 30); }
    else if (period === 'YTD') cutoff = new Date(now.getFullYear(), 0, 1);
    else cutoff = new Date(now);
    return transactions.filter(t => new Date(t.date) >= cutoff);
  }, [transactions, period]);

  const sortedTransactions = useMemo(() => {
    let sortable = filteredTransactions.filter(t => {
      if (filters.producer && !(t.producers?.farm_name || '').toLowerCase().includes(filters.producer.toLowerCase())) return false;
      if (filters.buyer && !(t.buyer_anonymized || '').toLowerCase().includes(filters.buyer.toLowerCase())) return false;
      if (filters.product && !(t.products?.name || '').toLowerCase().includes(filters.product.toLowerCase())) return false;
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
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortable;
  }, [filteredTransactions, sortConfig, filters]);

  const summary = useMemo(() => {
    const total = sortedTransactions.reduce((s, t) => s + Number(t.total_usd || t.totalUsd || 0), 0);
    const volume = sortedTransactions.reduce((s, t) => s + Number(t.volume_kg || t.volumeKg || 0), 0);
    return { total, count: sortedTransactions.length, volume };
  }, [sortedTransactions]);

  const topBuyers = useMemo(() => {
    const map = {};
    filteredTransactions.forEach(t => {
      const buyerName = t.buyer_anonymized || 'Comprador';
      map[buyerName] = (map[buyerName] || 0) + Number(t.total_usd || t.totalUsd || 0);
    });
    return Object.entries(map)
      .map(([name, totalUsd]) => ({ name, totalUsd }))
      .sort((a, b) => b.totalUsd - a.totalUsd)
      .slice(0, 10);
  }, [filteredTransactions]);

  const uniqueProducts = useMemo(() => {
    if (!catalogProducts) return [];
    return Array.from(new Set(catalogProducts.map(p => p.name))).filter(Boolean);
  }, [catalogProducts]);

  const uniqueOrigins = useMemo(() => {
    if (!catalogProducts) return [];
    return Array.from(new Set(catalogProducts.map(p => p.zone))).filter(Boolean);
  }, [catalogProducts]);

  const filteredCatalogProducts = useMemo(() => {
    if (!catalogProducts) return [];
    return catalogProducts.filter(p => {
      const matchesProduct = !catalogProductFilter || p.name.includes(catalogProductFilter);
      const matchesOrigin = !catalogOriginFilter || p.zone === catalogOriginFilter;
      return matchesProduct && matchesOrigin;
    });
  }, [catalogProducts, catalogProductFilter, catalogOriginFilter]);

  if (loading) {
    return (
      <div className="bg-cream animate-fade-in min-h-screen flex items-center justify-center">
        <Activity className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <SectionHeader
          eyebrow="Mercado en vivo"
          title="Cotizaciones y transacciones"
          subtitle="Precios FOB, indicadores por producto, volumen y compradores internacionales en tiempo real."
        />

          {/* Filters bar */}
        <div className="mt-8 card p-4 flex flex-wrap items-center gap-3">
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
          <div className="flex items-center gap-3 text-sm">
            <Globe2 className="h-4 w-4 text-ink-soft" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input py-1.5 text-sm">
              {CURRENCIES.map(c => <option key={c.id}>{c.id}</option>)}
            </select>
          </div>

          {/* Botón Exportar cotizaciones con dropdown */}
          <div className="relative ml-auto" ref={exportBtnRef}>
            <button
              onClick={() => setExportMenuOpen(v => !v)}
              className="btn-outline btn-sm"
            >
              <Download className="h-3.5 w-3.5" /> Exportar
            </button>
            {exportMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-line rounded-lg shadow-pop z-50 overflow-hidden">
                <p className="px-3 pt-2.5 pb-1 text-2xs uppercase tracking-wider text-ink-soft font-semibold">Cotizaciones</p>
                <button
                  onClick={() => handleExportCotizaciones('csv')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-primary-50 transition-colors"
                >
                  <FileText className="h-4 w-4 text-primary" /> Exportar CSV
                </button>
                <button
                  onClick={() => handleExportCotizaciones('excel')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-primary-50 transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4 text-success" /> Exportar Excel
                </button>
                <div className="border-t border-line my-1" />
                <p className="px-3 pt-2.5 pb-1 text-2xs uppercase tracking-wider text-ink-soft font-semibold">Transacciones</p>
                <button
                  onClick={() => handleExportTransacciones('csv')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-primary-50 transition-colors"
                >
                  <FileText className="h-4 w-4 text-primary" /> Exportar CSV
                </button>
                <button
                  onClick={() => handleExportTransacciones('excel')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-primary-50 transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4 text-success" /> Exportar Excel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Resumen del día */}
        <div id="indicadores" className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-2xl text-ink">Resumenes Consolidados - Ancash</h2>
            <span className="text-sm text-ink-soft flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-success animate-pulse-dot" />
              Sesión activa · {formatDate(dailySummary?.reference_date || new Date().toISOString().split('T')[0])}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Volumen transado</div>
              <div className="font-display font-bold text-xl text-ink mt-1 truncate" title={`${new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(summary.volume / 1000)} t`}>
                {new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(summary.volume / 1000)} t
              </div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Monto total</div>
              <div className="font-display font-bold text-xl text-ink mt-1 truncate" title={formatPrice(summary.total, currency)}>
                {formatPrice(summary.total, currency)}
              </div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Operaciones</div>
              <div className="font-display font-bold text-xl text-ink mt-1 truncate">
                {summary.count}
              </div>
              <div className="text-xs text-ink-soft mt-2">
                {dailySummary?.active_products_count ?? indicators.length} productos activos
              </div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Cobertura Áncash</div>
              <div className="font-display font-bold text-xl text-ink mt-1 truncate">
                {dailySummary?.active_valleys_count ?? 5} valles
              </div>
              <div className="text-xs text-ink-soft mt-2">
                {dailySummary?.active_valley_names?.length
                  ? dailySummary.active_valley_names.join(' · ')
                  : 'Santa · Casma · Huarmey · Huaylas · Conchucos'}
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de cotizaciones con filtros */}
        <div id="cotizaciones" className="mt-12">
          <div
            onClick={() => setCatalogOpen(!catalogOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="font-display font-bold text-2xl text-ink">Cotizaciones por producto</h2>
              <div className="flex items-center gap-3 shrink-0">
                <Link to="/catalog" onClick={(e) => e.stopPropagation()} className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  Ir al catálogo <ChevronRight className="h-4 w-4" />
                </Link>
                <div className={`flex items-center gap-2 transition-colors ${catalogOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                  <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{catalogOpen ? 'Ocultar' : 'Ver cotizaciones'}</span>
                  <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${catalogOpen ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </div>
          </div>

        {catalogOpen && (<>
        {/* Filtros para cotizaciones */}
        <div className="card p-4 mb-6">
          <h3 className="font-display font-medium text-lg text-ink mb-4">Filtrar cotizaciones</h3>
          <div className="flex gap-3 items-center">
            <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
              <Building2 className="h-4 w-4 text-ink-soft shrink-0" />
              <span className="text-ink-muted whitespace-nowrap">Origen:</span>
              <select
                value={catalogOriginFilter}
                onChange={(e) => setCatalogOriginFilter(e.target.value)}
                className="input py-1.5 text-sm min-w-0 w-full"
              >
                <option value="">Todos los orígenes</option>
                {uniqueOrigins.map(o => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
              <Tag className="h-4 w-4 text-ink-soft shrink-0" />
              <span className="text-ink-muted whitespace-nowrap">Producto:</span>
              <input
                type="text"
                placeholder="Buscar producto..."
                value={catalogProductFilter}
                onChange={(e) => setCatalogProductFilter(e.target.value)}
                className="input py-1.5 text-sm min-w-0 w-full"
              />
            </div>
            {(catalogProductFilter || catalogOriginFilter) && (
              <button
                onClick={() => {
                  setCatalogProductFilter('');
                  setCatalogOriginFilter('');
                }}
                className="text-ink-muted hover:text-ink text-sm whitespace-nowrap shrink-0"
              >
                Limpiar filtros ✕
              </button>
            )}
          </div>
        </div>

          <div className="card-flat overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-stone-50/40 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Precios FOB en {currency}/kg</span>
              <span className="badge-primary">{filteredCatalogProducts.length} productos</span>
            </div>
            {filteredCatalogProducts.length > 0 ? (
              <MarketTable currency={currency} data={filteredCatalogProducts.map(p => ({
                ...p,
                origin: p.zone,
                weeklyChange: Number(p.calculated_weekly_change) || 0,
                daysSinceLastTx: p.days_since_last_tx,
                monthlyVolume: Number(p.calculated_monthly_volume) || 0,
                pricePerKg: {
                  fob: Number(p.price_usd_kg) || 0,
                  cif: Number(p.price_cif_kg) || 0,
                  range: p.price_range || '—'
                }
              }))} />
            ) : (
              <div className="p-8 text-center text-ink-muted">
                <Activity className="h-6 w-6 mx-auto mb-2 text-ink-soft" />
                <p>No hay cotizaciones disponibles en este momento.</p>
              </div>
            )}
          </div>
        </>)}
        </div>

        {/* Indicadores cards */}
        <div className="mt-12">
          <div
            onClick={() => setIndicatorsOpen(!indicatorsOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="font-display font-bold text-2xl text-ink">Indicadores por producto</h2>
              <div className={`flex items-center gap-2 pt-1 shrink-0 transition-colors ${indicatorsOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{indicatorsOpen ? 'Ocultar' : 'Ver indicadores'}</span>
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${indicatorsOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>

          {indicatorsOpen && (<>
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar producto..."
                value={indicatorProductFilter}
                onChange={(e) => setIndicatorProductFilter(e.target.value)}
                className="input py-2 text-sm w-full md:w-[640px] pr-10"
              />
              {indicatorProductFilter && (
                <button
                  onClick={() => setIndicatorProductFilter('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {indicators
              .filter(ind => !indicatorProductFilter || ind.label.toLowerCase().includes(indicatorProductFilter.toLowerCase()))
              .map(ind => (
                <IndicatorCard key={ind.label} {...ind} />
              ))}
          </div>
          </>)}
        </div>

        {/* Histórico de transacciones */}
        <div id="historico" className="mt-12">
          <div
            onClick={() => setHistoryOpen(!historyOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-ink">Histórico de transacciones 2026</h2>
                <p className="text-sm text-ink-muted mt-1">Operaciones reales con respaldo SUNAT, MIDAGRI Agromercado y aliados comerciales.</p>
              </div>
              <div className={`flex items-center gap-2 pt-1 shrink-0 transition-colors ${historyOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{historyOpen ? 'Ocultar' : 'Ver transacciones'}</span>
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${historyOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>

          {historyOpen && (<>
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => handleExportTransacciones('csv')}
              className="btn-outline btn-sm"
            >
              <FileText className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              onClick={() => handleExportTransacciones('excel')}
              className="btn-outline btn-sm text-success border-success/30 hover:bg-success/5"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
            </button>
          </div>
          <div className="card p-4 mb-6">
            <h3 className="font-display font-medium text-lg text-ink mb-4">Filtrar transacciones históricas</h3>
            <div className="flex gap-3 items-center">
              <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
                <Tag className="h-4 w-4 text-ink-soft shrink-0" />
                <span className="text-ink-muted whitespace-nowrap">Producto:</span>
                <input
                  type="text"
                  placeholder="Producto..."
                  value={filters.product}
                  onChange={(e) => setFilters(prev => ({ ...prev, product: e.target.value }))}
                  className="input py-1.5 text-sm min-w-0 w-full"
                />
              </div>
              <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
                <Building2 className="h-4 w-4 text-ink-soft shrink-0" />
                <span className="text-ink-muted whitespace-nowrap">Productor:</span>
                <input
                  type="text"
                  placeholder="Productor..."
                  value={filters.producer}
                  onChange={(e) => setFilters(prev => ({ ...prev, producer: e.target.value }))}
                  className="input py-1.5 text-sm min-w-0 w-full"
                />
              </div>
              <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
                <Users className="h-4 w-4 text-ink-soft shrink-0" />
                <span className="text-ink-muted whitespace-nowrap">Comprador:</span>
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
              {(filters.product || filters.producer || filters.buyer || filters.dateFrom || filters.dateTo) && (
                <button
                  onClick={() => setFilters({ producer: '', buyer: '', product: '', dateFrom: '', dateTo: '' })}
                  className="text-ink-muted hover:text-ink text-sm whitespace-nowrap shrink-0"
                >
                  Limpiar filtros ✕
                </button>
              )}
            </div>
          </div>
          <div className="card-flat overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table min-w-[900px]">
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
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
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
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'producers.farm_name', 
                          direction: prev.key === 'producers.farm_name' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-left"
                      >
                        Productor / Asociación
                        {sortConfig.key === 'producers.farm_name' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'buyer_anonymized', 
                          direction: prev.key === 'buyer_anonymized' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-left"
                      >
                        Comprador
                        {sortConfig.key === 'buyer_anonymized' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'products.name', 
                          direction: prev.key === 'products.name' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-left"
                      >
                        Producto
                        {sortConfig.key === 'products.name' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'volume_kg', 
                          direction: prev.key === 'volume_kg' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-right"
                      >
                        Volumen
                        {sortConfig.key === 'volume_kg' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'price_usd_kg', 
                          direction: prev.key === 'price_usd_kg' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-right"
                      >
                        Precio ({currency}/kg)
                        {sortConfig.key === 'price_usd_kg' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'total_usd', 
                          direction: prev.key === 'total_usd' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-right"
                      >
                        Monto ({currency})
                        {sortConfig.key === 'total_usd' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTransactions.map((t) => (
                    <tr key={t.id}>
                      <td className="font-mono text-xs text-ink-soft">{t.code}</td>
                      <td className="font-mono text-xs">{formatDate(t.date)}</td>
                      <td className="text-ink">
                        <Link to={`/producers/${t.producer_id}`} className="hover:text-primary">
                          {t.producers?.farm_name}
                        </Link>
                      </td>
                      <td className="text-ink">{t.buyer_anonymized}</td>
                      <td className="text-ink-muted">{t.products?.name}</td>
                      <td className="font-mono text-right">{formatNumber(t.volume_kg)} kg</td>
                      <td className="font-mono text-right">{formatPrice(t.price_usd_kg, currency)}<span className="text-ink-soft text-xs">/kg</span></td>
                      <td className="font-mono text-right font-semibold">{formatPrice(t.total_usd, currency)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-stone-50 font-semibold">
                    <td colSpan={5} className="text-ink">Total</td>
                    <td className="font-mono">{formatNumber(summary.volume)} kg <span className="text-ink-soft text-xs">({formatNumber(summary.volume / 1000)} t)</span></td>
                    <td></td>
                    <td className="font-mono text-right text-ink">{formatPrice(summary.total, currency)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
          <p className="text-xs text-ink-soft mt-3 flex items-center gap-1.5">
            <Building2 className="h-3 w-3" />
            Fuentes: SUNAT, MIDAGRI Agromercado, ComexPerú, Terminales Portuarios Euroandinos (TPE) · Puerto Paita.
          </p>
          </>)}
        </div>

        {/* Top exportados */}
        <div id="top-exportados" className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-display font-bold text-xl text-ink mb-4">Top productos YTD</h3>
            <div className="space-y-4">
              {topExports.length > 0 ? topExports.map((t, i) => (
                <div key={t.product}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-ink"><span className="text-ink-soft font-mono mr-2">#{i + 1}</span>{t.product}</span>
                    <span className="text-ink-muted text-xs">{formatNumber(t.volume)} t · {t.share}%</span>
                  </div>
                  <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-primary-light" style={{ width: `${t.share * 3}%` }} />
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 text-ink-muted text-sm">
                  <Activity className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p>Cargando datos YTD...</p>
                </div>
              )}
            </div>
          </div>
          <div className="card p-6">
            <h3 className="font-display font-bold text-xl text-ink mb-4">Top compradores 2026 ({currency})</h3>
            <div className="space-y-3">
              {topBuyers.map((b, i) => (
                <div key={b.name} className="flex items-center gap-3 pb-3 border-b border-line/70 last:border-0">
                  <div className="w-9 h-9 rounded-md bg-stone-100 flex items-center justify-center font-mono font-bold text-ink-soft text-sm">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-ink truncate">{b.name}</div>
                    <div className="text-xs text-ink-soft">Acumulado real · 2026</div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-ink">{formatPrice(b.totalUsd, currency)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Q1 2026 sector data */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-ink">Sector agroexportador · Q1 2026</h2>
              <p className="text-sm text-ink-muted mt-1">Cifras consolidadas a febrero 2026 · ADEX / ComexPerú / SUNAT</p>
            </div>
            <span className="badge-primary inline-flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3" /> +{sectorData?.growth || SECTOR_2026.q1.growth}% YoY
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Total FOB</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">USD {sectorData?.totalUsdBn || SECTOR_2026.q1.totalUsdBn} B</div>
              <div className="text-xs text-success font-semibold mt-1">+{sectorData?.growth || SECTOR_2026.q1.growth}% vs Q1 2025</div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Empresas activas</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">{formatNumber(sectorData?.companies || SECTOR_2026.q1.companies)}</div>
              <div className="text-xs text-ink-soft mt-1">Perú exportador</div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Producto top</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">{sectorData?.topProduct || SECTOR_2026.q1.topProduct}</div>
              <div className="text-xs text-success font-semibold mt-1">+{sectorData?.topProductGrowth || SECTOR_2026.q1.topProductGrowth}% · USD {sectorData?.topProductUsd || SECTOR_2026.q1.topProductUsd} M</div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Top destino</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">EE.UU.</div>
              <div className="text-xs text-ink-soft mt-1">USD 1,061 M (38.3%)</div>
            </div>
          </div>

          {/* Tabla top empresas */}
          <div className="card-flat overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-stone-50/40 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Top 7 empresas agroexportadoras · Q1 2026</span>
              <span className="text-xs text-ink-soft">Millones USD FOB · enero-febrero</span>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table min-w-[700px]">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Empresa</th>
                    <th>Productos principales</th>
                    <th>Volumen FOB</th>
                    <th>Variación YoY</th>
                  </tr>
                </thead>
                <tbody>
                  {(sectorData?.topCompanies || SECTOR_2026.topCompanies).map(c => (
                    <tr key={c.rank}>
                      <td className="font-mono text-ink-soft">{c.rank}</td>
                      <td className="font-medium text-ink">{c.name}</td>
                      <td className="text-ink-muted">{c.products}</td>
                      <td className="font-mono font-semibold">USD {c.volume} M</td>
                      <td className={`font-mono font-semibold ${c.growth >= 0 ? 'text-success' : 'text-secondary'}`}>
                        {c.growth >= 0 ? <ArrowUp className="h-3 w-3 inline" /> : <ArrowDown className="h-3 w-3 inline" />}
                        {' '}{Math.abs(c.growth)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Alianzas Ancash */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-ink">Alianzas comerciales en Áncash</h2>
              <p className="text-sm text-ink-muted mt-1">Cooperación público-privada y cooperación internacional · 2026</p>
            </div>
            <span className="badge-secondary inline-flex items-center gap-1.5">
              <Users className="h-3 w-3" /> 4 articulaciones
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(sectorData?.ancashPartnerships || SECTOR_2026.ancashPartnerships).map((p, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-primary font-semibold">{p.name}</div>
                    <h3 className="font-display font-bold text-lg text-ink mt-1">{p.project}</h3>
                    <p className="text-sm text-ink-muted mt-2">{p.scope}</p>
                  </div>
                  <span className="badge-neutral">{p.year}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Marco regulatorio */}
        <div className="mt-12 card p-6 bg-gradient-to-br from-primary-700 to-primary text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="text-2xs uppercase tracking-wider text-primary-100">ProHass · Campaña 2026</div>
              <div className="font-display font-bold text-2xl mt-1">773 mil t</div>
              <p className="text-xs text-primary-100 mt-1">Proyección palta Hass · +7% vs 2025</p>
            </div>
            <div>
              <div className="text-2xs uppercase tracking-wider text-primary-100">SENASA · Anexos 2026</div>
              <div className="font-display font-bold text-2xl mt-1">6 vigentes</div>
              <p className="text-xs text-primary-100 mt-1">MIP, registro fitosanitario e inspección en empaque</p>
            </div>
            <div>
              <div className="text-2xs uppercase tracking-wider text-primary-100">PROMPERÚ</div>
              <div className="font-display font-bold text-2xl mt-1">14 abril 2026</div>
              <p className="text-xs text-primary-100 mt-1">0804400000 · Aguacates frescos o secos</p>
            </div>
          </div>
        </div>

        {/* Panel de Solicitudes (Solo Admin) */}
        {profile?.role === 'admin' && (
          <div className="mt-16 border-t border-line/70 pt-12">
            <div
              onClick={() => setAdminOpen(!adminOpen)}
              className="cursor-pointer select-none group"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-display font-bold text-2xl text-amber-600 flex items-center gap-2">
                    <Activity className="h-6 w-6" />
                    Panel de Solicitudes · Solo Administrador
                  </h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Vista privada con datos reales de empresas compradoras.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="badge-secondary bg-amber-100 text-amber-700 border-amber-200">Acceso Restringido</span>
                  <div className={`flex items-center gap-2 transition-colors ${adminOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                    <span className="text-sm font-medium whitespace-nowrap">{adminOpen ? 'Ocultar' : 'Ver solicitudes'}</span>
                    <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${adminOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </div>
            </div>

            {adminOpen && (
            <div className="card-flat overflow-hidden border-amber-200/50 shadow-sm">
              <div className="overflow-x-auto">
                <table className="data-table min-w-[900px]">
                  <thead className="bg-amber-50/50">
                    <tr>
                      <th>Fecha</th>
                      <th>Empresa Compradora</th>
                      <th>País</th>
                      <th>Producto</th>
                      <th>Volumen</th>
                      <th>Estado</th>
                      <th className="text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminInquiries.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-6 text-ink-soft">No hay solicitudes registradas.</td>
                      </tr>
                    ) : (
                      adminInquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td className="font-mono text-xs">{formatDate(inq.created_at)}</td>
                          <td className="font-medium text-ink">{inq.contact_company || 'N/A'}</td>
                          <td className="text-ink-muted">{inq.contact_country || 'N/A'}</td>
                          <td className="text-ink-muted">{inq.products?.name || 'N/A'}</td>
                          <td className="font-mono">{formatNumber(inq.quantity_kg)} kg</td>
                          <td>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              inq.status === 'closed' ? 'bg-green-100 text-green-700' :
                              inq.status === 'quoted' ? 'bg-blue-100 text-blue-700' :
                              inq.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {inq.status}
                            </span>
                          </td>
                          <td className="text-right">
                            <button className="text-primary hover:text-primary-dark text-sm font-medium">Ver Detalle</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
