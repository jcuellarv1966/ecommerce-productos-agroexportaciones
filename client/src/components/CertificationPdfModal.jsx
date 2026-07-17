import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';

export default function CertificationPdfModal({ certification, onClose }) {
  const { name, pdfUrl, logoUrl } = certification || {};

  useEffect(() => {
    if (!certification) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [certification, onClose]);

  if (!certification) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Certificado ${name}`}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-line">
          <div className="flex items-center gap-3 min-w-0">
            {logoUrl && (
              <img src={logoUrl} alt="" className="h-7 w-7 object-contain shrink-0" />
            )}
            <h3 className="font-display font-semibold text-ink truncate">{name}</h3>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline inline-flex items-center gap-1"
            >
              <ExternalLink className="h-4 w-4" /> Abrir en pestaña
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-surface-alt text-ink-soft"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <iframe
          src={pdfUrl}
          title={`Certificado ${name}`}
          className="flex-1 w-full border-0"
        />
      </div>
    </div>
  );
}
