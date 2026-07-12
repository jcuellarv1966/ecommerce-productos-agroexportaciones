import { useState } from 'react';
import { CheckCircle, XCircle, Clock, User, DollarSign, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../utils/format';

export default function QuoteCard({ quote, isBuyer, onAccept, onDecline, loading }) {
  const [actionLoading, setActionLoading] = useState(null);

  const handleAction = async (action) => {
    setActionLoading(action);
    try {
      if (action === 'accept') await onAccept?.(quote.id);
      else await onDecline?.(quote.id);
    } catch (err) {
      toast.error('Error al procesar la acción');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="card p-4 border border-stone-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold text-ink">{quote.producers?.farm_name || 'Productor'}</p>
            <p className="text-xs text-ink-muted">Cotización</p>
          </div>
        </div>
        <span className={`badge ${
          quote.status === 'accepted' ? 'badge-primary' :
          quote.status === 'declined' ? 'bg-red-100 text-red-700' :
          'bg-amber-50 text-amber-700'
        }`}>
          {quote.status === 'pending' ? 'Pendiente' :
           quote.status === 'accepted' ? 'Aceptada' : 'Rechazada'}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <DollarSign className="h-4 w-4 text-ink-muted" />
          <span className="font-semibold text-ink">{formatCurrency(quote.amount_usd)}</span>
        </div>
        {quote.valid_until && (
          <div className="flex items-center gap-2 text-sm text-ink-muted">
            <Calendar className="h-4 w-4" />
            <span>Válido hasta: {formatDate(quote.valid_until)}</span>
          </div>
        )}
        {quote.responded_at && (
          <div className="flex items-center gap-2 text-sm text-ink-muted">
            <Clock className="h-4 w-4" />
            <span>Respondido: {formatDate(quote.responded_at)}</span>
          </div>
        )}
      </div>

      {quote.notes && (
        <div className="mb-4 p-3 bg-stone-50 rounded-lg">
          <p className="text-xs text-ink-muted mb-1">Notas:</p>
          <p className="text-sm text-ink">{quote.notes}</p>
        </div>
      )}

      {isBuyer && quote.status === 'pending' && (
        <div className="flex gap-2">
          <button
            onClick={() => handleAction('accept')}
            disabled={actionLoading}
            className="btn-primary flex-1 flex items-center justify-center gap-1 text-sm"
          >
            {actionLoading === 'accept' ? 'Aceptando...' : <>
              <CheckCircle className="h-4 w-4" /> Aceptar
            </>}
          </button>
          <button
            onClick={() => handleAction('decline')}
            disabled={actionLoading}
            className="btn-secondary flex-1 flex items-center justify-center gap-1 text-sm text-red-600 border-red-200 hover:bg-red-50"
          >
            {actionLoading === 'decline' ? 'Rechazando...' : <>
              <XCircle className="h-4 w-4" /> Rechazar
            </>}
          </button>
        </div>
      )}
    </div>
  );
}
