import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Building2, MapPin, Package, Mail, Phone,
  Calendar, BadgeCheck, Globe2, MessageSquare, ChevronRight,
  AlertCircle, Hash
} from 'lucide-react';
import { getInternationalBuyerById } from '../backend/dashboardService';
import BuyerAvatar from '../components/BuyerAvatar';

const STATUS_MAP = {
  pending: { label: 'Pendiente', class: 'bg-warning/10 text-warning border border-warning/20' },
  quoted: { label: 'Cotizado', class: 'bg-primary/10 text-primary border border-primary/20' },
  closed: { label: 'Cerrado', class: 'bg-success/10 text-success border border-success/20' },
  rejected: { label: 'Rechazado', class: 'bg-danger/10 text-danger border border-danger/20' },
};

export default function InternationalBuyerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [buyer, setBuyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBuyer() {
      try {
        setLoading(true);
        const { data, error } = await getInternationalBuyerById(id);
        if (error) throw error;
        if (!data) throw new Error('Comprador no encontrado');
        setBuyer(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchBuyer();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-cream min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
          <p className="mt-4 text-ink-muted">Cargando perfil del comprador...</p>
        </div>
      </div>
    );
  }

  if (error || !buyer) {
    return (
      <div className="bg-cream min-h-[50vh] flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-danger mx-auto mb-4 opacity-80" />
          <h1 className="text-2xl font-display font-bold text-ink mb-2">Comprador no encontrado</h1>
          <p className="text-ink-muted mb-6">{error || 'No pudimos encontrar este comprador.'}</p>
          <Link to="/compradores-internacionales" className="btn-primary">Volver al directorio</Link>
        </div>
      </div>
    );
  }

  const interests = buyer.product_interests || [];
  const inquiries = buyer.inquiries || [];

  return (
    <div className="bg-cream animate-fade-in pb-16">
      <div className="container-page py-8 md:py-12 max-w-5xl">
        <button
          onClick={() => navigate('/compradores-internacionales')}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a compradores internacionales
        </button>

        <div className="bg-white rounded-2xl border border-line shadow-soft p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <BuyerAvatar avatarUrl={buyer.avatar_url} name={buyer.company_name} className="w-16 h-16 rounded-xl text-2xl" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl md:text-3xl text-ink leading-tight">
                    {buyer.company_name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" /> {buyer.country}
                    </span>
                    {buyer.is_verified && (
                      <span className="inline-flex items-center gap-1.5 text-success">
                        <BadgeCheck className="h-4 w-4" /> Verificado
                      </span>
                    )}
                    {buyer.created_at && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" /> Miembro desde{' '}
                        {new Date(buyer.created_at).toLocaleDateString('es-PE', { year: 'numeric', month: 'long' })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                {buyer.full_name && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-50 text-ink-muted rounded-lg text-sm">
                    <Building2 className="h-4 w-4" /> Contacto: {buyer.full_name}
                  </span>
                )}
              </div>
            </div>
          </div>

          {buyer.bio && (
            <div className="mt-6 pt-6 border-t border-line">
              <h2 className="font-display font-semibold text-lg text-ink mb-2">Acerca de</h2>
              <p className="text-ink-muted leading-relaxed whitespace-pre-line">{buyer.bio}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl border border-line shadow-soft p-6">
              <h3 className="font-display font-bold text-lg text-ink border-b border-line pb-3">Resumen</h3>
              <div className="space-y-4 mt-4">
                <div className="flex items-start gap-3">
                  <Package className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Productos</div>
                    <div className="text-sm font-medium text-ink mt-0.5">
                      {interests.length} producto{interests.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Consultas</div>
                    <div className="text-sm font-medium text-ink mt-0.5">
                      {buyer.total_inquiries} consulta{buyer.total_inquiries !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">País</div>
                    <div className="text-sm font-medium text-ink mt-0.5">{buyer.country}</div>
                  </div>
                </div>
              </div>
            </div>

            {interests.length > 0 && (
              <div className="bg-white rounded-2xl border border-line shadow-soft p-6">
                <h2 className="font-display font-bold text-lg text-ink mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" /> Productos de interés
                </h2>
                <div className="space-y-4">
                  {interests.map((p, i) => (
                    <div key={i} className="flex items-start justify-between gap-4 p-3 bg-cream rounded-xl">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">{p.product}</div>
                        <div className="text-xs text-ink-muted mt-0.5 capitalize">{p.product_category}</div>
                        {p.notes && (
                          <p className="text-xs text-ink-soft mt-1 leading-relaxed">{p.notes}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {p.estimated_quantity && (
                          <div className="text-sm font-semibold text-primary">
                            {p.estimated_quantity.toLocaleString()} kg
                          </div>
                        )}
                        {p.priority && (
                          <div className="text-2xs text-ink-soft mt-0.5">
                            Prioridad: {p.priority === 'high' ? 'Alta' : p.priority === 'medium' ? 'Media' : 'Baja'}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {inquiries.length > 0 && (
              <div className="bg-white rounded-2xl border border-line shadow-soft p-6">
                <h2 className="font-display font-bold text-lg text-ink mb-4 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" /> Consultas realizadas
                </h2>
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="border border-line rounded-xl p-4 hover:bg-cream/50 transition-colors">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            {inq.product_name && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-xs rounded-md">
                                {inq.product_name}
                              </span>
                            )}
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-medium ${(STATUS_MAP[inq.status] || STATUS_MAP.pending).class}`}>
                              {(STATUS_MAP[inq.status] || STATUS_MAP.pending).label}
                            </span>
                          </div>
                          <div className="text-2xs text-ink-soft mt-1">
                            {inq.created_at && new Date(inq.created_at).toLocaleDateString('es-PE', {
                              year: 'numeric', month: 'short', day: 'numeric'
                            })}
                          </div>
                        </div>
                        <div className="text-right shrink-0 text-xs text-ink-muted">
                          {inq.quantity_kg && (
                            <span>{inq.quantity_kg.toLocaleString()} kg</span>
                          )}
                          {inq.destination && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Globe2 className="h-3 w-3" /> {inq.destination}
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-ink-muted leading-relaxed line-clamp-2">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl border border-line shadow-soft p-6 sticky top-24">
              <h3 className="font-display font-bold text-lg text-ink border-b border-line pb-3">Datos de la empresa</h3>
              <div className="space-y-4 mt-4">
                {buyer.ruc && (
                  <div className="flex items-start gap-3">
                    <Hash className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Número fiscal</div>
                      <div className="text-sm font-medium text-ink mt-0.5">{buyer.ruc}</div>
                    </div>
                  </div>
                )}
                {buyer.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Dirección</div>
                      <div className="text-sm font-medium text-ink mt-0.5 leading-relaxed">{buyer.address}</div>
                    </div>
                  </div>
                )}
                {buyer.website && (
                  <div className="flex items-start gap-3">
                    <Globe2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Sitio web</div>
                      <a
                        href={buyer.website.startsWith('http') ? buyer.website : `https://${buyer.website}`}
                        target="_blank" rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline break-all mt-0.5 block"
                      >
                        {buyer.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                )}
                {buyer.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Teléfono</div>
                      <a href={`tel:${buyer.phone}`} className="text-sm font-medium text-ink mt-0.5 hover:text-primary hover:underline block">
                        {buyer.phone}
                      </a>
                    </div>
                  </div>
                )}
                {buyer.contact_email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft font-semibold">Correo</div>
                      <a href={`mailto:${buyer.contact_email}`} className="text-sm font-medium text-ink mt-0.5 hover:text-primary hover:underline break-all block">
                        {buyer.contact_email}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
