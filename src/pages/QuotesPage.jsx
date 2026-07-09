import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUp, ArrowDown, Activity, Calendar, ChevronDown, ChevronRight,
  Download, FileSpreadsheet, Globe2, Building2, Users, TrendingUp, FileText, Tag,
  Search, X
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import SectionHeader from '../components/SectionHeader';
import IndicatorCard from '../components/IndicatorCard';
import MarketTable from '../components/MarketTable';
import { formatPrice, formatNumber, formatDate } from '../utils/format';
import { exportToCSV, exportToExcel } from '../utils/export';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { SECTOR_2026 } from '../data/mockData';
import { getSectorKPI, getTopProductsYTD, getDailySummary, getAllInquiries, updateInquiryStatus } from '../backend';
const PERIODS = ['Todo', 'YTD', '30 días', '7 días', 'Hoy'];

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

// Columnas para exportar resumen mensual SUNAT
const COLS_TRANSACCIONES = [
  { key: 'display_code',      label: 'Código' },
  { key: 'month_date',        label: 'Mes' },
  { key: 'product_name',      label: 'Producto' },
  { key: 'destination',       label: 'País destino' },
  { key: 'volume_kg',         label: 'Volumen (kg)' },
  { key: 'price_usd_kg',      label: 'Precio prom. USD/kg' },
  { key: 'total_usd',         label: 'Valor FOB total (USD)' },
  { key: 'source',            label: 'Fuente' },
];

export default function QuotesPage() {
  const { profile } = useAuth();
  const location = useLocation();
  const [period, setPeriod] = useState('Todo');
  const [currency, setCurrency] = useState('USD');
  const [transactions, setTransactions] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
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
  const [filters, setFilters] = useState({ product: '', destination: '', dateFrom: '', dateTo: '' });
  const [catalogOriginFilter, setCatalogOriginFilter] = useState('');
  const [catalogProductFilter, setCatalogProductFilter] = useState('');
  const [indicatorProductFilter, setIndicatorProductFilter] = useState('');
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCountryFilter, setAdminCountryFilter] = useState('');
  const [adminProductFilter, setAdminProductFilter] = useState('');
  const [adminVolumeMin, setAdminVolumeMin] = useState('');
  const [adminVolumeMax, setAdminVolumeMax] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('');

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

  // Exportar resumen mensual SUNAT (período actual con filtros)
  const handleExportTransacciones = (format) => {
    const rows = sortedDisplayTransactions.map(t => ({
      display_code: t.display_code,
      month_date: t.month_date,
      product_name: t.product_name,
      destination: t.destination,
      volume_kg: t.volume_kg,
      price_usd_kg: t.price_usd_kg,
      total_usd: t.total_usd,
      source: t.source || 'SUNAT / MIDAGRI',
    }));
    const filename = `resumen-mensual-ancash-${period.replace(' ', '')}-${new Date().toISOString().slice(0,10)}`;
    if (format === 'csv') exportToCSV(rows, COLS_TRANSACCIONES, filename);
    else exportToExcel(rows, COLS_TRANSACCIONES, filename, `Resumen mensual ${period}`);
  };

  useEffect(() => {
    let ignore = false;

    async function fetchData() {
      setLoading(true);

      const fetchSummary = async () => {
        try {
          return await supabase
            .from('mv_monthly_export_summary')
            .select('display_code, month_date, product_name, destination, volume_kg, price_usd_kg, total_usd, source, year, month')
            .order('month_date', { ascending: false });
        } catch (err) {
          console.warn('Monthly summary query failed, usando mock:', err);
          return { data: null, error: null };
        }
      };

      const fetchCatalog = async () => {
        try {
          return await supabase
            .from('v_market_indicators')
            .select('id, slug, name, variety, category, price_usd_kg, price_cif_kg, price_range, calculated_weekly_change, days_since_last_tx, calculated_monthly_volume, is_active, producer_id, zone')
            .eq('is_active', true)
            .order('name', { ascending: true });
        } catch (err) {
          console.warn('Catalog query failed, usando mock:', err);
          return { data: null, error: null };
        }
      };

      const fetchSectorKPI = async () => {
        try { return await getSectorKPI('Q2', new Date().getFullYear()); }
        catch (err) {
          console.warn('Sector KPI failed, usando mock:', err);
          return { data: null, error: null };
        }
      };

      const fetchTopProducts = async () => {
        try { return await getTopProductsYTD(new Date().getFullYear(), 3); }
        catch (err) {
          console.warn('Top products YTD query failed:', err);
          return { data: null, error: null };
        }
      };

      const fetchDailySummary = async () => {
        try { return await getDailySummary(); }
        catch (err) {
          console.warn('Daily summary query failed:', err);
          return { data: null, error: null };
        }
      };

      const fetchRecentTransactions = async () => {
        try {
          const today = new Date().toISOString().split('T')[0];
          return await supabase
            .from('v_market_transactions')
            .select('*')
            .lte('date', today)
            .order('date', { ascending: false })
            .limit(10);
        } catch (err) {
          console.warn('Recent transactions query failed:', err);
          return { data: [], error: null };
        }
      };

      const [txResult, catResult, sectorResult, topResult, dsResult, recentTxResult] = await Promise.all([
        fetchSummary(), fetchCatalog(), fetchSectorKPI(), fetchTopProducts(), fetchDailySummary(), fetchRecentTransactions()
      ]);

      if (!ignore) {
        if (txResult.data) setTransactions(txResult.data);
        if (recentTxResult && recentTxResult.data) setRecentTransactions(recentTxResult.data);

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

        if (topResult.data) setTopExports(topResult.data);
        if (dsResult.data) setDailySummary(dsResult.data);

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
          setSectorData(SECTOR_2026);
        }

        setLoading(false);
      }
    }

    fetchData();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (profile?.role === 'admin') {
      getAllInquiries().then(({ data, error }) => {
        if (!error && data) setAdminInquiries(data);
        else console.error('Error loading admin inquiries:', error);
      });
    }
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

  const getTxYearMonth = (t) => {
    const y = Number(t.year) || 0;
    const m = Number(t.month) || 0;
    if (y > 0 && m > 0) return { year: y, month: m };
    if (t.month_date) {
      const raw = String(t.month_date).slice(0, 10);
      const parts = raw.split('-');
      if (parts.length >= 2) {
        return { year: parseInt(parts[0], 10) || 0, month: parseInt(parts[1], 10) || 0 };
      }
    }
    return null;
  };

  const matchesPeriod = (ym) => {
    const now = new Date();
    const cy = now.getFullYear();
    const cm = now.getMonth() + 1;
    const currentYM = cy * 100 + cm;
    const txYM = ym.year * 100 + ym.month;

    if (period === 'Todo') return true;
    if (period === 'YTD') return ym.year === cy;
    if (period === 'Hoy') return txYM === currentYM;
    if (period === '7 días') return txYM === currentYM;
    if (period === '30 días') {
      const prevMonth = cm === 1 ? 12 : cm - 1;
      const prevYear = cm === 1 ? cy - 1 : cy;
      return txYM === currentYM || txYM === (prevYear * 100 + prevMonth);
    }
    return true;
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const ym = getTxYearMonth(t);
      return ym && matchesPeriod(ym);
    });
  }, [transactions, period]);

  const displayTransactions = useMemo(() => {
    return transactions.filter(t => {
      const ym = getTxYearMonth(t);
      if (!ym) return false;

      if (filters.dateFrom || filters.dateTo) {
        if (filters.dateFrom) {
          const fParts = filters.dateFrom.split('-');
          const fromYM = parseInt(fParts[0], 10) * 100 + parseInt(fParts[1], 10);
          if (ym.year * 100 + ym.month < fromYM) return false;
        }
        if (filters.dateTo) {
          const tParts = filters.dateTo.split('-');
          const toYM = parseInt(tParts[0], 10) * 100 + parseInt(tParts[1], 10);
          if (ym.year * 100 + ym.month > toYM) return false;
        }
        return true;
      }

      return matchesPeriod(ym);
    });
  }, [transactions, period, filters.dateFrom, filters.dateTo]);

  const sortedDisplayTransactions = useMemo(() => {
    let result = displayTransactions.filter(t => {
      if (filters.product && !(t.product_name || '').toLowerCase().includes(filters.product.toLowerCase())) return false;
      if (filters.destination && !(t.destination || '').toLowerCase().includes(filters.destination.toLowerCase())) return false;
      return true;
    });

    result.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [displayTransactions, sortConfig, filters.product, filters.destination]);

  const summary = useMemo(() => {
    const total = sortedDisplayTransactions.reduce((s, t) => s + Number(t.total_usd || t.totalUsd || 0), 0);
    const volume = sortedDisplayTransactions.reduce((s, t) => s + Number(t.volume_kg || t.volumeKg || 0), 0);
    return { total, count: sortedDisplayTransactions.length, volume };
  }, [sortedDisplayTransactions]);

  const topBuyers = useMemo(() => {
    const map = {};
    filteredTransactions.forEach(t => {
      const buyerName = t.destination || 'País destino';
      map[buyerName] = (map[buyerName] || 0) + Number(t.total_usd || t.totalUsd || 0);
    });
    return Object.entries(map)
      .map(([name, totalUsd]) => ({ name, totalUsd }))
      .sort((a, b) => b.totalUsd - a.totalUsd)
      .slice(0, 10);
  }, [filteredTransactions]);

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

  const adminUniqueCountries = useMemo(() => {
    if (!adminInquiries.length) return [];
    return Array.from(new Set(adminInquiries.map(i => i.contact_country).filter(Boolean))).sort();
  }, [adminInquiries]);

  const adminUniqueProducts = useMemo(() => {
    if (!adminInquiries.length) return [];
    const names = adminInquiries.map(i => i.products?.name || i.product_name).filter(Boolean);
    return Array.from(new Set(names)).sort();
  }, [adminInquiries]);

  const filteredAdminInquiries = useMemo(() => {
    return adminInquiries.filter(inq => {
      if (adminSearch) {
        const company = (inq.contact_company || '').toLowerCase();
        if (!company.includes(adminSearch.toLowerCase())) return false;
      }
      if (adminCountryFilter && inq.contact_country !== adminCountryFilter) return false;
      if (adminProductFilter) {
        const product = (inq.products?.name || inq.product_name || '').toLowerCase();
        if (!product.includes(adminProductFilter.toLowerCase())) return false;
      }
      if (adminStatusFilter && inq.status !== adminStatusFilter) return false;
      if (adminVolumeMin && Number(inq.quantity_kg) < Number(adminVolumeMin)) return false;
      if (adminVolumeMax && Number(inq.quantity_kg) > Number(adminVolumeMax)) return false;
      return true;
    });
  }, [adminInquiries, adminSearch, adminCountryFilter, adminProductFilter, adminStatusFilter, adminVolumeMin, adminVolumeMax]);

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
          title="Cotizaciones y exportaciones Áncash"
          subtitle="Precios FOB, indicadores por producto, volumen y destinos internacionales con datos SUNAT."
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
                <p className="px-3 pt-2.5 pb-1 text-2xs uppercase tracking-wider text-ink-soft font-semibold">Resumen mensual</p>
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

        {/* Últimas Transacciones Realizadas */}
        <div className="mt-12">
          <h2 className="font-display font-bold text-2xl text-ink mb-6">Últimas transacciones realizadas</h2>
          {recentTransactions.length > 0 ? (
            <div className="bg-white border border-line rounded-xl overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface/50 border-b border-line text-sm text-ink-muted">
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Fecha</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Producto</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Exportador ➔ Comprador</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Origen ➔ Destino</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Volumen / Valor (FOB)</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Certificaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-sm">
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-surface/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {new Date(tx.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap">
                          {tx.product_name}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink">{tx.producer_name}</div>
                          <div className="text-xs text-ink-muted mt-0.5">➔ {tx.buyer}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-ink">{tx.port_of_departure || 'Callao'}</div>
                          <div className="text-xs text-ink-muted mt-0.5">➔ {tx.destination}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium">{Number(tx.volume_kg).toLocaleString()} kg</div>
                          <div className="text-xs text-primary mt-0.5">${Number(tx.total_usd).toLocaleString()}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {tx.certifications && tx.certifications.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {tx.certifications.map((cert, idx) => (
                                <span key={idx} className="bg-surface border border-line px-1.5 py-0.5 rounded text-ink-muted">
                                  {cert}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-ink-muted italic">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-surface rounded-xl p-8 text-center border border-line">
              <p className="text-ink-muted">No hay transacciones recientes disponibles en este momento.</p>
            </div>
          )}
        </div>

        {/* Histórico de transacciones */}
        <div id="historico" className="mt-12">
          <div
            onClick={() => setHistoryOpen(!historyOpen)}
            className="cursor-pointer select-none group"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-ink">Resumen mensual de exportaciones</h2>
                <p className="text-sm text-ink-muted mt-1">Resumen mensual de exportaciones agropecuarias de la Región Áncash con datos agregados SUNAT.</p>
              </div>
              <div className={`flex items-center gap-2 pt-1 shrink-0 transition-colors ${historyOpen ? 'text-primary' : 'text-ink-muted group-hover:text-ink'}`}>
                <span className="text-sm font-medium whitespace-nowrap bg-white border border-line shadow-soft rounded-md px-2.5 py-1">{historyOpen ? 'Ocultar' : 'Ver resumen mensual'}</span>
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
            <h3 className="font-display font-medium text-lg text-ink mb-4">Filtrar resumen mensual</h3>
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
                <Globe2 className="h-4 w-4 text-ink-soft shrink-0" />
                <span className="text-ink-muted whitespace-nowrap">Destino:</span>
                <input
                  type="text"
                  placeholder="País..."
                  value={filters.destination}
                  onChange={(e) => setFilters(prev => ({ ...prev, destination: e.target.value }))}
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
              {(filters.product || filters.destination || filters.dateFrom || filters.dateTo) && (
                <button
                  onClick={() => setFilters({ product: '', destination: '', dateFrom: '', dateTo: '' })}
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
                          key: 'display_code', 
                          direction: prev.key === 'display_code' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-left"
                      >
                        Código
                        {sortConfig.key === 'display_code' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th>
                      <button
                        onClick={() => setSortConfig(prev => ({ 
                          key: 'month_date', 
                          direction: prev.key === 'month_date' ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc'
                        }))}
                        className="flex items-center gap-1 w-full text-left"
                      >
                        Mes
                        {sortConfig.key === 'month_date' && (
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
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
                          sortConfig.direction === 'asc' ? 
                            <ArrowDown className="h-4 w-4" /> : 
                            <ArrowUp className="h-4 w-4" />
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
                        País destino
                        {sortConfig.key === 'destination' && (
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
                        Volumen (kg)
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
                        Precio prom. ({currency}/kg)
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
                        Valor FOB ({currency})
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
                  {sortedDisplayTransactions.map((t, idx) => (
                    <tr key={`${t.display_code}-${idx}`}>
                      <td className="font-mono text-xs text-ink-soft">{t.display_code}</td>
                      <td className="font-mono text-xs">{new Date(t.year, t.month - 1).toLocaleDateString('es-PE', { year: 'numeric', month: 'short' })}</td>
                      <td className="text-ink-muted">{t.product_name}</td>
                      <td className="text-ink">{t.destination}</td>
                      <td className="font-mono text-right">{formatNumber(t.volume_kg)} kg</td>
                      <td className="font-mono text-right">{formatPrice(t.price_usd_kg, currency)}<span className="text-ink-soft text-xs">/kg</span></td>
                      <td className="font-mono text-right font-semibold">{formatPrice(t.total_usd, currency)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-stone-50 font-semibold">
                    <td colSpan={4} className="text-ink">Total</td>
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
            Fuente: SUNAT – Declaraciones Únicas de Exportación (DUA) · Departamento de Áncash. Datos agregados mensuales por partida arancelaria y país destino.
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
            <h3 className="font-display font-bold text-xl text-ink mb-4">Top destinos ({currency})</h3>
            <div className="space-y-3">
              {topBuyers.map((b, i) => (
                <div key={b.name} className="flex items-center gap-3 pb-3 border-b border-line/70 last:border-0">
                  <div className="w-9 h-9 rounded-md bg-stone-100 flex items-center justify-center font-mono font-bold text-ink-soft text-sm">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-ink truncate">{b.name}</div>
                    <div className="text-xs text-ink-soft">Acumulado FOB</div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-ink">{formatPrice(b.totalUsd, currency)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Q2 2026 sector data */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-ink">Sector agroexportador · Q2 2026</h2>
              <p className="text-sm text-ink-muted mt-1">Cifras consolidadas a junio 2026 · ADEX / ComexPerú / SUNAT</p>
            </div>
            <span className="badge-primary inline-flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3" /> +{sectorData?.growth || SECTOR_2026.q2.growth}% YoY
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Total FOB</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">USD {sectorData?.totalUsdBn || SECTOR_2026.q2.totalUsdBn} B</div>
              <div className="text-xs text-success font-semibold mt-1">+{sectorData?.growth || SECTOR_2026.q2.growth}% vs Q2 2025</div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Empresas activas</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">{formatNumber(sectorData?.companies || SECTOR_2026.q2.companies)}</div>
              <div className="text-xs text-ink-soft mt-1">Perú exportador</div>
            </div>
            <div className="card p-5">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Producto top</div>
              <div className="font-display font-bold text-2xl text-ink mt-1">{sectorData?.topProduct || SECTOR_2026.q2.topProduct}</div>
              <div className="text-xs text-success font-semibold mt-1">+{sectorData?.topProductGrowth || SECTOR_2026.q2.topProductGrowth}% · USD {sectorData?.topProductUsd || SECTOR_2026.q2.topProductUsd} M</div>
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
              <span className="text-sm font-medium text-ink">Top 7 empresas agroexportadoras · Q2 2026</span>
              <span className="text-xs text-ink-soft">Millones USD FOB · abril-junio</span>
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
        <div id="alianzas" className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-ink">Alianzas comerciales en Áncash</h2>
              <p className="text-sm text-ink-muted mt-1">Cooperación público-privada y cooperación internacional · 2026</p>
            </div>
            <span className="badge-secondary inline-flex items-center gap-1.5">
              <Users className="h-3 w-3" /> {(sectorData?.ancashPartnerships || SECTOR_2026.ancashPartnerships).length} articulaciones
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(sectorData?.ancashPartnerships?.length ? sectorData.ancashPartnerships : SECTOR_2026.ancashPartnerships).map((p, i) => (
              <Link key={i} to={`/alianzas/${p.slug}`} className="card p-0 block hover:shadow-md transition-shadow cursor-pointer group overflow-hidden">
                {p.image_url && (
                  <div className="aspect-[3/1] overflow-hidden bg-stone-100">
                    <SafeImage
                      src={p.image_url}
                      alt={p.project}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-2xs uppercase tracking-wider text-primary font-semibold group-hover:text-primary-600 transition-colors">{p.name}</div>
                    <h3 className="font-display font-bold text-lg text-ink mt-1 group-hover:text-primary transition-colors line-clamp-2">{p.project}</h3>
                    <p className="text-sm text-ink-muted mt-2 line-clamp-2">{p.scope}</p>
                  </div>
                  <span className="badge-neutral shrink-0">{p.year}</span>
                </div>
              </Link>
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

            {adminOpen && (<>
            {adminInquiries.length > 0 && (
            <div className="card p-4 mb-4 border-amber-200/40">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[200px]">
                  <label className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-1 block">Empresa Compradora</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
                    <input
                      type="text"
                      placeholder="Buscar por empresa..."
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      className="input py-1.5 pl-8 pr-8 text-sm w-full"
                    />
                    {adminSearch && (
                      <button onClick={() => setAdminSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="min-w-[150px]">
                  <label className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-1 block">País</label>
                  <select value={adminCountryFilter} onChange={(e) => setAdminCountryFilter(e.target.value)} className="input py-1.5 text-sm w-full">
                    <option value="">Todos los países</option>
                    {adminUniqueCountries.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="min-w-[150px]">
                  <label className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-1 block">Producto</label>
                  <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={adminProductFilter}
                    onChange={(e) => setAdminProductFilter(e.target.value)}
                    className="input py-1.5 text-sm w-full"
                  />
                </div>
                <div className="min-w-[180px]">
                  <label className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-1 block">Volumen (kg)</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      placeholder="Mín"
                      value={adminVolumeMin}
                      onChange={(e) => setAdminVolumeMin(e.target.value)}
                      className="input py-1.5 text-sm w-full"
                      min="0"
                    />
                    <span className="text-ink-soft text-xs">—</span>
                    <input
                      type="number"
                      placeholder="Máx"
                      value={adminVolumeMax}
                      onChange={(e) => setAdminVolumeMax(e.target.value)}
                      className="input py-1.5 text-sm w-full"
                      min="0"
                    />
                  </div>
                </div>
                <div className="min-w-[140px]">
                  <label className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-1 block">Estado</label>
                  <select value={adminStatusFilter} onChange={(e) => setAdminStatusFilter(e.target.value)} className="input py-1.5 text-sm w-full">
                    <option value="">Todos los estados</option>
                    <option value="pending">pending</option>
                    <option value="reviewed">reviewed</option>
                    <option value="quoted">quoted</option>
                    <option value="closed">closed</option>
                    <option value="rejected">rejected</option>
                  </select>
                </div>
                {(adminSearch || adminCountryFilter || adminProductFilter || adminVolumeMin || adminVolumeMax || adminStatusFilter) && (
                  <button
                    onClick={() => {
                      setAdminSearch('');
                      setAdminCountryFilter('');
                      setAdminProductFilter('');
                      setAdminVolumeMin('');
                      setAdminVolumeMax('');
                      setAdminStatusFilter('');
                    }}
                    className="text-ink-muted hover:text-ink text-sm whitespace-nowrap shrink-0 mb-0.5"
                  >
                    Limpiar filtros ✕
                  </button>
                )}
              </div>
            </div>
            )}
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
                    {filteredAdminInquiries.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-6 text-ink-soft">
                          {adminInquiries.length === 0
                            ? 'No hay solicitudes registradas.'
                            : 'Ninguna solicitud coincide con los filtros aplicados.'}
                        </td>
                      </tr>
                    ) : (
                      filteredAdminInquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td className="font-mono text-xs">{formatDate(inq.created_at)}</td>
                          <td className="font-medium text-ink">{inq.contact_company || 'N/A'}</td>
                          <td className="text-ink-muted">{inq.contact_country || 'N/A'}</td>
                          <td className="text-ink-muted">{inq.products?.name || inq.product_name || 'N/A'}</td>
                          <td className="font-mono">{formatNumber(inq.quantity_kg)} kg</td>
                          <td>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              inq.status === 'closed' ? 'bg-green-100 text-ink' :
                              inq.status === 'quoted' ? 'bg-blue-100 text-blue-700' :
                              inq.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {inq.status}
                            </span>
                          </td>
                          <td className="text-right space-x-2">
                            {inq.status === 'pending' && (
                              <button
                                onClick={async () => {
                                  await updateInquiryStatus(inq.id, { status: 'quoted' });
                                  setAdminInquiries(prev => prev.map(i =>
                                    i.id === inq.id ? { ...i, status: 'quoted' } : i
                                  ));
                                }}
                                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                              >
                                Cotizar
                              </button>
                            )}
                            {inq.status === 'quoted' && (
                              <button
                                onClick={async () => {
                                  await updateInquiryStatus(inq.id, { status: 'closed' });
                                  setAdminInquiries(prev => prev.map(i =>
                                    i.id === inq.id ? { ...i, status: 'closed' } : i
                                  ));
                                }}
                                className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                              >
                                Cerrar
                              </button>
                            )}
                            {(inq.status === 'pending' || inq.status === 'quoted') && (
                              <button
                                onClick={async () => {
                                  await updateInquiryStatus(inq.id, { status: 'rejected' });
                                  setAdminInquiries(prev => prev.map(i =>
                                    i.id === inq.id ? { ...i, status: 'rejected' } : i
                                  ));
                                }}
                                className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                              >
                                Rechazar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            </>)}
          </div>
        )}

      </div>
    </div>
  );
}
