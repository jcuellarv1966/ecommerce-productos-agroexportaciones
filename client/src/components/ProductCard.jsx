import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, CheckCircle2, MapPin, ShoppingCart, Check } from 'lucide-react';
import { formatPrice } from '../utils/format';
import SafeImage from './SafeImage';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product, variant = 'default' }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (added) return;
    addItem({
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      producer_id: product.producer_id || null,
      producer_name: product.origin || '',
      image_url: product.image || product.fallback || '',
      quantity_kg: product.min_order_kg || 1000,
      unit_price: product.pricePerKg?.fob || product.price_usd_kg || 0,
      incoterm: 'FOB',
      incoterm_place: '',
    });
    setAdded(true);
    toast.success(`${product.name} agregado al carrito`);
    setTimeout(() => setAdded(false), 2000);
  };

  if (variant === 'compact') {
    return (
      <Link to={`/product/${product.slug}`} className="flex gap-3 p-3 rounded-lg hover:bg-primary-50/40 group transition">
        <SafeImage
          src={product.image}
          fallback={product.fallback}
          variant="product"
          alt={product.name}
          loading="lazy"
          className="w-16 h-16 rounded-md object-cover bg-stone-100 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="font-medium text-sm text-ink truncate group-hover:text-primary">{product.name}</div>
          <div className="text-xs text-ink-soft truncate">{product.origin} · {product.variety}</div>
          <div className="text-xs font-mono text-primary mt-0.5">{formatPrice(product.pricePerKg?.fob || 0)}/kg</div>
        </div>
      </Link>
    );
  }

  const trend = product.weeklyChange > 0 ? 'up' : product.weeklyChange < 0 ? 'down' : 'flat';
  const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : null;

  return (
    <div className="card group flex flex-col h-full hover:shadow-card hover:-translate-y-0.5 transition-all duration-300">
      <Link to={`/product/${product.slug}`} className="relative overflow-hidden aspect-[4/3] block bg-stone-100">
        <SafeImage
          src={product.image}
          fallback={product.fallback}
          fallbacks={(product.gallery || []).slice(1)}
          variant="product"
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.featured && (
          <span className="absolute top-3 left-3 badge-secondary">Destacado</span>
        )}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
          {(product.certifications || []).slice(0, 2).map(cert => (
            <span key={cert} className="bg-white/95 backdrop-blur text-2xs font-semibold px-2 py-0.5 rounded text-primary-700 shadow-sm inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> {cert}
            </span>
          ))}
        </div>
      </Link>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 text-ink-soft text-xs">
            <MapPin className="h-3.5 w-3.5" />
            <span>{product.origin}</span>
          </div>
          {TrendIcon && (
            <span className={`inline-flex items-center gap-0.5 text-2xs font-semibold ${trend === 'up' ? 'text-success' : 'text-danger'}`}>
              <TrendIcon className="h-3 w-3" /> {Math.abs(product.weeklyChange).toFixed(1)}%
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="font-display text-lg font-semibold text-ink group-hover:text-primary transition leading-tight">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-ink-soft mt-0.5">{product.variety}</p>
        <p className="text-sm text-ink-muted mt-2 line-clamp-2 leading-relaxed">{product.description}</p>

        <div className="mt-auto pt-4 border-t border-line/80">
          <div className="flex items-end justify-between mb-3">
            <div>
              <div className="text-2xs uppercase tracking-wider text-ink-soft">FOB Referencial</div>
              <div className="font-mono font-bold text-ink text-lg leading-none mt-1">
                {formatPrice(product.pricePerKg?.fob || 0)}<span className="text-xs text-ink-soft">/kg</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xs uppercase tracking-wider text-ink-soft">Vol. mes</div>
              <div className="font-mono text-sm text-ink-muted">{product.monthlyVolume} t</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to={`/product/${product.slug}`} className="flex-1 btn-outline btn-sm justify-center">
              Detalles
            </Link>
            <button
              onClick={handleAddToCart}
              className={`flex-1 btn-sm justify-center gap-1 transition-all duration-300 ${
                added
                  ? 'bg-success text-white border border-success'
                  : 'btn-primary'
              }`}
            >
              {added ? (
                <><Check className="h-3.5 w-3.5" /> Agregado</>
              ) : (
                <><ShoppingCart className="h-3.5 w-3.5" /> Agregar</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
