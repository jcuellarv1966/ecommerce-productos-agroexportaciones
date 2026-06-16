import { X } from 'lucide-react';

export default function CRUDModal({ isOpen, onClose, title, children, onSubmit, submitLabel = 'Guardar', loading = false }) {
  if (!isOpen) return null;
  
  // Prevent closing when clicking inside the modal content
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div 
        className="relative bg-white rounded-2xl shadow-modal w-full max-w-lg max-h-[90vh] overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50 bg-white/95 backdrop-blur-sm sticky top-0 z-10">
          <h3 className="text-lg font-display font-bold text-ink truncate pr-4">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-bg-subtle text-ink-muted hover:text-ink transition-all flex-shrink-0"
            disabled={loading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <form onSubmit={onSubmit} className="space-y-5">
            {children}
            
            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-border/50 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="admin-btn-ghost px-5 py-2.5"
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="admin-btn-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  submitLabel
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}