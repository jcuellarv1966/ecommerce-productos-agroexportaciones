import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X } from 'lucide-react';
import QuoteModal from './QuoteModal';

const HIDDEN_ROUTES = ['/cart', '/checkout', '/payment', '/login'];

export default function FloatingCTA() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (HIDDEN_ROUTES.some(r => location.pathname.startsWith(r))) {
      setShow(false);
      return;
    }

    const onScroll = () => {
      if (dismissed) return;
      setShow(window.scrollY > 300);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname, dismissed]);

  useEffect(() => {
    setDismissed(false);
  }, [location.pathname]);

  if (!show || dismissed) return null;

  return (
    <>
      {/* Mobile: full-width bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden z-50 p-3 bg-white/95 backdrop-blur border-t border-line shadow-pop animate-slide-up-fade">
        <button
          onClick={() => setQuoteOpen(true)}
          className="w-full btn-primary btn-lg justify-center gap-2"
        >
          <MessageSquare className="h-5 w-5" />
          Solicitar Cotización
        </button>
      </div>

      {/* Desktop: FAB */}
      <div className="hidden lg:block fixed bottom-6 right-6 z-50 animate-scale-in">
        <div className="relative group">
          <button
            onClick={() => setQuoteOpen(true)}
            className="w-14 h-14 rounded-full bg-primary text-white shadow-pop hover:bg-primary-600 transition-all duration-200 flex items-center justify-center hover:scale-110"
            aria-label="Solicitar cotización"
          >
            <MessageSquare className="h-6 w-6" />
          </button>
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink text-white text-xs font-medium px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition pointer-events-none">
            Solicitar Cotización
          </span>
          <button
            onClick={() => setDismissed(true)}
            className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-stone-400 text-white text-xs flex items-center justify-center hover:bg-stone-600 transition opacity-0 group-hover:opacity-100"
            aria-label="Ocultar"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
