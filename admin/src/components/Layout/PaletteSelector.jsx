import { useTheme } from '../../context/ThemeContext';
import { Check } from 'lucide-react';

export default function PaletteSelector({ onClose }) {
  const { palettes, paletteKey, setPalette } = useTheme();

  return (
    <div className="admin-modal" onClick={onClose}>
      <div className="admin-modal-backdrop" />
      <div
        className="admin-modal-content !max-w-sm animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h3 className="text-lg font-display font-semibold text-ink mb-1">Personalizar colores</h3>
          <p className="text-sm text-ink-muted mb-6">Elige la paleta de colores para la interfaz</p>

          <div className="grid grid-cols-2 gap-3">
            {Object.entries(palettes).map(([key, p]) => {
              const isActive = key === paletteKey;
              return (
                <button
                  key={key}
                  onClick={() => setPalette(key)}
                  className={`relative flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                    isActive
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary-300 hover:bg-bg-subtle'
                  }`}
                >
                  <div className="flex -space-x-1">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: p.primary }}
                    />
                    <div
                      className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: p.accent }}
                    />
                  </div>
                  <span className="text-sm font-medium text-ink">{p.label}</span>
                  {isActive && (
                    <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-border px-6 py-4 flex justify-end">
          <button onClick={onClose} className="admin-btn-primary !py-2 !px-5">
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
