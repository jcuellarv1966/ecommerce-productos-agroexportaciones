import { Activity, ArrowUp, ArrowDown } from 'lucide-react';
import { formatPrice } from '../utils/format';

export default function MarketTicker({ items = [] }) {
  const displayItems = items.length > 0 ? [...items, ...items] : [];

  return (
    <div className="bg-ink text-white overflow-hidden border-y border-white/10">
      <div className="container-page flex items-stretch">
        <div className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-xs font-semibold uppercase tracking-wider shrink-0">
          <Activity className="h-3.5 w-3.5 animate-pulse-dot" />
          En vivo
        </div>
        <div className="flex-1 overflow-hidden mask-fade-r">
          <div className="flex gap-8 py-2.5 animate-marquee whitespace-nowrap">
            {displayItems.map((p, i) => {
              const up = (p.weeklyChange || p.change || 0) >= 0;
              const price = p.pricePerKg?.fob || p.value || 0;
              const name = p.name || p.label?.split(' · ')[0] || '';
              const change = p.weeklyChange || p.change || 0;
              return (
                <div key={`${p.id || p.label || i}-${i}`} className="flex items-center gap-2.5 text-sm shrink-0">
                  <span className="font-medium text-white/90">{name}</span>
                  <span className="font-mono text-white">{formatPrice(price)}/kg</span>
                  <span className={`inline-flex items-center gap-0.5 text-2xs font-semibold ${up ? 'text-green-400' : 'text-red-400'}`}>
                    {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                    {Math.abs(change).toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
