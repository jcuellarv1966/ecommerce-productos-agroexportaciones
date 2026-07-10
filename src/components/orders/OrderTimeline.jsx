import { Check, Clock, X, Truck, FileText, CreditCard, Package, Send } from 'lucide-react';

const STATUS_CONFIG = {
  cart: { label: 'Carrito', icon: Package, color: 'text-ink-muted', bg: 'bg-stone-100' },
  quote_requested: { label: 'Cotización solicitada', icon: Send, color: 'text-blue-600', bg: 'bg-blue-50' },
  quote_sent: { label: 'Cotización enviada', icon: Send, color: 'text-amber-600', bg: 'bg-amber-50' },
  quote_accepted: { label: 'Cotización aceptada', icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  quote_declined: { label: 'Cotización declinada', icon: X, color: 'text-red-600', bg: 'bg-red-50' },
  payment_pending: { label: 'Pago pendiente', icon: CreditCard, color: 'text-amber-600', bg: 'bg-amber-50' },
  payment_completed: { label: 'Pagado', icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  documentation: { label: 'En documentación', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
  shipped: { label: 'En tránsito', icon: Truck, color: 'text-primary', bg: 'bg-primary-50' },
  delivered: { label: 'Entregado', icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  cancelled: { label: 'Cancelado', icon: X, color: 'text-red-600', bg: 'bg-red-50' },
};

const STATUS_ORDER = [
  'quote_requested', 'quote_sent', 'quote_accepted',
  'payment_pending', 'payment_completed',
  'documentation', 'shipped', 'delivered',
];

export default function OrderTimeline({ currentStatus, createdAt, paidAt, deliveredAt }) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  const isTerminal = currentStatus === 'cancelled' || currentStatus === 'delivered';

  const relevantStatuses = isTerminal
    ? STATUS_ORDER.filter(s => STATUS_ORDER.indexOf(s) <= currentIndex)
    : STATUS_ORDER.slice(0, currentIndex + 1);

  return (
    <div className="space-y-0">
      {relevantStatuses.map((status, i) => {
        const config = STATUS_CONFIG[status];
        const Icon = config.icon;
        const isActive = i === currentIndex && !isTerminal;
        const isPast = i < currentIndex || isTerminal;
        const isCancelled = currentStatus === 'cancelled';

        return (
          <div key={status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isCancelled && i === currentIndex ? 'bg-red-100 text-red-600' :
                isActive ? 'bg-primary text-white' :
                isPast ? 'bg-emerald-100 text-emerald-600' :
                'bg-stone-100 text-ink-muted'
              }`}>
                {isPast && !isCancelled ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              {i < relevantStatuses.length - 1 && (
                <div className={`w-0.5 h-8 ${isPast ? 'bg-emerald-200' : 'bg-stone-200'}`} />
              )}
            </div>
            <div className="pb-6">
              <p className={`text-sm font-medium ${
                isActive ? 'text-ink font-semibold' :
                isPast ? 'text-ink-muted' : 'text-ink-muted/60'
              }`}>
                {config.label}
              </p>
              <p className="text-xs text-ink-muted/60">
                {status === 'payment_completed' && paidAt ? `Pagado ${new Date(paidAt).toLocaleDateString('es-PE')}` :
                 status === 'delivered' && deliveredAt ? `Entregado ${new Date(deliveredAt).toLocaleDateString('es-PE')}` :
                 status === 'quote_requested' && createdAt ? new Date(createdAt).toLocaleDateString('es-PE') : ''}
              </p>
            </div>
          </div>
        );
      })}

      {currentStatus === 'cancelled' && (
        <div className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <X className="h-4 w-4" />
            </div>
          </div>
          <div className="pb-6">
            <p className="text-sm font-medium text-red-600">Cancelado</p>
          </div>
        </div>
      )}
    </div>
  );
}
