import { useState, useMemo, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import NewsCard from '../components/NewsCard';
import { getNews } from '../backend';

const CATEGORIES = ['Todos', 'Mercado', 'Regulación', 'Eventos', 'Certificación', 'Calidad', 'Informe'];
const PAGE_SIZE = 12; // 4 filas × 3 columnas

export default function NewsPage() {
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('Todos');
  const [news, setNews]           = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    getNews(false, 100).then(({ data }) => {
      if (data) setNews(data);
    });
  }, []);

  // Resetear página al cambiar filtros
  useEffect(() => { setCurrentPage(1); }, [search, category]);

  const filtered = useMemo(() => news.filter(n => {
    if (category !== 'Todos' && n.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${n.title} ${n.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), [search, category, news]);

  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated   = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <SectionHeader
          eyebrow="Sala de prensa"
          title="Noticias y análisis del sector"
          subtitle="Cobertura semanal de regulación, mercados, casos de éxito y eventos del ecosistema agroexportador de Ancash."
        />

        {/* Buscador */}
        <div className="mt-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar noticias..."
              className="input pl-10 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink transition-colors"
                title="Borrar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filtros de categoría */}
        <div className="mt-5 flex gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                category === c ? 'bg-primary text-white shadow-sm' : 'bg-white text-ink-muted hover:bg-primary-50 border border-line'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Contador */}
        <div className="mt-6 text-sm text-ink-muted">
          <span className="font-semibold text-ink">{filtered.length}</span> artículos
        </div>

        {/* Sin resultados */}
        {filtered.length === 0 && (
          <div className="card p-12 text-center mt-6">
            <Search className="h-10 w-10 text-ink-soft mx-auto mb-3" />
            <h3 className="font-display font-semibold text-xl text-ink mb-1">Sin resultados</h3>
            <p className="text-ink-muted text-sm">Pruebe con otros términos.</p>
          </div>
        )}

        {/* Cuadrícula 4 filas × 3 columnas */}
        {paginated.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {paginated.map(n => <NewsCard key={n.id} news={n} />)}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-between">
            <p className="text-sm text-ink-muted">
              Página <span className="font-semibold text-ink">{currentPage}</span> de{' '}
              <span className="font-semibold text-ink">{totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn-outline btn-sm p-2 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-9 h-9 text-sm rounded-lg font-medium transition-colors ${
                    p === currentPage
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-white border border-line text-ink-muted hover:border-primary hover:text-primary'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn-outline btn-sm p-2 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
