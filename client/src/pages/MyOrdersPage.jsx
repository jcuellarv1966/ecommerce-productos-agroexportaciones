import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, ArrowRight, Search, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import { getMyOrders } from '../backend/orderService';
import toast from 'react-hot-toast';

const STATUS_LABELS = {
  cart: 'Carrito',
  quote_requested: 'Cotización solicitada',
  quote_sent: 'Cotización enviada',
  quote_accepted: 'Cotización aceptada',
  quote_declined: 'Cotización declinada',
  payment_pending: 'Pago pendiente',
  payment_completed: 'Pagado',
  documentation: 'En documentación',
  shipped: 'En tránsito',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const STATUS_COLORS = {
  quote_requested: 'bg-blue-50 text-blue-700',
  quote_sent: 'bg-amber-50 text-amber-700',
  quote_accepted: 'bg-emerald-50 text-emerald-700',
  payment_pending: 'bg-amber-50 text-amber-700',
  payment_completed: 'bg-emerald-50 text-emerald-700',
  shipped: 'bg-primary-50 text-primary',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
  documentation: 'bg-blue-50 text-blue-700',
};

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) return;
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    try {
      const data = await getMyOrders(user.id);
      setOrders(data || []);
    } catch (err) {
      toast.error('Error al cargar las órdenes');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const statuses = [...new Set(orders.map(o => o.status).filter(Boolean))];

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
        Mis órdenes
      </h1>

      {statuses.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap transition ${filter === 'all' ? 'bg-primary text-white' : 'bg-stone-100 text-ink-muted hover:bg-stone-200'}`}
          >
            Todas ({orders.length})
          </button>
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap transition ${filter === s ? 'bg-primary text-white' : 'bg-stone-100 text-ink-muted hover:bg-stone-200'}`}
            >
              {STATUS_LABELS[s] || s} ({orders.filter(o => o.status === s).length})
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Search className="h-12 w-12 text-ink-muted/30 mx-auto mb-4" />
          <p className="text-ink-muted">No hay órdenes en esta categoría.</p>
          <Link to="/catalog" className="btn-primary mt-4 inline-flex">Ir al catálogo</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block card p-4 hover:border-primary/30 transition border border-stone-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-ink-muted">#{order.id.slice(0, 8)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-stone-100 text-ink-muted'}`}>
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
                    <span>{order.order_items?.length || 0} producto{(order.order_items?.length || 0) !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="font-bold text-ink">{formatCurrency(order.total_usd)}</p>
                  <ArrowRight className="h-4 w-4 text-ink-muted ml-auto mt-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
