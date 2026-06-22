import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

export default function Combobox({ options, value, onChange, placeholder = 'Seleccionar...', labelKey = 'label', valueKey = 'value', searchPlaceholder = 'Buscar...' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = options.find((o) => (typeof o === 'object' ? o[valueKey] : o) === value);

  const filtered = options.filter((o) => {
    const label = typeof o === 'object' ? o[labelKey] : String(o);
    return label.toLowerCase().includes(search.toLowerCase());
  });

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [search]);

  const handleKeyDown = (e) => {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      selectOption(filtered[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
    }
  };

  function selectOption(option) {
    const val = typeof option === 'object' ? option[valueKey] : option;
    onChange(val);
    setIsOpen(false);
    setSearch('');
  }

  function handleClear(e) {
    e.stopPropagation();
    onChange('');
  }

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`admin-input text-sm flex items-center gap-2 cursor-pointer ${isOpen ? 'ring-2 ring-primary/20 border-primary' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedOption ? (
          <span className="flex-1 truncate">
            {typeof selectedOption === 'object' ? selectedOption[labelKey] : String(selectedOption)}
          </span>
        ) : (
          <span className="flex-1 text-ink-muted">{placeholder}</span>
        )}
        {value && (
          <button onClick={handleClear} className="text-ink-muted hover:text-ink transition-colors flex-shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <ChevronDown className={`w-4 h-4 text-ink-muted flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-card border border-border/50 z-50 overflow-hidden animate-fade-in">
          <div className="p-2 border-b border-border/50">
            <div className="flex items-center gap-2 bg-bg-subtle rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-ink-soft flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className="bg-transparent text-sm outline-none w-full placeholder:text-ink-soft"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-ink-muted">
                No se encontraron resultados
              </div>
            ) : (
              filtered.map((option, idx) => {
                const label = typeof option === 'object' ? option[labelKey] : String(option);
                const optValue = typeof option === 'object' ? option[valueKey] : option;
                const isSelected = optValue === value;
                const isDisabled = option.disabled;
                const hint = option.hint;
                return (
                  <div
                    key={optValue}
                    onClick={() => !isDisabled && selectOption(option)}
                    onMouseEnter={() => !isDisabled && setHighlightedIndex(idx)}
                    className={`px-4 py-2.5 text-sm flex items-center justify-between transition-colors ${
                      isDisabled
                        ? 'cursor-not-allowed opacity-50'
                        : `cursor-pointer ${highlightedIndex === idx ? 'bg-primary/5' : ''} ${isSelected ? 'bg-primary/10 text-primary font-medium' : 'text-ink'}`
                    }`}
                    title={isDisabled ? hint || 'Opción no disponible' : ''}
                  >
                    <div className="flex flex-col min-w-0">
                      <span>{label}</span>
                      {hint && <span className="text-xs text-ink-muted truncate">{hint}</span>}
                    </div>
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 ml-2" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
