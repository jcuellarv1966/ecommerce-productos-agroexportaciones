import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useInView } from '../hooks/useInView';
import {
  Sprout, Target, Eye, Heart, Award,
  ArrowRight, ShieldCheck, Leaf, MapPinned,
  TrendingUp, Truck, Ship, Globe2, Users, Building2, Sparkles, ArrowUpRight
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import SafeImage from '../components/SafeImage';
import { formatDate } from '../utils/format';
import { getEvents, getDocuments, getTeamMembers, getStats } from '../backend';

const VALUES = [
  { icon: ShieldCheck, title: 'Transparencia', desc: 'Información clara y trazable en cada operación B2B.' },
  { icon: Leaf, title: 'Sostenibilidad', desc: 'Promovemos prácticas agrícolas regenerativas y comercio justo.' },
  { icon: Award, title: 'Excelencia', desc: 'Estándares internacionales de calidad en cada embarque.' },
  { icon: Heart, title: 'Comunidad', desc: 'El éxito de los productores es nuestro éxito.' },
];

const MILESTONES = [
  { year: '1999', title: 'ProHass', icon: Sprout, desc: 'Productores peruanos crean ProHass para consolidar la oferta de palta Hass con estándares de exportación.' },
  { year: '2013', title: 'ProArándanos', icon: Sparkles, desc: 'Nace ProArándanos como asociación gremial del arándano, que en 2026 es top 3 mundial de exportación.' },
  { year: '2014', title: 'PURIFOR · Valle Fortaleza', icon: Users, desc: 'Cooperativa ancashina inicia con 92 familias socias y certificación Global GAP, con apoyo de Antamina y Cedepas Norte.' },
  { year: '2018', title: 'Fundación de AgroAncash', icon: Building2, desc: 'Lanzamos la plataforma con 12 productores fundadores del Valle del Santa.' },
  { year: '2020', title: 'Primera exportación UE', icon: Truck, desc: 'Primer embarque de palta Hass a Países Bajos (47.17% del destino palta).' },
  { year: '2024', title: 'Puerto Chancay', icon: Ship, desc: 'Inauguración del Puerto Chancay como nuevo eje logístico hacia China y Asia-Pacífico.' },
  { year: '2026', title: '186 productores · Expoalimentaria', icon: Globe2, desc: 'USD 487M exportados YTD. Ancash tendrá pabellón regional en Expoalimentaria 2026 (Jockey, 23-25 sept).' },
];

// Gráfico de crecimiento de productores (para la cabecera de la sección)
const GROWTH = [
  { year: '2018', value: 12, label: 'Fundación' },
  { year: '2020', value: 58, label: 'Primera UE' },
  { year: '2024', value: 134, label: 'Chancay' },
  { year: '2026', value: 186, label: 'Hoy' },
];

export default function AboutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [team, setTeam] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [growthRef, growthInView] = useInView({ threshold: 0.3 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Los servicios usan datos mock como fallback si Supabase no tiene las tablas
        const [eventsResult, documentsResult, teamResult, statsResult] = await Promise.all([
          getEvents(),
          getDocuments(),
          getTeamMembers(),
          getStats(),
        ]);

        setEvents(eventsResult.data || []);
        setDocuments(documentsResult.data || []);
        setTeam(teamResult.data || []);
        setStats(statsResult.data || []);
    } catch (err) {
      setError(err.message || 'Error al cargar datos');
    } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (location.hash && !loading) {
      const timer = setTimeout(() => {
        const el = document.getElementById(location.hash.slice(1));
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 40;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.hash, loading]);

  if (loading) {
    return (
      <div className="bg-cream animate-fade-in">
        <section className="bg-gradient-to-br from-primary-800 via-primary to-primary-700 text-white">
          <div className="container-page py-14 md:py-20">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium backdrop-blur mb-5">
                <Sprout className="h-3.5 w-3.5 text-secondary-light" /> Quiénes somos
              </span>
              <h1 className="font-display font-bold text-4xl md:text-5xl text-balance leading-tight text-white">
                Cargando...
              </h1>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-800 via-primary to-primary-700 text-white">
        <div className="container-page py-14 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium backdrop-blur mb-5">
              <Sprout className="h-3.5 w-3.5 text-secondary-light" /> Quiénes somos
            </span>
            <h1 className="font-display font-bold text-4xl md:text-5xl text-balance leading-tight text-white">
              Conectamos los valles de Ancash con el mundo
            </h1>
            <p className="mt-5 text-lg text-white/80 text-balance leading-relaxed">
              Somos la primera plataforma B2B de cotización y comercialización agrícola especializada en los valles de Ancash. Facilitamos el comercio directo entre productores certificados e importadores globales, con transparencia, trazabilidad y soporte logístico integral.
            </p>
          </div>
        </div>
      </section>

      {/* Misión / Visión */}
      <section className="py-8 md:py-12">
        <div className="container-page grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-8">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary flex items-center justify-center mb-4">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-ink mb-3">Nuestra misión</h2>
            <p className="text-ink-muted leading-relaxed">
              Democratizar el acceso de los productores andinos al comercio global, eliminando intermediarios y reduciendo el riesgo operativo en cada embarque. Trabajamos para que cada kilo exportado genere valor compartido entre el campo, la operación logística y el comprador final.
            </p>
          </div>
          <div className="card p-8">
            <div className="w-12 h-12 rounded-xl bg-secondary-50 text-secondary flex items-center justify-center mb-4">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-ink mb-3">Nuestra visión</h2>
            <p className="text-ink-muted leading-relaxed">
              Ser la plataforma B2B líder en Latinoamérica para la comercialización de productos agrícolas de origen, integrando tecnología blockchain para trazabilidad, contratos inteligentes para liquidación y logística coordinada para envíos a más de 40 países en 2030.
            </p>
          </div>
        </div>
      </section>

      {/* Valores */}
      <section className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <SectionHeader
            eyebrow="Nuestros valores"
            title="Lo que nos guía cada día"
            align="center"
          />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(v => (
              <div key={v.title} className="card p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary flex items-center justify-center mx-auto mb-4">
                  <v.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display font-semibold text-lg text-ink">{v.title}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-10 md:py-16">
        <div className="container-page">
          <SectionHeader eyebrow="Nuestra historia" title="De 12 productores a una plataforma regional" />

          {/* Gráfico de crecimiento — minimalista y responsive, animado al entrar en viewport */}
          <div ref={growthRef} className="mt-10 card-flat p-6 md:p-8">
            <div className="flex items-center gap-2 text-sm text-ink-muted mb-6">
              <TrendingUp className="h-4 w-4 text-primary" />
              Crecimiento de productores asociados
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end h-44">
              {GROWTH.map((g, i) => {
                const pct = Math.round((g.value / 186) * 100);
                const heightPct = Math.max(pct, 8);
                return (
                  <div key={g.year} className="flex flex-col items-center h-full justify-end">
                    <div className="font-display font-bold text-xl md:text-2xl text-primary mb-2">{g.value}</div>
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-primary to-primary-500 transition-[height] duration-700 ease-out"
                      style={{
                        height: growthInView ? `${heightPct}%` : '0%',
                        transitionDelay: `${i * 120}ms`,
                      }}
                    />
                    <div className="text-2xs uppercase tracking-wider text-ink-soft mt-2">{g.year}</div>
                    <div className="text-2xs text-ink-muted mt-0.5 text-center">{g.label}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-center gap-2 text-sm">
              <span className="font-display font-bold text-ink">12</span>
              <ArrowUpRight className="h-4 w-4 text-secondary" />
              <span className="font-display font-bold text-secondary">186 productores</span>
              <span className="text-ink-muted">en 8 años</span>
            </div>
          </div>

          {/* Línea de tiempo con iconos */}
          <div className="mt-12 relative">
            <div className="absolute left-7 md:left-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-primary/60 via-line to-secondary/60 -translate-x-1/2" />
            <div className="space-y-8">
              {MILESTONES.map((m, i) => {
                const Icon = m.icon;
                return (
                  <div key={m.year} className={`relative flex flex-col md:flex-row items-start gap-5 ${i % 2 ? 'md:flex-row-reverse' : ''}`}>
                    {/* Nodo con icono */}
                    <div className="absolute left-7 md:left-1/2 -translate-x-1/2 z-10 w-10 h-10 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="md:w-1/2 md:px-10 pl-16 md:pl-0">
                      <div className={`card p-6 hover:shadow-md transition-shadow ${i % 2 ? 'md:text-right' : ''}`}>
                        <div className="font-mono font-bold text-secondary text-2xl mb-1">{m.year}</div>
                        <h3 className="font-display font-semibold text-lg text-ink flex items-center gap-2 ${i % 2 ? 'md:justify-end' : ''}">
                          <Icon className="h-4 w-4 text-primary md:hidden" />
                          {m.title}
                        </h3>
                        <p className="text-sm text-ink-muted mt-2 leading-relaxed">{m.desc}</p>
                      </div>
                    </div>
                    <div className="md:w-1/2 hidden md:block" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Equipo */}
      <section id="equipo" className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <SectionHeader
            eyebrow="Equipo"
            title="Personas detrás de AgroAncash"
            subtitle="Un equipo multidisciplinario con experiencia en agronegocios, tecnología y comercio internacional."
            align="center"
          />
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {team.map(t => (
              <button
                key={t.name}
                onClick={() => navigate(`/team/${t.slug}`)}
                className="text-center group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl p-2 transition-all hover:bg-white hover:shadow-md"
              >
                {t.avatar_url ? (
                  <img src={t.avatar_url} alt={t.name} className="w-20 h-20 rounded-full mx-auto object-cover mb-3 group-hover:scale-110 transition-transform shadow-sm" />
                ) : (
                  <div className={`${t.color} w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white font-display font-bold text-2xl mb-3 group-hover:scale-110 transition-transform`}>
                    {t.photo}
                  </div>
                )}
                <div className="font-semibold text-ink text-sm leading-tight group-hover:text-primary transition-colors">{t.name}</div>
                <div className="text-xs text-ink-soft mt-1">{t.role}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 md:py-12">
        <div className="container-page">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map(s => (
              <div key={s.label} className="card p-6">
                <s.Icon className="h-5 w-5 text-primary mb-2" />
                <div className="font-display font-bold text-3xl text-ink">{s.value}</div>
                <div className="text-sm text-ink-muted mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eventos del sector */}
      <section id="eventos" className="py-8 md:py-12">
        <div className="container-page">
          <SectionHeader
            eyebrow="Agenda del sector"
            title="Próximas ferias y eventos agroexportadores"
            subtitle="Citas clave del calendario 2026-2027 para productores, importadores y operadores logísticos del Perú."
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map(ev => (
              <button
                key={ev.id}
                onClick={() => navigate(`/events/${ev.slug}`)}
                className="card overflow-hidden group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 hover:shadow-lg transition-shadow"
              >
                <div className="relative h-40 bg-stone-100">
                  <SafeImage src={ev.image} alt={ev.name} fallback={ev.fallback} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 backdrop-blur text-2xs font-mono font-semibold text-ink shadow-sm">
                    {formatDate(ev.date)}{(ev.end_date || ev.endDate) ? ` → ${formatDate(ev.end_date || ev.endDate)}` : ''}
                  </div>
                  {ev.featured && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-secondary text-ink text-2xs font-bold shadow-sm">
                      Destacado
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-2xs text-ink-soft mb-2">
                    <MapPinned className="h-3.5 w-3.5 text-primary" />
                    <span className="truncate">{ev.location} · {ev.country}</span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-ink leading-tight group-hover:text-primary transition-colors">{ev.name}</h3>
                  <div className="text-xs text-ink-muted mt-1">{ev.organizer}</div>
                  <div className="mt-3 flex flex-wrap gap-2 text-2xs">
                    <span className="badge-primary">{ev.sector}</span>
                    {ev.contact && <span className="px-2 py-0.5 rounded-md bg-stone-100 text-ink-muted font-mono">{ev.contact}</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Documentos */}
      <section id="documentos" className="py-8 md:py-12 bg-stone-50/50">
        <div className="container-page">
          <SectionHeader
            eyebrow="Documentos"
            title="Campaña fitosanitaria SENASA 2026"
            subtitle="Lineamientos, formatos y procedimientos vigentes para la exportación de productos vegetales desde Perú."
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map(d => (
              <button
                key={d.id}
                onClick={() => navigate(`/documents/${d.id}`)}
                className="card p-5 flex items-center gap-4 group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-primary-50 text-primary flex items-center justify-center shrink-0">
                  <Award className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge-primary">{d.type}</span>
                    <span className="text-2xs text-ink-soft font-mono">{d.code}</span>
                  </div>
                  <div className="text-sm font-medium text-ink group-hover:text-primary line-clamp-2 leading-snug">{d.title}</div>
                  <div className="text-xs text-ink-soft mt-1">{formatDate(d.date)}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-soft group-hover:text-primary shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
