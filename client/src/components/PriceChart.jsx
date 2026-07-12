import { useMemo, useState, useCallback, useRef } from 'react';
import { formatPrice } from '../utils/format';

export default function PriceChart({ data, color = '#1F4D2A', height = 180, showLabels = true }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const containerRef = useRef(null);

  const { path, areaPath, points, min, max, labels } = useMemo(() => {
    if (!data || data.length === 0) {
      return { path: '', areaPath: '', points: [], min: 0, max: 0, labels: [] };
    }

    const w = 600;
    const h = height;
    const padding = { top: 10, right: 10, bottom: 20, left: 36 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const values = data.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

    const points = data.map((d, i) => {
      const x = padding.left + i * stepX;
      const y = padding.top + chartH - ((d.value - min) / range) * chartH;
      return { x, y, ...d };
    });

    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
    const areaPath = `${path} L ${points[points.length - 1].x.toFixed(2)} ${padding.top + chartH} L ${points[0].x.toFixed(2)} ${padding.top + chartH} Z`;

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const labels = data.map((d, i) => ({ x: points[i].x, label: months[d.month] || '' }));

    return { path, areaPath, points, min, max, labels };
  }, [data, height]);

  const handleMouseMove = useCallback((e) => {
    if (points.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const scaleX = rect.width / 600;
    const chartX = mouseX / scaleX;
    const distances = points.map((p, i) => ({ i, dist: Math.abs(p.x - chartX) }));
    const nearest = distances.reduce((a, b) => a.dist < b.dist ? a : b);
    setHoveredIndex(nearest.i);
  }, [points]);

  const handleMouseLeave = useCallback(() => {
    setHoveredIndex(null);
  }, []);

  if (points.length === 0) {
    return (
      <div className="w-full flex items-center justify-center text-sm text-ink-soft py-8">
        Sin datos históricos de precios disponibles.
      </div>
    );
  }

  const lastPoint = points[points.length - 1];
  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div className="w-full relative" ref={containerRef}>
      <svg
        viewBox={`0 0 600 ${height}`}
        className="w-full h-auto"
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: 'crosshair' }}
      >
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((p, i) => (
          <line
            key={i}
            x1="36" y1={10 + (height - 30) * p}
            x2="590" y2={10 + (height - 30) * p}
            stroke="#E7E5DE" strokeDasharray="2 4" strokeWidth="1"
          />
        ))}
        {showLabels && (
          <>
            <text x="32" y={14} textAnchor="end" className="fill-ink-soft" style={{ fontSize: 10, fontFamily: 'monospace' }}>{max.toFixed(2)}</text>
            <text x="32" y={height - 16} textAnchor="end" className="fill-ink-soft" style={{ fontSize: 10, fontFamily: 'monospace' }}>{min.toFixed(2)}</text>
          </>
        )}
        <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />
        <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={hoveredIndex === i ? 5 : 2} fill={hoveredIndex === i ? 'white' : color} stroke={hoveredIndex === i ? color : 'none'} strokeWidth={hoveredIndex === i ? 2 : 0} />
        ))}
        <circle cx={lastPoint.x} cy={lastPoint.y} r="5" fill="white" stroke={color} strokeWidth="2" />
        {hoveredPoint && (
          <>
            <line x1={hoveredPoint.x} y1={10} x2={hoveredPoint.x} y2={height - 20} stroke={color} strokeWidth="1" strokeDasharray="3 2" opacity="0.5" />
          </>
        )}
        {showLabels && labels.map((l, i) => (
          <text key={i} x={l.x} y={height - 4} textAnchor="middle" className="fill-ink-soft" style={{ fontSize: 10 }}>{l.label}</text>
        ))}
      </svg>

      {hoveredPoint && (
        <div
          className="absolute pointer-events-none bg-white rounded-lg shadow-lg border border-line px-3 py-2 z-10"
          style={{
            left: `${(hoveredPoint.x / 600) * 100}%`,
            top: `${(hoveredPoint.y / height) * 100}%`,
            transform: hoveredPoint.x > 300 ? 'translate(calc(-100% - 8px), -50%)' : 'translate(8px, -50%)',
          }}
        >
          <div className="font-mono font-bold text-base text-ink">{formatPrice(hoveredPoint.value)}</div>
          <div className="text-2xs text-ink-soft mt-0.5">{hoveredPoint.date}</div>
        </div>
      )}

      <div className="flex items-baseline gap-3 mt-1">
        <div className="text-2xl font-mono font-bold text-ink">{formatPrice(lastPoint.value)}</div>
        <div className="text-xs text-ink-soft">USD/kg · FOB Callao · {data.length} meses</div>
      </div>
    </div>
  );
}
