import { ArrowUp, ArrowDown, TrendingUp, Package } from 'lucide-react';
import { formatPrice, formatNumber } from '../utils/format';

export default function IndicatorCard({ label, value, unit, change, range, volume, source }) {
  const up = change > 0;
  const down = change < 0;
  const TrendIcon = up ? ArrowUp : down ? ArrowDown : TrendingUp;
  const trendClass = up ? 'text-ink bg-green-50' : down ? 'text-danger bg-red-50' : 'text-ink-muted bg-stone-50';
  const changePct = change != null ? Math.abs(change).toFixed(2) : null;

  return (
    <div className="card p-5 hover:border-primary/30 transition group">
      <div className="flex items-start justify-between mb-3">
        <div className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">{label}</div>
        <span className={`inline-flex items-center gap-0.5 text-2xs font-semibold px-1.5 py-0.5 rounded ${trendClass}`}>
          <TrendIcon className="h-3 w-3" />
          {changePct !== null ? `${changePct}%` : 'N/A'}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <div className="font-mono font-bold text-2xl text-ink group-hover:text-primary transition">
          {typeof value === 'number' ? formatPrice(value) : value}
        </div>
        {unit && <div className="text-sm text-ink-soft">{unit}</div>}
      </div>
      <div className="mt-2 flex items-center justify-between text-2xs font-mono text-ink-soft">
        {range && (
          <span>Rango: {range}</span>
        )}
        {volume > 0 && (
          <span className="inline-flex items-center gap-1">
            <Package className="h-3 w-3" />
            {formatNumber(volume)} t
          </span>
        )}
      </div>
      {source && <div className="mt-3 pt-3 border-t border-line/70 text-xs text-ink-muted">Fuente: {source}</div>}
    </div>
  );
}
