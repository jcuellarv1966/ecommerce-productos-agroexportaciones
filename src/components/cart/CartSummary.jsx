import { ShoppingCart, ArrowRight, Truck, Shield, FileText } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { groupItemsByProducer, INCOTERMS } from '../../services/cartService';

export default function CartSummary({ onCheckout }) {
  const { items, totalUsd } = useCart();
  const groups = groupItemsByProducer(items);
  const producerCount = groups.length;

  const defaultIncoterm = items[0]?.incoterm || 'FOB';
  const incotermInfo = INCOTERMS.find(i => i.value === defaultIncoterm);

  return (
    <div className="bg-white rounded-xl border border-line/60 p-5 sticky top-24">
      <h3 className="font-display text-lg font-semibold text-ink mb-4 flex items-center gap-2">
        <ShoppingCart className="h-5 w-5 text-primary" />
        Resumen del Pedido
      </h3>

      <div className="space-y-3 mb-5">
        <div className="flex justify-between text-sm">
          <span className="text-ink-muted">Productos</span>
          <span className="font-medium text-ink">{items.length} items</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink-muted">Productores</span>
          <span className="font-medium text-ink">{producerCount} {producerCount === 1 ? 'productor' : 'productores'}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink-muted">Peso total</span>
          <span className="font-medium text-ink">{items.reduce((s, i) => s + i.quantity_kg, 0).toLocaleString('es-PE')} kg</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink-muted">Incoterm</span>
          <span className="font-mono font-medium text-ink">{defaultIncoterm}</span>
        </div>
      </div>

      <div className="border-t border-line/60 pt-4 mb-5">
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-ink-muted">Subtotal (FOB)</span>
          <span className="font-mono font-bold text-xl text-ink">{formatCurrency(totalUsd)}</span>
        </div>
        <p className="text-xs text-ink-soft mt-1">
          Flete, seguro e impuestos se calculan según Incoterm seleccionado
        </p>
      </div>

      <div className="space-y-2 mb-5">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Truck className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Flete internacional según destino</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Seguro marítimo (si aplica CIF/CIP)</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Documentos de exportación incluidos</span>
        </div>
      </div>

      <button
        onClick={onCheckout}
        disabled={items.length === 0}
        className="w-full btn-primary justify-center gap-2 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Solicitar Cotización
        <ArrowRight className="h-4 w-4" />
      </button>

      <p className="text-xs text-ink-soft text-center mt-3">
        El productor responderá con precio final y fecha de entrega
      </p>
    </div>
  );
}
