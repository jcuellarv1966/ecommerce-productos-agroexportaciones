import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, ArrowLeft, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { getOrderById } from '../backend/orderService';
import { initStripePayment, initCulqiPayment, processCulqiCharge, confirmStripePayment, getPaymentByOrder } from '../backend/paymentService';
import PaymentMethodSelector from '../components/orders/PaymentMethodSelector';
import toast from 'react-hot-toast';

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

function StripeForm({ orderId, clientSecret, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      toast.error(error.message);
      onError?.(error);
    } else if (paymentIntent?.status === 'succeeded') {
      toast.success('Pago exitoso');
      onSuccess?.(paymentIntent.id);
    } else {
      toast.info('Pago pendiente de confirmación');
      onError?.(new Error('Estado inesperado: ' + paymentIntent?.status));
    }
    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        {processing ? 'Procesando...' : 'Pagar ahora'}
      </button>
    </form>
  );
}

function CulqiForm({ orderId, amount, currency, email, name, onSuccess, onError }) {
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://js.culqi.com/checkout-js';
    script.async = true;
    script.onload = () => setScriptReady(true);
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const openCulqi = () => {
    if (!window.Culqi) {
      toast.error('Culqi no está disponible. Recarga la página.');
      return;
    }

    window.Culqi.checkout({
      settings: {
        title: 'AgroAncash',
        currency: currency || 'USD',
        description: `Orden ${orderId.slice(0, 8)}`,
        amount: amount,
      },
      extra: {
        session: {
          session_token: orderId,
        },
      },
      onSuccess: async (token) => {
        setLoading(true);
        try {
          const result = await processCulqiCharge(orderId, token.id);
          toast.success('Pago exitoso');
          onSuccess?.(result.id);
        } catch (err) {
          toast.error(err.message || 'Error al procesar pago');
          onError?.(err);
        } finally {
          setLoading(false);
        }
      },
      onError: (err) => {
        toast.error(err.merchant_message || err.user_message || 'Error en Culqi');
        onError?.(err);
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="card p-6 text-center">
        <p className="text-sm text-ink-muted mb-4">
          Serás redirigido al modal de pago seguro de Culqi.
          Puedes pagar con tarjeta, Yape o PLIN.
        </p>
        <button
          onClick={openCulqi}
          disabled={!scriptReady || loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
          {!scriptReady ? 'Cargando Culqi...' : loading ? 'Procesando...' : 'Pagar con Culqi'}
        </button>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadOrder();
  }, [orderId, user]);

  const loadOrder = async () => {
    try {
      const data = await getOrderById(orderId);
      if (!data || !data.id) {
        toast.error('Orden no encontrada');
        navigate('/my-orders');
        return;
      }
      if (data.buyer_id !== user.id) {
        toast.error('No tienes acceso a esta orden');
        navigate('/my-orders');
        return;
      }
      setOrder(data);

      if (data.status === 'payment_completed' || data.status === 'paid') {
        setPaid(true);
      }
    } catch (err) {
      toast.error('Error al cargar la orden');
    } finally {
      setLoading(false);
    }
  };

  const handleMethodSelect = async (method) => {
    setPaymentMethod(method);
    if (method === 'stripe') {
      try {
        const result = await initStripePayment(orderId, user.id);
        setClientSecret(result.clientSecret);
      } catch (err) {
        toast.error(err.message || 'Error al iniciar Stripe');
        setPaymentMethod(null);
      }
    }
  };

  const handlePaymentSuccess = async (paymentId) => {
    setPaid(true);
    if (paymentId && orderId) {
      try {
        await confirmStripePayment(orderId, paymentId);
      } catch (err) {
        console.warn('Error confirmando pago en servidor:', err);
      }
    }
    setTimeout(() => navigate(`/orders/${orderId}`), 2000);
  };

  if (loading) {
    return (
      <div className="container-page py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) return null;

  if (paid) {
    return (
      <div className="container-page py-16">
        <div className="max-w-md mx-auto text-center">
          <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-ink mb-2">¡Pago completado!</h1>
          <p className="text-ink-muted mb-6">Tu pago ha sido procesado exitosamente.</p>
          <button onClick={() => navigate(`/orders/${orderId}`)} className="btn-primary">
            Ver detalle de orden
          </button>
        </div>
      </div>
    );
  }

  if (order.status !== 'payment_pending') {
    return (
      <div className="container-page py-16">
        <div className="max-w-md mx-auto text-center">
          <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Orden no disponible para pago</h1>
          <p className="text-ink-muted mb-6">Estado actual: {order.status}</p>
          <button onClick={() => navigate('/my-orders')} className="btn-primary">
            Mis órdenes
          </button>
        </div>
      </div>
    );
  }

  const buyerCountry = user?.user_metadata?.country || order.destination_country || '';

  return (
    <div className="container-page py-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary-600 transition mb-4">
        <ArrowLeft className="h-4 w-4" /> Volver
      </button>

      <h1 className="font-display text-2xl font-bold text-ink mb-6 flex items-center gap-2">
        <CreditCard className="h-6 w-6 text-primary" />
        Realizar pago
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PaymentMethodSelector
            selected={paymentMethod}
            onChange={handleMethodSelect}
            buyerCountry={buyerCountry}
          />

          {paymentMethod === 'stripe' && clientSecret && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-ink mb-4">Pago con Stripe</h3>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <StripeForm
                  orderId={orderId}
                  clientSecret={clientSecret}
                  onSuccess={handlePaymentSuccess}
                  onError={() => toast.error('Error en el pago. Intente de nuevo.')}
                />
              </Elements>
            </div>
          )}
          {paymentMethod === 'culqi' && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-ink mb-4">Pago con Culqi</h3>
              <CulqiForm
                orderId={orderId}
                amount={Math.round((order.total_usd || 0) * 100)}
                currency={order.currency || 'USD'}
                email={user?.email || ''}
                name={''}
                onSuccess={handlePaymentSuccess}
                onError={() => toast.error('Error en el pago. Intente de nuevo.')}
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 space-y-3 sticky top-24">
            <h2 className="text-sm font-semibold text-ink">Resumen de orden</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Orden</span>
                <span className="text-ink font-mono text-xs">{orderId.slice(0, 8)}...</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Incoterm</span>
                <span className="text-ink">{order.incoterm || 'FOB'}</span>
              </div>
              {order.destination_country && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Destino</span>
                  <span className="text-ink">{order.destination_country}</span>
                </div>
              )}
              <hr className="border-stone-200" />
              <div className="flex justify-between text-base">
                <span className="font-semibold text-ink">Total a pagar</span>
                <span className="font-bold text-primary text-lg">{formatCurrency(order.total_usd)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
