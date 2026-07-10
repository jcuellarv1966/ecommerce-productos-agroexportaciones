import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Package, FileText, CreditCard, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import { getOrderById } from '../backend/orderService';
import { getQuotesByOrder, acceptQuote, declineQuote } from '../backend/quoteService';
import { getPaymentByOrder } from '../backend/paymentService';
import OrderTimeline from '../components/orders/OrderTimeline';
import QuoteCard from '../components/orders/QuoteCard';
import DocumentChecklist from '../components/orders/DocumentChecklist';
import ExportDocumentViewer from '../components/ExportDocumentViewer';
import toast from 'react-hot-toast';

const STATUS_LABELS = {
  quote_requested: 'Cotización solicitada',
  quote_sent: 'Cotización enviada',
  quote_accepted: 'Cotización aceptada',
  payment_pending: 'Pago pendiente',
  payment_completed: 'Pagado',
  documentation: 'En documentación',
  shipped: 'En tránsito',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadAll();
  }, [orderId, user]);

  const loadAll = async () => {
    try {
      const [orderData, quotesData, paymentData] = await Promise.all([
        getOrderById(orderId),
        getQuotesByOrder(orderId).catch(() => []),
        getPaymentByOrder(orderId).catch(() => null),
      ]);
      if (!orderData || !orderData.id) {
        toast.error('Orden no encontrada');
        navigate('/my-orders');
        return;
      }
      setOrder(orderData);
      setQuotes(quotesData);
      setPayment(paymentData);
    } catch (err) {
      console.error('Error loading order:', err);
      toast.error('Error al cargar la orden');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptQuote = async (quoteId) => {
    setActionLoading(true);
    try {
      await acceptQuote(quoteId, user.id);
      toast.success('Cotización aceptada');
      await loadAll();
      navigate(`/payment/${orderId}`);
    } catch (err) {
      toast.error(err.message || 'Error al aceptar cotización');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeclineQuote = async (quoteId) => {
    setActionLoading(true);
    try {
      await declineQuote(quoteId, user.id);
      toast.success('Cotización rechazada');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Error al rechazar cotización');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) return null;

  const isBuyer = order.buyer_id === user?.id;
  const pendingQuotes = quotes.filter(q => q.status === 'pending');

  return (
    <div className="container-page py-8">
      <button onClick={() => navigate('/my-orders')} className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary-600 transition mb-4">
        <ArrowLeft className="h-4 w-4" /> Mis órdenes
      </button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            Orden #{orderId.slice(0, 8)}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {STATUS_LABELS[order.status] || order.status} · {formatDate(order.created_at)}
          </p>
        </div>
        {order.status === 'payment_pending' && isBuyer && (
          <button onClick={() => navigate(`/payment/${orderId}`)} className="btn-primary flex items-center gap-1">
            <CreditCard className="h-4 w-4" /> Pagar ahora
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-ink mb-4">Estado de la orden</h2>
            <OrderTimeline
              currentStatus={order.status}
              createdAt={order.created_at}
              paidAt={order.paid_at}
            />
          </div>

          <div className="card p-6">
            <h2 className="text-sm font-semibold text-ink mb-4">Productos</h2>
            <div className="space-y-3">
              {order.order_items?.map(item => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{item.product_name || item.product_id}</p>
                    <p className="text-xs text-ink-muted">
                      {item.producers?.farm_name && <>{item.producers.farm_name} · </>}
                      {item.quantity} {item.unit} x {formatCurrency(item.unit_price_usd)}/{item.unit}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-ink">{formatCurrency(item.total_price_usd)}</p>
                </div>
              ))}
            </div>
          </div>

          {quotes.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold text-ink mb-4">
                Cotizaciones
                {pendingQuotes.length > 0 && (
                  <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                    {pendingQuotes.length} pendiente{pendingQuotes.length !== 1 ? 's' : ''}
                  </span>
                )}
              </h2>
              <div className="space-y-3">
                {quotes.map(quote => (
                  <QuoteCard
                    key={quote.id}
                    quote={quote}
                    isBuyer={isBuyer}
                    onAccept={handleAcceptQuote}
                    onDecline={handleDeclineQuote}
                    loading={actionLoading}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="card p-6">
            <h2 className="text-sm font-semibold text-ink mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Documentos de exportación
            </h2>
            <DocumentChecklist incoterm={order.incoterm || 'FOB'} generatedDocs={order.export_documents || []} />
            <div className="mt-4">
              <ExportDocumentViewer orderId={orderId} documents={order.export_documents || []} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="card p-6 space-y-3 sticky top-24">
            <h2 className="text-sm font-semibold text-ink">Detalles</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Incoterm</span>
                <span className="text-ink font-medium">{order.incoterm || 'FOB'}</span>
              </div>
              {order.destination_country && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">País destino</span>
                  <span className="text-ink">{order.destination_country}</span>
                </div>
              )}
              {order.destination_port && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Puerto destino</span>
                  <span className="text-ink">{order.destination_port}</span>
                </div>
              )}
              <hr className="border-stone-200" />
              <div className="flex justify-between">
                <span className="text-ink-muted">Subtotal</span>
                <span className="text-ink">{formatCurrency(order.subtotal_usd)}</span>
              </div>
              {order.freight_usd > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Flete</span>
                  <span className="text-ink">{formatCurrency(order.freight_usd)}</span>
                </div>
              )}
              {order.insurance_usd > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Seguro</span>
                  <span className="text-ink">{formatCurrency(order.insurance_usd)}</span>
                </div>
              )}
              <hr className="border-stone-200" />
              <div className="flex justify-between text-base">
                <span className="font-semibold text-ink">Total</span>
                <span className="font-bold text-primary text-lg">{formatCurrency(order.total_usd)}</span>
              </div>
            </div>

            {payment && (
              <div className="pt-3 border-t border-stone-200">
                <h3 className="text-xs font-semibold text-ink-muted mb-2">Pago</h3>
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="h-4 w-4 text-ink-muted" />
                  <span className="text-ink capitalize">{payment.provider}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    payment.status === 'succeeded' ? 'bg-emerald-50 text-emerald-700' :
                    payment.status === 'failed' ? 'bg-red-50 text-red-700' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {payment.status}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
