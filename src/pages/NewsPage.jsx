import { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import NewsCard from '../components/NewsCard';
import { getNews } from '../backend';

const CATEGORIES = ['Todos', 'Mercado', 'Regulación', 'Eventos', 'Certificación', 'Calidad', 'Informe'];

export default function NewsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [news, setNews] = useState([]);

  useEffect(() => {
    getNews(false, 50).then(({ data }) => {
      if (data) setNews(data);
    });
  }, []);

  const filtered = useMemo(() => news.filter(n => {
    if (category !== 'Todos' && n.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${n.title} ${n.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), [search, category, news]);

  const featured = filtered.find(n => n.featured);
  const rest = filtered.filter(n => n.id !== featured?.id);

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <SectionHeader
          eyebrow="Sala de prensa"
          title="Noticias y análisis del sector"
          subtitle="Cobertura semanal de regulación, mercados, casos de éxito y eventos del ecosistema agroexportador de Ancash."
        />

        <div className="mt-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar noticias..."
              className="input pl-10"
            />
          </div>
        </div>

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

        <div className="mt-6 text-sm text-ink-muted">
          <span className="font-semibold text-ink">{filtered.length}</span> artículos
        </div>

        {featured && (
          <div className="mt-6">
            <NewsCard news={featured} variant="featured" />
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rest.map(n => <NewsCard key={n.id} news={n} />)}
        </div>

        {filtered.length === 0 && (
          <div className="card p-12 text-center mt-6">
            <Search className="h-10 w-10 text-ink-soft mx-auto mb-3" />
            <h3 className="font-display font-semibold text-xl text-ink mb-1">Sin resultados</h3>
            <p className="text-ink-muted text-sm">Pruebe con otros términos.</p>
          </div>
        )}
      </div>
    </div>
  );
}
