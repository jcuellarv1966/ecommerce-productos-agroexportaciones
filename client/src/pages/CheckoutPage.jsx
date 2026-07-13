import { useState, useRef } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Package, Shield, FileText, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { groupItemsByProducer } from '../services/cartService';
import { createOrder } from '../backend/orderService';
import ShippingForm from '../components/orders/ShippingForm';
import toast from 'react-hot-toast';

const INCOTERM_INFO = {
  FOB: { label: 'FOB - Free On Board', desc: 'Precio de los productos puestos a bordo del buque en puerto de origen.' },
  CIF: { label: 'CIF - Cost, Insurance & Freight', desc: 'Incluye productos + flete marítimo + seguro internacional.' },
  CFR: { label: 'CFR - Cost and Freight', desc: 'Incluye productos + flete marítimo. El seguro corre por cuenta del comprador.' },
  DDP: { label: 'DDP - Delivered Duty Paid', desc: 'Incluye todo: productos, flete, seguro y aranceles hasta destino final.' },
};

export default function CheckoutPage() {
  const { items, clearCart, totalUsd } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('review');
  const [shipping, setShipping] = useState(null);
  const [creating, setCreating] = useState(false);
  const submittingRef = useRef(false);

  const groups = groupItemsByProducer(items);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <ShoppingCart className="h-16 w-16 text-ink-soft/30 mx-auto mb-6" />
          <h1 className="font-display text-2xl font-bold text-ink mb-3">No hay productos en el checkout</h1>
          <p className="text-ink-muted mb-6">Agrega productos al carrito antes de continuar.</p>
          <Link to="/cart" className="btn-primary inline-flex">Volver al carrito</Link>
        </div>
      </div>
    );
  }

  const incoterm = shipping?.incoterm || items[0]?.incoterm || 'FOB';
  const incotermConfig = INCOTERM_INFO[incoterm] || INCOTERM_INFO.FOB;
  const totalWeight = items.reduce((s, i) => s + (i.quantity_kg || 0), 0);

  const handleCreateOrder = async () => {
    if (submittingRef.current) return;
    if (!shipping?.destination_country || !shipping?.destination_port) {
      toast.error('Completa los datos de envío primero');
      setStep('shipping');
      return;
    }

    submittingRef.current = true;
    setCreating(true);
    try {
      const result = await createOrder(user.id, items, shipping);
      await clearCart();
      toast.success('Orden creada exitosamente');
      navigate(`/payment/${result.order.id}`);
    } catch (err) {
      toast.error(err.message || 'Error al crear la orden');
    } finally {
      setCreating(false);
      submittingRef.current = false;
    }
  };

  return (
    <div className="container-page py-8">
      <Link to="/cart" className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary-600 transition mb-4">
        <ArrowLeft className="h-4 w-4" /> Volver al carrito
      </Link>

      <h1 className="font-display text-2xl font-bold text-ink mb-6 flex items-center gap-2">
        <ShoppingCart className="h-6 w-6 text-primary" />
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-4 mb-2">
            <button
              onClick={() => setStep('review')}
              className={`text-sm font-medium pb-2 border-b-2 transition ${step === 'review' ? 'border-primary text-primary' : 'border-transparent text-ink-muted'}`}
            >
              1. Revisar productos
            </button>
            <button
              onClick={() => setStep('shipping')}
              className={`text-sm font-medium pb-2 border-b-2 transition ${step === 'shipping' ? 'border-primary text-primary' : 'border-transparent text-ink-muted'}`}
            >
              2. Datos de envío
            </button>
          </div>

          {step === 'review' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-ink">Productos</h2>
              {groups.map(group => (
                <div key={group.producer_id} className="bg-stone-50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary" />
                    {group.producer_name}
                    <span className="text-xs font-normal text-ink-muted">
                      · {group.items.length} {group.items.length === 1 ? 'producto' : 'productos'} · {formatCurrency(group.subtotal)}
                    </span>
                  </h3>
                  <div className="divide-y divide-stone-200">
                    {group.items.map(item => (
                      <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                        <div>
                          <p className="text-ink font-medium">{item.product_name || item.product_id}</p>
                          <p className="text-xs text-ink-muted">{item.quantity_kg} kg x {formatCurrency(item.unit_price)}/kg</p>
                        </div>
                        <p className="text-ink font-semibold">{formatCurrency(item.quantity_kg * item.unit_price)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={() => setStep('shipping')} className="btn-primary">
                Continuar con datos de envío
              </button>
            </div>
          )}

          {step === 'shipping' && (
            <div>
              <h2 className="text-lg font-semibold text-ink mb-4">Información de envío</h2>
              <ShippingForm
                initialValues={shipping}
                onSubmit={(data) => {
                  setShipping(data);
                  setStep('review');
                }}
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 space-y-4 sticky top-24">
            <h2 className="text-sm font-semibold text-ink">Resumen</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Productos</span>
                <span className="text-ink">{groups.length} productor{groups.length !== 1 ? 'es' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Peso total</span>
                <span className="text-ink">{totalWeight.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Incoterm</span>
                <span className="text-ink font-medium">{incoterm}</span>
              </div>
              <hr className="border-stone-200" />
              <div className="flex justify-between text-base">
                <span className="font-semibold text-ink">Total estimado</span>
                <span className="font-bold text-primary">{formatCurrency(totalUsd)}</span>
              </div>
            </div>

            <div className="p-3 bg-primary-50 rounded-lg text-xs text-ink-muted">
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p>Todos los precios están en USD. El costo final dependerá del Incoterm seleccionado y podrá incluir flete y seguro.</p>
              </div>
            </div>

            <button
              onClick={handleCreateOrder}
              disabled={creating}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {creating ? 'Creando orden...' : 'Confirmar y solicitar cotización'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
