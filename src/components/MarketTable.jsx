import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Minus, MapPin, ArrowRight } from 'lucide-react';
import { formatPrice } from '../utils/format';

export default function MarketTable({ data, showProduct = true, compact = false, currency = 'USD' }) {
  return (
    <div className={`overflow-x-auto ${compact ? '' : '-mx-4 sm:mx-0'}`}>
      <table className="data-table min-w-[640px]">
        <thead>
          <tr>
            {showProduct && <th>Producto</th>}
            <th>Origen</th>
            <th>Precio FOB</th>
            <th>Rango</th>
            <th>Vs. Ref.</th>
            <th>Últ. Txn</th>
            <th>Volumen (t)</th>
            <th className="text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => {
            const trend = p.weeklyChange > 0 ? 'up' : p.weeklyChange < 0 ? 'down' : 'flat';
            const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;
            const trendClass =
              trend === 'up' ? 'text-success bg-green-50' :
              trend === 'down' ? 'text-danger bg-red-50' :
              'text-ink-muted bg-stone-50';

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
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-2xs font-semibold ${trendClass}`}>
                    <TrendIcon className="h-3 w-3" /> {Math.abs(p.weeklyChange).toFixed(1)}%
                  </span>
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
          })}
        </tbody>
      </table>
    </div>
  );
}
