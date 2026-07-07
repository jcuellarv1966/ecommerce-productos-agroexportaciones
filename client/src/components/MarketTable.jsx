import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Minus, MapPin, ArrowRight, ChevronUp, ChevronDown, Search, RotateCcw } from 'lucide-react';
import { formatPrice } from '../utils/format';

const SORT_KEYS = {
  name: 'name',
  origin: 'origin',
  fob: 'fob',
  range: 'range',
  change: 'change',
  daysTx: 'daysTx',
  volume: 'volume',
};

function getSortValue(item, key) {
  switch (key) {
    case SORT_KEYS.name: return item.name || '';
    case SORT_KEYS.origin: return item.origin || '';
    case SORT_KEYS.fob: return item.pricePerKg?.fob || 0;
    case SORT_KEYS.range: {
      const range = item.pricePerKg?.range || '';
      const match = range.match(/[\d.]+/);
      return match ? parseFloat(match[0]) : 0;
    }
    case SORT_KEYS.change: return item.weeklyChange || 0;
    case SORT_KEYS.daysTx: return item.daysSinceLastTx ?? Infinity;
    case SORT_KEYS.volume: return item.monthlyVolume || 0;
    default: return '';
  }
}

function compare(a, b, key, dir) {
  const va = getSortValue(a, key);
  const vb = getSortValue(b, key);
  if (typeof va === 'string') {
    return dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
  }
  return dir === 'asc' ? va - vb : vb - va;
}

function SortIcon({ active, dir }) {
  if (!active) return null;
  return dir === 'asc' ? <ChevronUp className="h-3 w-3 inline" /> : <ChevronDown className="h-3 w-3 inline" />;
}

export default function MarketTable({ data, showProduct = true, compact = false, currency = 'USD' }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState('');

  const origins = useMemo(() => {
    const unique = [...new Set(data.map(d => d.origin).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [data]);

  const filtered = useMemo(() => {
    let result = [...data];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(term) ||
        p.variety?.toLowerCase().includes(term)
      );
    }
    if (selectedOrigin) {
      result = result.filter(p => p.origin === selectedOrigin);
    }
    return result;
  }, [data, searchTerm, selectedOrigin]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => compare(a, b, sortKey, sortDir));
  }, [filtered, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedOrigin('');
    setSortKey(null);
    setSortDir('asc');
  };

  const hasActiveFilters = searchTerm.trim() || selectedOrigin;

  const thClass = (key) => {
    const base = 'select-none';
    if (sortKey === key) return `${base} text-primary cursor-pointer hover:text-primary-dark`;
    return `${base} cursor-pointer hover:text-ink`;
  };

  return (
    <div className={`overflow-x-auto ${compact ? '' : '-mx-4 sm:mx-0'}`}>
      {/* Filtros */}
      <div className="px-4 py-3 border-b border-line bg-stone-50/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por producto..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-white border border-line text-ink placeholder:text-ink-soft focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition"
          />
        </div>
        <div className="relative sm:w-48">
          <select
            value={selectedOrigin}
            onChange={(e) => setSelectedOrigin(e.target.value)}
            className="w-full appearance-none px-3 py-2 pr-8 text-sm rounded-md bg-white border border-line text-ink focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition cursor-pointer"
          >
            <option value="">Todos los orígenes</option>
            {origins.map(o => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft pointer-events-none" />
        </div>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-ink-muted hover:text-danger border border-line rounded-md bg-white hover:bg-red-50 transition shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restablecer filtros
          </button>
        )}
      </div>

      <table className="data-table min-w-[640px]">
        <thead>
          <tr>
            {showProduct && <th className={thClass(SORT_KEYS.name)} onClick={() => handleSort(SORT_KEYS.name)}>Producto <SortIcon active={sortKey === SORT_KEYS.name} dir={sortDir} /></th>}
            <th className={thClass(SORT_KEYS.origin)} onClick={() => handleSort(SORT_KEYS.origin)}>Origen <SortIcon active={sortKey === SORT_KEYS.origin} dir={sortDir} /></th>
            <th className={thClass(SORT_KEYS.fob)} onClick={() => handleSort(SORT_KEYS.fob)}>Precio FOB <SortIcon active={sortKey === SORT_KEYS.fob} dir={sortDir} /></th>
            <th className={thClass(SORT_KEYS.range)} onClick={() => handleSort(SORT_KEYS.range)}>Rango <SortIcon active={sortKey === SORT_KEYS.range} dir={sortDir} /></th>
            <th className={thClass(SORT_KEYS.change)} onClick={() => handleSort(SORT_KEYS.change)}>Vs. Ref. <SortIcon active={sortKey === SORT_KEYS.change} dir={sortDir} /></th>
            <th className={thClass(SORT_KEYS.daysTx)} onClick={() => handleSort(SORT_KEYS.daysTx)}>Últ. Txn <SortIcon active={sortKey === SORT_KEYS.daysTx} dir={sortDir} /></th>
            <th className={thClass(SORT_KEYS.volume)} onClick={() => handleSort(SORT_KEYS.volume)}>Volumen (t) <SortIcon active={sortKey === SORT_KEYS.volume} dir={sortDir} /></th>
            <th className="text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={showProduct ? 8 : 7} className="text-center py-8 text-ink-muted text-sm">
                No se encontraron resultados con los filtros aplicados.
              </td>
            </tr>
          ) : (
            sorted.map((p) => {
              const trend = p.weeklyChange > 0 ? 'up' : p.weeklyChange < 0 ? 'down' : 'flat';
              const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;
              const trendClass =
                trend === 'up' ? 'text-ink bg-green-50' :
                trend === 'down' ? 'text-danger bg-red-50' :
                'text-ink-muted bg-stone-50';

              const trendDisplay = trend === 'up' ? (
                <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-2xs font-semibold ${trendClass}`}>
                  <ArrowUp className="h-3 w-3" /> {Math.abs(p.weeklyChange).toFixed(1)}%
                </span>
              ) : trend === 'down' ? (
                <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-2xs font-semibold ${trendClass}`}>
                  <ArrowDown className="h-3 w-3" /> {Math.abs(p.weeklyChange).toFixed(1)}%
                </span>
              ) : (
                <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-2xs font-semibold ${trendClass}`}>
                  <Minus className="h-3 w-3" /> 0.0%
                </span>
              );

              return (
                <tr key={p.id}>
                  {showProduct && (
                    <td>
                      <Link to={`/product/${p.slug}`} className="font-medium text-ink hover:text-primary">
                        {p.name}
                        <span className="block text-xs text-ink-soft font-normal">{p.variety}</span>
                      </Link>
                    </td>
                  )}
                  <td>
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" /> {p.origin}
                    </span>
                  </td>
                  <td className="font-mono font-medium text-ink">
                    {formatPrice(p.pricePerKg.fob, currency)}
                    <span className="text-ink-soft text-xs">/kg</span>
                  </td>
                  <td className="text-ink-muted text-xs font-mono">{p.pricePerKg.range}</td>
                  <td>
                    {trendDisplay}
                  </td>
                  <td className="font-mono text-ink-muted text-xs whitespace-nowrap">
                    {p.daysSinceLastTx != null
                      ? `hace ${p.daysSinceLastTx}d`
                      : '\u2014'}
                  </td>
                  <td className="font-mono text-ink-muted">{p.monthlyVolume}</td>
                  <td className="text-right">
                    <Link to={`/product/${p.slug}`} className="inline-flex items-center gap-1 text-primary hover:text-primary-dark text-sm font-medium">
                      Ver <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
