import { useState, useEffect, useMemo } from 'react';
import { Package, Users, MessageSquare, UserCircle, Users2, Calendar, Newspaper, ArrowRight, Award, FileText, TrendingUp, ArrowUp, ArrowDown, Minus, ExternalLink, BookOpen, Search, ChevronDown, ChevronUp, RotateCcw, Handshake, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatsCard from '../components/Dashboard/StatsCard';
import { dashboardService } from '../services';
import { proxyUrl } from '../lib/utils';
import SkeletonCard, { SkeletonTable } from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';

const statusColors = {
  pending: 'bg-warning/10 text-warning',
  reviewed: 'bg-primary/10 text-primary',
  quoted: 'bg-success/10 text-success',
  closed: 'bg-gray-100 text-ink-muted',
  rejected: 'bg-danger/10 text-danger',
};

const statusLabels = {
  pending: 'Pendiente',
  reviewed: 'Revisada',
  quoted: 'Cotizada',
  closed: 'Cerrada',
  rejected: 'Rechazada',
};

const SORT_KEYS = { name: 'name', origin: 'origin', fob: 'fob', range: 'range', change: 'change', volume: 'volume' };

function getSortValue(item, key) {
  switch (key) {
    case 'name': return item.name || '';
    case 'origin': return item.producers?.zone || '';
    case 'fob': return Number(item.price_usd_kg) || 0;
    case 'range': { const m = (item.price_range || '').match(/[\d.]+/); return m ? parseFloat(m[0]) : 0; }
    case 'change': return Number(item.weekly_change) || 0;
    case 'volume': return Number(item.monthly_volume) || 0;
    default: return '';
  }
}

function SortIcon({ active, dir }) {
  if (!active) return null;
  return dir === 'asc' ? <ChevronUp className="h-3 w-3 inline ml-0.5" /> : <ChevronDown className="h-3 w-3 inline ml-0.5" />;
}

export default function DashboardPage() {
  const [stats, setStats] = useState({ products: 0, producers: 0, inquiries: 0, profiles: 0, team: 0, events: 0, news: 0, certifications: 0, documents: 0, partnerships: 0 });
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [weeklyQuotes, setWeeklyQuotes] = useState([]);
  const [recentNews, setRecentNews] = useState([]);
  const [recentPartnerships, setRecentPartnerships] = useState([]);
  const [loading, setLoading] = useState(true);
  // Search / Filter / Sort state for weekly quotes
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteOrigin, setQuoteOrigin] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [s, recent, quotes, news, partnerships] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentInquiries(),
          dashboardService.getWeeklyQuotes(),
          dashboardService.getRecentNews(),
          dashboardService.getRecentPartnerships(),
        ]);
        if (cancelled) return;
        setStats(s);
        setRecentInquiries(recent);
        setWeeklyQuotes(quotes);
        setRecentNews(news);
        setRecentPartnerships(partnerships);
      } catch (err) {
        console.error('[DashboardPage] load error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Derived values for quotes table
  const quoteOrigins = useMemo(() => {
    const unique = [...new Set(weeklyQuotes.map(p => p.producers?.zone).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [weeklyQuotes]);

  const filteredQuotes = useMemo(() => {
    let result = weeklyQuotes;
    if (quoteSearch.trim()) {
      const term = quoteSearch.trim().toLowerCase();
      result = result.filter(p => p.name?.toLowerCase().includes(term) || p.variety?.toLowerCase().includes(term));
    }
    if (quoteOrigin) result = result.filter(p => p.producers?.zone === quoteOrigin);
    if (sortKey) {
      result = [...result].sort((a, b) => {
        const va = getSortValue(a, sortKey), vb = getSortValue(b, sortKey);
        if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortDir === 'asc' ? va - vb : vb - va;
      });
    }
    return result;
  }, [weeklyQuotes, quoteSearch, quoteOrigin, sortKey, sortDir]);

  const handleQuoteSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const handleQuoteReset = () => { setQuoteSearch(''); setQuoteOrigin(''); setSortKey(null); setSortDir('asc'); };
  const hasQuoteFilters = quoteSearch.trim() || quoteOrigin;

  const thCls = (key) => `select-none cursor-pointer px-3 py-2 text-left text-2xs font-medium text-ink-muted uppercase tracking-wide hover:text-ink transition-colors${sortKey === key ? ' text-primary' : ''}`;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-48 rounded bg-bg-subtle animate-pulse" />
            <div className="h-3 w-72 rounded bg-bg-subtle animate-pulse" />
          </div>
          <div className="h-10 w-40 rounded-xl bg-bg-subtle animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonTable rows={5} cols={6} />
      </div>
    );
  }

  const pendingInquiries = recentInquiries.filter(i => i.status === 'pending' || i.status === 'reviewed').length;

  return (
    <div className="space-y-6">
      {/* Welcome + Acciones rápidas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-primary" />
            </div>
            Panel de Control
          </h1>
          <p className="text-ink-muted text-sm mt-1">Resumen general del sistema AgroAncash Exportaciones</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/products"
            className="admin-btn-primary px-4 py-2.5 text-sm"
          >
            <Package className="w-4 h-4" /> Nuevo producto
          </Link>
          <Link
            to="/news"
            className="admin-btn-outline px-4 py-2.5 text-sm"
          >
            <Newspaper className="w-4 h-4" /> Noticia
          </Link>
        </div>
      </div>

      {/* KPIs críticos (prioridad alta) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
        <StatsCard
          title="Productos activos"
          value={stats.products}
          icon={Package}
          color="purple"
          to="/products"
        />
        <StatsCard
          title="Productores"
          value={stats.producers}
          icon={Users}
          color="pink"
          to="/producers"
        />
        <StatsCard
          title="Consultas pendientes"
          value={pendingInquiries}
          icon={MessageSquare}
          color="green"
          to="/inquiries"
          alert={pendingInquiries > 0}
        />
        <StatsCard
          title="Certificaciones"
          value={stats.certifications}
          icon={Award}
          color="orange"
          to="/certifications"
        />
      </div>

      {/* Conteos secundarios (compactos) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 stagger">
        <StatsCard title="Perfiles" value={stats.profiles} icon={UserCircle} color="blue" to="/profiles" />
        <StatsCard title="Equipo" value={stats.team} icon={Users2} color="teal" to="/team" />
        <StatsCard title="Eventos" value={stats.events} icon={Calendar} color="indigo" to="/events" />
        <StatsCard title="Noticias" value={stats.news} icon={Newspaper} color="red" to="/news" />
        <StatsCard title="Alianzas" value={stats.partnerships} icon={Handshake} color="blue" to="/partnerships" />
        <StatsCard title="Documentos" value={stats.documents} icon={FileText} color="orange" to="/documents" />
      </div>

      {/* Cotizaciones de la Semana */}
      <div className="admin-card-hover stagger">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-display font-bold text-ink flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Cotizaciones de la Semana
            <span className="ml-2 text-2xs font-normal bg-primary/10 text-primary px-2 py-0.5 rounded-full">{filteredQuotes.length} productos</span>
          </h3>
          <span className="text-2xs text-ink-muted font-mono hidden sm:block">MIDAGRI · PROMPERÚ · Agrodataperu</span>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft pointer-events-none" />
            <input
              type="text"
              value={quoteSearch}
              onChange={(e) => setQuoteSearch(e.target.value)}
              placeholder="Buscar por producto o variedad..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-white border border-border text-ink placeholder:text-ink-soft focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition"
            />
          </div>
          <div className="relative sm:w-44">
            <select
              value={quoteOrigin}
              onChange={(e) => setQuoteOrigin(e.target.value)}
              className="w-full appearance-none pl-3 pr-7 py-1.5 text-xs rounded-md bg-white border border-border text-ink focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition cursor-pointer"
            >
              <option value="">Todos los orígenes</option>
              {quoteOrigins.map(o => (
                <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft pointer-events-none" />
          </div>
          {hasQuoteFilters && (
            <button
              onClick={handleQuoteReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-ink-muted hover:text-danger border border-border rounded-md bg-white hover:bg-red-50 transition shrink-0"
            >
              <RotateCcw className="h-3 w-3" /> Restablecer
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/50 bg-bg-subtle/30">
                <th className={thCls('name')} onClick={() => handleQuoteSort('name')}>Producto <SortIcon active={sortKey === 'name'} dir={sortDir} /></th>
                <th className={thCls('origin')} onClick={() => handleQuoteSort('origin')}>Origen <SortIcon active={sortKey === 'origin'} dir={sortDir} /></th>
                <th className={thCls('fob') + ' text-right'} onClick={() => handleQuoteSort('fob')}>FOB <SortIcon active={sortKey === 'fob'} dir={sortDir} /></th>
                <th className={thCls('range') + ' text-right'} onClick={() => handleQuoteSort('range')}>Rango <SortIcon active={sortKey === 'range'} dir={sortDir} /></th>
                <th className={thCls('change') + ' text-right'} onClick={() => handleQuoteSort('change')}>Var. <SortIcon active={sortKey === 'change'} dir={sortDir} /></th>
                <th className={thCls('volume') + ' text-right'} onClick={() => handleQuoteSort('volume')}>Vol. (t) <SortIcon active={sortKey === 'volume'} dir={sortDir} /></th>
              </tr>
            </thead>
            <tbody>
               {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8">
                    {weeklyQuotes.length === 0 ? (
                      <EmptyState
                        icon={TrendingUp}
                        title="No hay cotizaciones disponibles"
                        description="Las cotizaciones semanales de MIDAGRI aparecerán aquí cuando estén disponibles."
                      />
                    ) : (
                      <p className="text-ink-muted text-sm">Sin resultados para los filtros aplicados.</p>
                    )}
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((p) => {
                  const trend = p.weekly_change > 0 ? 'up' : p.weekly_change < 0 ? 'down' : 'flat';
                  const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;
                  const trendClass =
                    trend === 'up' ? 'text-success bg-green-50' :
                    trend === 'down' ? 'text-danger bg-red-50' :
                    'text-ink-muted bg-stone-50';
                  return (
                    <tr key={p.id} className="border-b border-border/30 hover:bg-bg-subtle/40 transition-colors">
                      <td className="py-2 px-3">
                        <span className="font-medium text-ink">{p.name}</span>
                        {p.variety && <span className="block text-2xs text-ink-soft">{p.variety}</span>}
                      </td>
                      <td className="py-2 px-3 text-ink-muted capitalize">{p.producers?.zone?.replace(/_/g, ' ') || '—'}</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-ink">${Number(p.price_usd_kg).toFixed(2)}<span className="text-ink-soft font-normal">/kg</span></td>
                      <td className="py-2 px-3 text-right font-mono text-ink-muted text-2xs">{p.price_range || '—'}</td>
                      <td className="py-2 px-3 text-right">
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-2xs font-semibold ${trendClass}`}>
                          <TrendIcon className="h-3 w-3" />
                          {Math.abs(Number(p.weekly_change)).toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-ink-muted">
                        {Number(p.monthly_volume).toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Inquiries */}
      <div className="admin-card-hover stagger">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-display font-bold text-ink">Consultas Recientes</h3>
          <Link to="/inquiries" className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
            Ver todas <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="space-y-3">
          {recentInquiries.length === 0 ? (
            <p className="text-ink-muted text-sm text-center py-8">No hay consultas recientes</p>
          ) : (
            recentInquiries.map((inquiry) => (
              <div key={inquiry.id} className="flex items-center justify-between p-3 rounded-lg bg-bg-subtle/50 hover:bg-bg-subtle transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{inquiry.contact_name || 'Sin nombre'}</p>
                    <p className="text-xs text-ink-muted">
                      {inquiry.products?.name || 'Producto'} · {new Date(inquiry.created_at).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
                <span className={`admin-badge ${statusColors[inquiry.status] || 'admin-badge-neutral'} text-xs`}>
                  {statusLabels[inquiry.status] || inquiry.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Noticias del sector */}
      {recentNews.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-bold text-ink flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-primary" />
              Noticias del sector
            </h3>
            <Link to="/news" className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
               Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-3 gap-4">
            {/* Main news — left column, spans all 3 rows */}
            {recentNews[0] && (
              <Link
                to={recentNews[0].slug ? `/news/${recentNews[0].slug}` : '#'}
                className="relative rounded-xl overflow-hidden group block md:col-span-2 md:row-span-3"
              >
                <div className="h-full min-h-[280px] bg-gradient-to-br from-primary/20 to-primary/5">
                  <img
                    src={recentNews[0].image || recentNews[0].fallback}
                    alt={recentNews[0].title}
                    className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <span className="inline-block text-2xs font-semibold uppercase tracking-wider text-white/80 mb-2 bg-white/20 px-2 py-0.5 rounded">
                      {recentNews[0].category}
                    </span>
                    <h4 className="text-white font-bold text-lg leading-snug line-clamp-2">
                      {recentNews[0].title}
                    </h4>
                    <p className="text-white/70 text-xs mt-1.5 line-clamp-2">
                      {recentNews[0].summary}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-2xs text-white/50">
                      <span>{recentNews[0].author}</span>
                      <span>{new Date(recentNews[0].date).toLocaleDateString('es-ES')}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )}
            {/* Right column — 3 items, one per grid row */}
            {recentNews.slice(1, 4).map((item) => (
              <Link
                key={item.id}
                to={item.slug ? `/news/${item.slug}` : '#'}
                className="flex gap-3 p-3 rounded-xl bg-white border border-line hover:border-primary/30 hover:shadow-sm transition-all group md:row-span-1"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-bg-subtle">
                  <img
                    src={item.image || item.fallback}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-primary/70">
                    {item.category}
                  </span>
                  <h4 className="text-sm font-medium text-ink leading-snug line-clamp-2 mt-0.5 group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                  <span className="text-2xs text-ink-muted mt-1 block">
                    {new Date(item.date).toLocaleDateString('es-ES')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Alianzas */}
      {recentPartnerships.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-bold text-ink flex items-center gap-2">
              <Handshake className="w-4 h-4 text-primary" />
              Alianzas
            </h3>
              <Link to="/partnerships" className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
               Ver todas <ArrowRight className="w-3.5 h-3.5" />
              </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {recentPartnerships.map((p) => (
              <Link
                key={p.id}
                to={p.slug ? `/partnerships/${p.slug}` : '#'}
                className="card p-0 block hover:shadow-md transition-shadow cursor-pointer group overflow-hidden rounded-xl bg-white border border-line"
              >
                {p.image_url && (
                  <div className="aspect-[3/1] overflow-hidden bg-stone-100">
                    <img
                      src={proxyUrl(p.image_url)}
                      alt={p.project}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-2xs uppercase tracking-wider text-primary font-semibold group-hover:text-primary-600 transition-colors">{p.name}</div>
                    <h4 className="font-display font-bold text-sm text-ink mt-1 group-hover:text-primary transition-colors line-clamp-2">{p.project}</h4>
                    <p className="text-xs text-ink-muted mt-1.5 line-clamp-2">{p.scope}</p>
                  </div>
                  <span className="badge-neutral shrink-0 text-2xs">{p.year}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}