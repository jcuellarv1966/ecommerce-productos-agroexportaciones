import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import { INCOTERMS } from '../../services/cartService';

export default function IncotermSelector({ value, onChange, compact = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selected = INCOTERMS.find(i => i.value === value) || INCOTERMS[2];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1.5 text-xs font-medium rounded-md border transition
          ${compact ? 'px-2 py-1' : 'px-3 py-1.5'}
          border-line hover:border-primary hover:text-primary bg-white`}
      >
        <span className="font-mono">{selected.value}</span>
        {!compact && <span className="text-ink-muted hidden sm:inline truncate max-w-[120px]">{selected.desc}</span>}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-72 bg-white border border-line rounded-lg shadow-pop z-50 py-1 animate-slide-down">
          {INCOTERMS.map(term => (
            <button
              key={term.value}
              type="button"
              onClick={() => { onChange(term.value); setOpen(false); }}
              className={`w-full text-left px-3 py-2 hover:bg-primary-50 transition flex items-start gap-2
                ${value === term.value ? 'bg-primary-50 text-primary' : 'text-ink'}`}
            >
              <span className="font-mono font-semibold text-xs mt-0.5 w-8 shrink-0">{term.value}</span>
              <div>
                <div className="text-xs font-medium">{term.label}</div>
                <div className="text-xs text-ink-muted">{term.desc}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
