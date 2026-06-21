import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Globe2, CalendarRange, MapPin, Building, Tag, Phone } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { formatDate } from '../utils/format';
import { getEventBySlug } from '../backend';

export default function EventDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchEvent() {
      try {
        setLoading(true);
        const result = await getEventBySlug(slug);

        if (result.data) {
          setEvent(result.data);
        } else {
          setError('Evento no encontrado');
        }
      } catch (err) {
        console.error('Error al cargar la feria:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchEvent();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        <p className="mt-4 text-ink-muted">Cargando detalles de la feria...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container-page py-20 text-center min-h-[50vh] flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-danger mb-4 opacity-80" />
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Feria no encontrada</h1>
        <p className="text-ink-muted mb-6">No pudimos encontrar la información de este evento.</p>
        <Link to="/" className="btn-primary">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in pb-16">
      <article className="container-page py-8 md:py-12 max-w-4xl">
        <button onClick={() => navigate('/about#eventos')} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>

        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted mb-4">
          {event.featured && <span className="badge-secondary bg-secondary/10 text-secondary border-secondary/20">Evento Destacado</span>}
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <Globe2 className="h-4 w-4" /> {event.country}
          </span>
        </div>

        <h1 className="font-display font-bold text-3xl md:text-5xl text-ink text-balance leading-tight mb-6">
          {event.name}
        </h1>

        <div className="aspect-[21/9] rounded-2xl overflow-hidden mb-10 bg-stone-100 shadow-soft">
          <SafeImage
            src={event.image}
            fallback={event.fallback}
            alt={event.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div className="prose prose-stone max-w-none text-ink leading-relaxed">
              <h2 className="font-display font-bold text-2xl text-ink mb-4">Acerca de la Feria</h2>
              {event.description ? (
                <p>{event.description}</p>
              ) : (
                <p>
                  <strong>{event.name}</strong> es un evento clave en el sector de{' '}
                  <em>{event.sector?.toLowerCase() || 'agroexportación'}</em>.
                  Reúne a los principales actores de la cadena de valor: productores, exportadores,
                  compradores y proveedores de tecnología. Una oportunidad única para establecer
                  contactos comerciales, conocer las últimas tendencias del mercado y promover los
                  productos peruanos de alta calidad.
                </p>
              )}
              <p>
                La plataforma <strong>AgroAncash</strong> fomenta la participación en estos espacios globales para acercar
                a los productores de nuestros valles directamente a los importadores internacionales, promoviendo un comercio
                justo, transparente y trazable.
              </p>
            </div>
          </div>

          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl p-6 border border-line shadow-sm space-y-6 sticky top-24">
              <h3 className="font-display font-bold text-lg text-ink border-b border-line pb-3">Detalles del Evento</h3>
              
              <div className="flex items-start gap-3">
                <CalendarRange className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Fecha</div>
                  <div className="text-sm font-medium text-ink mt-0.5">
                    {formatDate(event.date)}
                    {(event.end_date || event.endDate) && ` - ${formatDate(event.end_date || event.endDate)}`}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Ubicación</div>
                  <div className="text-sm font-medium text-ink mt-0.5 leading-snug">
                    {event.location}
                    <div className="text-ink-muted mt-1">{event.country}</div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Organizador</div>
                  <div className="text-sm font-medium text-ink mt-0.5 leading-snug">
                    {event.organizer || 'No especificado'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Tag className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Sector</div>
                  <div className="text-sm font-medium text-ink mt-0.5 leading-snug">
                    {event.sector || 'General'}
                  </div>
                </div>
              </div>

              {event.contact && (
                <div className="flex items-start gap-3 border-t border-line pt-4">
                  <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Contacto</div>
                    <div className="text-sm font-medium text-ink mt-0.5">
                      {event.contact}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
