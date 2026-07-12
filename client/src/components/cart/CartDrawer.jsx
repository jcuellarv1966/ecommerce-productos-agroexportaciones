import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingCart, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/format';
import CartItem from './CartItem';

export default function CartDrawer({ open, onClose }) {
  const { items, totalUsd, itemCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleCheckout = () => {
    onClose();
    navigate('/cart');
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-slide-left">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Mi Carrito
            <span className="text-sm font-normal text-ink-muted">({items.length} items)</span>
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-primary-50 transition text-ink-soft"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-ink-soft/40 mx-auto mb-4" />
              <p className="text-ink-muted text-sm">Tu carrito está vacío</p>
              <Link
                to="/catalog"
                onClick={onClose}
                className="btn-primary btn-sm mt-4 inline-flex"
              >
                Ver Catálogo
              </Link>
            </div>
          ) : (
            items.map(item => (
              <CartItem key={item.id} item={item} />
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line p-4 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-ink-muted">Subtotal</span>
              <span className="font-mono font-bold text-lg text-ink">{formatCurrency(totalUsd)}</span>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full btn-primary justify-center gap-2"
            >
              Ver Carrito Completo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
