import { Trash2, Minus, Plus, Package } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import IncotermSelector from './IncotermSelector';

export default function CartItem({ item }) {
  const { updateItem, removeItem } = useCart();

  const handleQuantityChange = (delta) => {
    const newQty = Math.max(1, item.quantity_kg + delta);
    updateItem(item.id, { quantity_kg: newQty });
  };

  const handleQuantityInput = (e) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val > 0) {
      updateItem(item.id, { quantity_kg: val });
    }
  };

  return (
    <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl border border-line/60 hover:border-primary/30 transition group">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-stone-100 overflow-hidden shrink-0">
        {item.image_url ? (
          <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ink-soft">
            <Package className="h-6 w-6" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="font-medium text-sm text-ink truncate">{item.product_name}</h4>
            {item.producer_name && (
              <p className="text-xs text-ink-soft mt-0.5 truncate">{item.producer_name}</p>
            )}
          </div>
          <button
            onClick={() => removeItem(item.id)}
            className="p-1.5 rounded-md text-ink-soft hover:text-danger hover:bg-danger/10 transition opacity-0 group-hover:opacity-100 shrink-0"
            aria-label="Eliminar"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-2">
          <IncotermSelector
            value={item.incoterm}
            onChange={(val) => updateItem(item.id, { incoterm: val })}
            compact
          />
          {item.incoterm_place && (
            <span className="text-xs text-ink-muted">{item.incoterm_place}</span>
          )}
        </div>

        <div className="flex items-center justify-between mt-3 gap-3">
          <div className="flex items-center border border-line rounded-lg overflow-hidden">
            <button
              onClick={() => handleQuantityChange(item.quantity_kg >= 1000 ? -1000 : -1)}
              className="px-2 py-1.5 text-ink-soft hover:bg-primary-50 transition"
              aria-label="Reducir"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              value={item.quantity_kg}
              onChange={handleQuantityInput}
              min="1"
              step="1000"
              className="w-16 sm:w-20 text-center text-sm font-mono border-x border-line py-1.5 outline-none focus:bg-primary-50/30"
            />
            <button
              onClick={() => handleQuantityChange(item.quantity_kg >= 1000 ? 1000 : 1)}
              className="px-2 py-1.5 text-ink-soft hover:bg-primary-50 transition"
              aria-label="Aumentar"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="text-xs text-ink-muted">kg</span>

          <div className="text-right">
            <div className="text-xs text-ink-soft">{formatCurrency(item.unit_price)}/kg</div>
            <div className="font-mono font-semibold text-sm text-ink">
              {formatCurrency(item.quantity_kg * item.unit_price)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
