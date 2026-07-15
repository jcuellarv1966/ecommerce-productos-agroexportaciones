import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Package, Building2, X, ArrowLeft, Globe2 } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import BuyerAvatar from '../components/BuyerAvatar';
import { getInternationalBuyers } from '../backend/dashboardService';

export default function InternationalBuyersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data, error } = await getInternationalBuyers();
        if (error) throw error;
        setBuyers(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    if (!search) return buyers;
    const q = search.toLowerCase();
    return buyers.filter(b => {
      const interestsStr = Array.isArray(b.product_interests)
        ? b.product_interests.map(p => `${p.product} ${p.product_category}`).join(' ')
        : '';
      const hay = `${b.company_name} ${b.country || ''} ${interestsStr} ${b.full_name || ''} ${b.contact_email || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [buyers, search]);

  const countries = useMemo(() => {
    const set = new Set((buyers || []).map(b => b.country).filter(Boolean));
    return [...set].sort();
  }, [buyers]);

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <button onClick={() => navigate('/', { state: { scrollTo: 'dashboard-ancash' } })} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>
        <SectionHeader
          eyebrow="Compradores"
          title="Directorio de compradores internacionales"
          subtitle="Empresas importadoras de más de 15 países interesadas en productos agroexportables de Áncash. Contacta directamente para oportunidades comerciales."
        />

        <div className="mt-8 card p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por empresa, país, producto..."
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

        {loading ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse p-6">
                <div className="h-5 bg-stone-200 rounded w-3/4" />
                <div className="h-4 bg-stone-200 rounded w-1/2 mt-3" />
                <div className="h-4 bg-stone-200 rounded w-full mt-3" />
                <div className="h-4 bg-stone-200 rounded w-2/3 mt-2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 card p-6 text-center text-red-600">
            <p>Error al cargar compradores: {error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary mt-4">Reintentar</button>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-ink-muted">
              <span><span className="font-semibold text-ink">{filtered.length}</span> compradores</span>
              <span className="text-line">|</span>
              <span><span className="font-semibold text-ink">{countries.length}</span> países</span>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(b => (
                <div key={b.buyer_id} onClick={() => navigate(`/compradores-internacionales/${b.buyer_id}`)} className="card p-5 hover:shadow-medium hover:-translate-y-0.5 transition-all duration-200 block cursor-pointer">
                  <div className="flex items-start gap-3 mb-3">
                    <BuyerAvatar avatarUrl={b.avatar_url} name={b.company_name} className="w-10 h-10 rounded-lg text-sm" />
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-ink leading-tight">{b.company_name}</h3>
                      <div className="text-xs text-ink-soft flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3" /> {b.country || 'País no especificado'}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    {Array.isArray(b.product_interests) && b.product_interests.length > 0 && (
                      <div>
                        <div className="text-2xs uppercase tracking-wider text-ink-soft flex items-center gap-1 mb-1.5">
                          <Package className="h-3 w-3" /> Productos de interés
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {b.product_interests.map((p, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-md border border-primary-100">
                              {p.product}
                              {p.priority && <span className="text-primary-300 text-2xs">· {p.priority === 'high' ? 'Alta' : p.priority === 'medium' ? 'Media' : 'Baja'}</span>}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(b.full_name || b.contact_email) && (
                      <div>
                        <div className="text-2xs uppercase tracking-wider text-ink-soft flex items-center gap-1 mb-0.5">
                          <Building2 className="h-3 w-3" /> Contacto
                        </div>
                        <p className="text-ink-muted">
                          {b.full_name}{b.contact_email ? ` · ${b.contact_email}` : ''}
                        </p>
                      </div>
                    )}
                    {b.website && (
                      <a
                        href={b.website.startsWith('http') ? b.website : `https://${b.website}`}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                      >
                        <Globe2 className="h-3 w-3" /> {b.website.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                    {typeof b.total_inquiries === 'number' && (
                      <div className="text-2xs text-ink-soft pt-2 border-t border-line/50">
                        {b.total_inquiries} consulta{b.total_inquiries !== 1 ? 's' : ''} realizada{b.total_inquiries !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="card p-12 text-center mt-6">
                <Search className="h-10 w-10 text-ink-soft mx-auto mb-3" />
                <h3 className="font-display font-semibold text-xl text-ink mb-1">Sin resultados</h3>
                <p className="text-ink-muted text-sm">Pruebe con otro término de búsqueda.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
