import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, DollarSign, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import { getProducerOrders } from '../backend/orderService';
import { respondToQuote } from '../backend/quoteService';
import toast from 'react-hot-toast';

const STATUS_LABELS = {
  quote_requested: 'Solicita cotización',
  quote_sent: 'Cotización enviada',
  quote_accepted: 'Cotización aceptada',
  payment_pending: 'Pago pendiente',
  payment_completed: 'Pagado',
  shipped: 'En tránsito',
  delivered: 'Entregado',
};

function RespondQuoteModal({ orderId, onClose, onResponded }) {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Ingresa un monto válido');
      return;
    }
    setSending(true);
    try {
      await respondToQuote(orderId, user.id, {
        amount_usd: parseFloat(amount),
        valid_until: validUntil || null,
        notes: notes || null,
      });
      toast.success('Cotización enviada');
      onResponded?.();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Error al enviar cotización');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-lg font-bold text-ink mb-4">Responder cotización</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Monto total (USD) *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="input pl-10 w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Válido hasta</label>
            <input
              type="date"
              value={validUntil}
              onChange={e => setValidUntil(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Notas (opcional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Condiciones de pago, plazos de entrega, etc."
              rows={3}
              className="input w-full resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" disabled={sending} className="btn-primary flex-1 flex items-center justify-center gap-1">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {sending ? 'Enviando...' : 'Enviar cotización'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProducerOrdersPage() {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondOrderId, setRespondOrderId] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (profile === null) return;
    if (profile?.role !== 'producer' && profile?.role !== 'admin') {
      toast.error('Solo los productores pueden acceder a esta página');
      return;
    }
    loadOrders();
  }, [user, profile]);

  const loadOrders = async () => {
    try {
      const data = await getProducerOrders(user.id);
      setOrders(data || []);
    } catch (err) {
      toast.error('Error al cargar las órdenes');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (profile?.role !== 'producer' && profile?.role !== 'admin') {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-ink-muted">Acceso restringido a productores.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-page py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-2xl font-bold text-ink mb-6 flex items-center gap-2">
        <Package className="h-6 w-6 text-primary" />
        Órdenes como productor
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-ink-muted">
          <p>Aún no tienes órdenes.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const needsQuote = order.status === 'quote_requested';
            return (
              <div key={order.id} className="card p-4 border border-stone-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-ink-muted">#{order.id.slice(0, 8)}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        order.status === 'quote_requested' ? 'bg-blue-50 text-blue-700' :
                        order.status === 'quote_sent' ? 'bg-amber-50 text-amber-700' :
                        order.status === 'payment_pending' ? 'bg-amber-50 text-amber-700' :
                        'bg-stone-100 text-ink-muted'
                      }`}>
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(order.created_at)}
                      </span>
                      {order.incoterm && <span>{order.incoterm}</span>}
                      {order.destination_country && <span>→ {order.destination_country}</span>}
                    </div>
                    <div className="mt-2 text-sm">
                      <span className="text-ink font-medium">{formatCurrency(order.total_usd)}</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    {needsQuote ? (
                      <button
                        onClick={() => setRespondOrderId(order.id)}
                        className="btn-primary text-sm flex items-center gap-1"
                      >
                        <DollarSign className="h-4 w-4" /> Cotizar
                      </button>
                    ) : (
                      <Link to={`/orders/${order.id}`} className="btn-secondary text-sm">
                        Ver detalle
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {respondOrderId && (
        <RespondQuoteModal
          orderId={respondOrderId}
          onClose={() => setRespondOrderId(null)}
          onResponded={loadOrders}
        />
      )}
    </div>
  );
}
