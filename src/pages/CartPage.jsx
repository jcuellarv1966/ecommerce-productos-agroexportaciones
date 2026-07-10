import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Trash2, Package, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { groupItemsByProducer, INCOTERMS } from '../services/cartService';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, clearCart, totalUsd } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const groups = groupItemsByProducer(items);

  const handleCheckout = async () => {
    if (!user) {
      toast.error('Debes iniciar sesión para solicitar una cotización');
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    setSubmitting(true);
    try {
      // Crear orden desde el carrito
      const orderData = {
        buyer_id: user.id,
        status: 'pending',
        currency: 'USD',
        subtotal_usd: totalUsd,
        total_usd: totalUsd,
        incoterm: items[0]?.incoterm || 'FOB',
        items: items.map(i => ({
          product_id: i.product_id,
          producer_id: i.producer_id,
          quantity_kg: i.quantity_kg,
          unit_price: i.unit_price,
          incoterm: i.incoterm,
        })),
      };

      // Guardar en localStorage para la página de checkout
      localStorage.setItem('agroancash_checkout', JSON.stringify(orderData));
      navigate('/checkout');
    } catch (err) {
      console.error('Error preparing checkout:', err);
      toast.error('Error al preparar el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <ShoppingCart className="h-16 w-16 text-ink-soft/30 mx-auto mb-6" />
          <h1 className="font-display text-2xl font-bold text-ink mb-3">Tu carrito está vacío</h1>
          <p className="text-ink-muted mb-6">
            Explora nuestro catálogo de productos agroexportadores y agrega artículos a tu carrito.
          </p>
          <Link to="/catalog" className="btn-primary inline-flex">
            Ver Catálogo de Productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-primary" />
            Mi Carrito
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {items.length} productos de {groups.length} {groups.length === 1 ? 'productor' : 'productores'}
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-sm text-ink-muted hover:text-danger transition flex items-center gap-1"
        >
          <Trash2 className="h-4 w-4" />
          Vaciar
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {groups.map(group => (
            <div key={group.producer_id} className="bg-stone-50 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                {group.producer_name}
                <span className="text-xs font-normal text-ink-muted">
                  · {group.items.length} {group.items.length === 1 ? 'producto' : 'productos'} · {formatCurrency(group.subtotal)}
                </span>
              </h3>
              <div className="space-y-3">
                {group.items.map(item => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))}

          <Link
            to="/catalog"
            className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary-600 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Seguir comprando
          </Link>
        </div>

        <div className="lg:col-span-1">
          <CartSummary onCheckout={handleCheckout} />
        </div>
      </div>
    </div>
  );
}
