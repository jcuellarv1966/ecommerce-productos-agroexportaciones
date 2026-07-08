import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Target, BarChart3, Globe2, Calendar, CheckCircle2, Building2, Users } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { getPartnershipBySlug } from '../backend';

export default function AlianzaDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [alianza, setAlianza] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAlianza() {
      try {
        setLoading(true);
        const result = await getPartnershipBySlug(slug);

        if (result.data) {
          setAlianza(result.data);
        } else {
          setError('Alianza no encontrada');
        }
      } catch (err) {
        console.error('Error al cargar la alianza:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchAlianza();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        <p className="mt-4 text-ink-muted">Cargando detalle de la alianza...</p>
      </div>
    );
  }

  if (error || !alianza) {
    return (
      <div className="container-page py-20 text-center min-h-[50vh] flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-danger mb-4 opacity-80" />
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Alianza no encontrada</h1>
        <p className="text-ink-muted mb-6">No pudimos encontrar la información de esta alianza comercial.</p>
        <Link to="/quotes#alianzas" className="btn-primary">Volver</Link>
      </div>
    );
  }

  const objectives = alianza.objectives || [];
  const metrics = alianza.impact_metrics || [];

  return (
    <div className="bg-cream animate-fade-in pb-16">
      <article className="container-page py-8 md:py-12 max-w-5xl">
        <button onClick={() => navigate('/quotes#alianzas')} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>

        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted mb-4">
          {alianza.status && (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              alianza.status === 'Activo'
                ? 'bg-success/10 text-success border border-success/20'
                : alianza.status === 'En progreso'
                  ? 'bg-warning/10 text-warning border border-warning/20'
                  : 'bg-ink-soft/10 text-ink-soft border border-ink-soft/20'
            }`}>
              <CheckCircle2 className="h-3 w-3" /> {alianza.status}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <Calendar className="h-4 w-4" /> {alianza.year}
          </span>
        </div>

        <h1 className="font-display font-bold text-3xl md:text-5xl text-ink text-balance leading-tight mb-2">
          {alianza.project}
        </h1>

        <p className="text-lg text-ink-muted mb-8">
          <Building2 className="h-4 w-4 inline-block mr-1.5" />
          {alianza.name}
        </p>

        <div className="aspect-[21/9] rounded-2xl overflow-hidden mb-10 bg-stone-100 shadow-soft">
          <SafeImage
            src={alianza.image_url}
            alt={alianza.project}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {alianza.description && (
              <div className="prose prose-stone max-w-none text-ink leading-relaxed">
                <h2 className="font-display font-bold text-2xl text-ink mb-4">Acerca de la Alianza</h2>
                <p className="text-ink leading-relaxed whitespace-pre-line">{alianza.description}</p>
              </div>
            )}

            {objectives.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-line shadow-sm">
                <h3 className="font-display font-bold text-lg text-ink mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> Objetivos estratégicos
                </h3>
                <ul className="space-y-3">
                  {objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-ink">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-line shadow-sm sticky top-24">
              <h3 className="font-display font-bold text-lg text-ink border-b border-line pb-3 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" /> Impacto
              </h3>

              <div className="space-y-4 mt-4">
                <div className="flex items-start gap-3">
                  <Globe2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Alcance</div>
                    <div className="text-sm font-medium text-ink mt-0.5">{alianza.scope}</div>
                  </div>
                </div>

                {metrics.length > 0 && (
                  <div className="border-t border-line pt-4">
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold mb-3 flex items-center gap-1.5">
                      <Users className="h-3 w-3" /> Indicadores clave
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {metrics.map((m, i) => (
                        <div key={i} className="bg-cream rounded-xl p-3 text-center">
                          <div className="text-lg font-bold text-primary">{m.value}</div>
                          <div className="text-2xs text-ink-muted mt-0.5">{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
