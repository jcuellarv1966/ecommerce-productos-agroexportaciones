import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, GraduationCap,
  Briefcase, Award, Star, Heart
} from 'lucide-react';
import { getTeamMemberBySlug } from '../backend';

export default function TeamMemberDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMember = async () => {
      setLoading(true);
      try {
        const result = await getTeamMemberBySlug(slug);
        setMember(result.data);
      } catch {
        setMember(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-cream animate-fade-in">
        <div className="container-page py-20">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
            <div className="h-8 bg-stone-200 rounded w-1/4" />
            <div className="h-48 bg-stone-200 rounded-2xl" />
            <div className="grid grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => <div key={i} className="card p-5 h-32 bg-stone-100" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Miembro no encontrado</h1>
        <p className="text-ink-muted mb-4">No se pudo encontrar la información de este miembro del equipo.</p>
        <Link to="/about" className="btn-primary mt-4">Volver a Quiénes somos</Link>
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-800 to-primary text-white">
        <div className="container-page py-10 md:py-14">
          <button onClick={() => navigate('/about#equipo')} className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white mb-6">
            <ArrowLeft className="h-4 w-4" /> Volver al equipo
          </button>
          <div className="flex flex-col md:flex-row items-start gap-6">
            {member.avatar_url ? (
              <img src={member.avatar_url} alt={member.name} className="w-24 h-24 rounded-full object-cover shrink-0 border-2 border-white/20 shadow-md" />
            ) : (
              <div className={`${member.color} w-24 h-24 rounded-full flex items-center justify-center text-white font-display font-bold text-3xl shrink-0`}>
                {member.photo}
              </div>
            )}
            <div className="flex-1">
              <div className="badge-secondary mb-3 inline-block">Miembro del equipo</div>
              <h1 className="font-display font-bold text-3xl md:text-4xl text-balance leading-tight text-white">{member.name}</h1>
              <p className="text-white/80 text-lg mt-1">{member.role}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/70 text-sm mt-3">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {member.location}</span>
                <span className="inline-flex items-center gap-1.5"><Mail className="h-4 w-4" /> {member.email}</span>
                <span className="inline-flex items-center gap-1.5"><Phone className="h-4 w-4" /> {member.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contenido principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Biografía */}
            <div className="card p-6 md:p-8">
              <h2 className="font-display font-bold text-2xl text-ink mb-4 inline-flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary flex items-center justify-center">
                  <Heart className="h-4 w-4" />
                </span>
                Sobre mí
              </h2>
              <p className="text-ink-muted leading-relaxed text-base">{member.bio}</p>
            </div>

            {/* Experiencia Profesional */}
            <div className="card p-6 md:p-8">
              <h2 className="font-display font-bold text-2xl text-ink mb-6 inline-flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary flex items-center justify-center">
                  <Briefcase className="h-4 w-4" />
                </span>
                Trayectoria Profesional
              </h2>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-px bg-line" />
                <div className="space-y-6">
                  {(member.experience ?? []).map((exp, i) => (
                    <div key={i} className="relative pl-10">
                      <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-primary border-2 border-cream" />
                      <div className="card p-5 hover:shadow-md transition-shadow">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="font-display font-semibold text-lg text-ink">{exp.position}</h3>
                          <span className="text-2xs font-mono text-primary bg-primary-50 px-2 py-0.5 rounded">{exp.period}</span>
                        </div>
                        <div className="text-sm font-medium text-secondary mb-2">{exp.company}</div>
                        <p className="text-sm text-ink-muted leading-relaxed">{exp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Formación Académica */}
            <div className="card p-6 md:p-8">
              <h2 className="font-display font-bold text-2xl text-ink mb-6 inline-flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary flex items-center justify-center">
                  <GraduationCap className="h-4 w-4" />
                </span>
                Hoja de Vida - Formación Académica
              </h2>
              <div className="space-y-4">
                {(member.education ?? []).map((edu, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-stone-50/50 border border-stone-100">
                    <div className="w-10 h-10 rounded-lg bg-secondary-50 text-secondary flex items-center justify-center shrink-0">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-ink">{edu.degree}</h3>
                      <p className="text-sm text-ink-muted">{edu.institution}</p>
                      <p className="text-xs text-ink-soft mt-1 font-mono">Graduación: {edu.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Habilidades */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                <Star className="h-4 w-4 text-primary" /> Habilidades
              </h3>
              <div className="flex flex-wrap gap-2">
                {(member.skills ?? []).map(skill => (
                  <span key={skill} className="px-3 py-1.5 rounded-full bg-primary-50 text-primary text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Logros */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" /> Logros destacados
              </h3>
              <ul className="space-y-3">
                {(member.achievements ?? []).map((ach, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
                    <span className="w-5 h-5 rounded-full bg-secondary-50 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-2xs font-bold">{i + 1}</span>
                    </span>
                    {ach}
                  </li>
                ))}
              </ul>
            </div>

            {/* Intereses */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4 inline-flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" /> Intereses
              </h3>
              <ul className="space-y-2">
                {(member.interests ?? []).map((interest, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-ink-muted">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                    {interest}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contacto */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4">Contacto directo</h3>
              <div className="space-y-3 text-sm">
                <a href={`mailto:${member.email}`} className="flex items-center gap-2 text-ink-muted hover:text-primary transition-colors">
                  <Mail className="h-4 w-4" /> {member.email}
                </a>
                <a href={`tel:${member.phone}`} className="flex items-center gap-2 text-ink-muted hover:text-primary transition-colors">
                  <Phone className="h-4 w-4" /> {member.phone}
                </a>
                <p className="flex items-start gap-2 text-ink-muted">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0" /> {member.location}
                </p>
              </div>
              <button className="btn-primary w-full mt-5">
                <Mail className="h-4 w-4" /> Contactar
              </button>
            </div>

            {/* Volver */}
            <div className="card p-6 bg-primary-50/50 border-primary/20">
              <h3 className="font-display font-semibold text-ink mb-2">¿Quieres conocer al equipo?</h3>
              <p className="text-sm text-ink-muted leading-relaxed mb-4">
                Conoce a todas las personas que hacen posible AgroAncash.
              </p>
              <Link to="/about#equipo" className="btn-outline btn-sm w-full">Ver todo el equipo</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
