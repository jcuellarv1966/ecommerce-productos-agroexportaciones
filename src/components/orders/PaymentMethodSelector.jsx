import { CreditCard, Building2, Globe } from 'lucide-react';

export default function PaymentMethodSelector({ selected, onChange, buyerCountry }) {
  const isInternational = buyerCountry && buyerCountry.toLowerCase() !== 'peru';

  const methods = [
    {
      id: 'stripe',
      title: 'Stripe',
      subtitle: 'Pago internacional en USD',
      description: 'Tarjetas de crédito/débito internacionales (Visa, Mastercard, Amex). Ideal para compradores fuera de Perú.',
      icon: Globe,
      recommended: isInternational,
      disabled: false,
    },
    {
      id: 'culqi',
      title: 'Culqi',
      subtitle: 'Pago nacional en PEN',
      description: 'Tarjetas de crédito/débito peruanas, Yape, PLIN y billeteras móviles. Solo para compradores en Perú.',
      icon: Building2,
      recommended: !isInternational,
      disabled: false,
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-ink">Método de pago</h3>
      {methods.map(m => {
        const Icon = m.icon;
        const isSelected = selected === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            disabled={m.disabled}
            className={`w-full text-left p-4 rounded-xl border-2 transition ${
              isSelected ? 'border-primary bg-primary-50' :
              m.disabled ? 'border-stone-200 bg-stone-50 opacity-50 cursor-not-allowed' :
              'border-stone-200 hover:border-stone-300 bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-white' : 'bg-stone-100 text-ink-muted'}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{m.title}</p>
                  {m.recommended && (
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                      Recomendado
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">{m.subtitle}</p>
                <p className="text-xs text-ink-muted/70 mt-1">{m.description}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
