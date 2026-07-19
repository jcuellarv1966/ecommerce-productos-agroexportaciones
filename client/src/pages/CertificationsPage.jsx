import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, FileText, Download, ShieldCheck, Search,
  Building2, Leaf, CheckCircle2, Globe2, Sprout, X, Eye,
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';

// 31 certificaciones disponibles en /certifications/*.pdf (validadas contra archivos existentes)
const CERTIFICATIONS = [
  { name: 'FSSC 22000', category: 'Inocuidad alimentaria', pdf: '/certifications/fssc-22000.pdf', logo: '/certifications/logos/fssc-22000.svg', desc: 'Sistema de gestión de inocuidad basado en ISO 22000, reconocido por GFSI.' },
  { name: 'ISO 22000', category: 'Gestión de inocuidad', pdf: '/certifications/iso-22000.pdf', logo: '/certifications/logos/iso-22000.svg', desc: 'Norma internacional de gestión de la inocuidad de los alimentos en toda la cadena.' },
  { name: 'ISO 14001', category: 'Gestión ambiental', pdf: '/certifications/iso-14001.pdf', logo: '/certifications/logos/iso-14001.svg', desc: 'Sistema de gestión ambiental para reducir el impacto ecológico.' },
  { name: 'Global GAP', category: 'Buenas prácticas agrícolas', pdf: '/certifications/global-gap.pdf', logo: '/certifications/logos/global-gap.svg', desc: 'Estándar voluntario de buenas prácticas agrícolas trazables y sostenibles.' },
  { name: 'SENASA', category: 'Sanidad agraria', pdf: '/certifications/senasa.pdf', logo: '/certifications/logos/senasa.svg', desc: 'Certificación fitosanitaria oficial del Servicio Nacional de Sanidad Agraria del Perú.' },
  { name: 'Orgánico (USDA)', category: 'Orgánico', pdf: '/certifications/organico-usda.pdf', logo: '/certifications/logos/organico-usda.svg', desc: 'Certificación orgánica del Departamento de Agricultura de EE.UU.' },
  { name: 'Orgánico (EU)', category: 'Orgánico', pdf: '/certifications/organico-eu.pdf', logo: '/certifications/logos/organico-eu.svg', desc: 'Certificación orgánica de la Unión Europea.' },
  { name: 'Orgánico (JAS)', category: 'Orgánico', pdf: '/certifications/organico-jas.pdf', logo: '/certifications/logos/organico-jas.svg', desc: 'Certificación orgánica de Japón (Japanese Agricultural Standard).' },
  { name: 'Orgánico', category: 'Orgánico', pdf: '/certifications/organico.pdf', logo: '/certifications/logos/organico.svg', desc: 'Certificación orgánica general sin residuos ni OGM.' },
  { name: 'Fair Trade', category: 'Comercio justo', pdf: '/certifications/fair-trade.pdf', logo: '/certifications/logos/fair-trade.svg', desc: 'Comercio equitativo, precios justos y condiciones dignas para productores.' },
  { name: 'HACCP', category: 'Inocuidad', pdf: '/certifications/haccp.pdf', logo: '/certifications/logos/haccp.svg', desc: 'Análisis de peligros y puntos críticos de control.' },
  { name: 'BRC', category: 'Inocuidad alimentaria', pdf: '/certifications/brc.pdf', logo: '/certifications/logos/brc.svg', desc: 'Global Standard for Food Safety (BRCGS).' },
  { name: 'GMP', category: 'Buenas prácticas', pdf: '/certifications/gmp.pdf', logo: '/certifications/logos/gmp.svg', desc: 'Buenas prácticas de manufactura.' },
  { name: 'GRASP', category: 'Bienestar social', pdf: '/certifications/grasp.pdf', logo: '/certifications/logos/grasp.svg', desc: 'Módulo de bienestar social de GLOBALG.A.P.' },
  { name: 'Campo Limpio', category: 'Buenas prácticas', pdf: '/certifications/campo-limpio.pdf', logo: '/certifications/logos/campo-limpio.svg', desc: 'Programa de manejo de envases y residuos de plaguicidas.' },
  { name: 'For Life', category: 'Responsabilidad social', pdf: '/certifications/for-life.pdf', logo: '/certifications/logos/for-life.svg', desc: 'Certificación social y de bienestar de trabajadores.' },
  { name: 'SMETA', category: 'Auditoría social', pdf: '/certifications/smeta.pdf', logo: '/certifications/logos/smeta.svg', desc: 'Sedex Members Ethical Trade Audit.' },
  { name: 'SA8000', category: 'Responsabilidad social', pdf: '/certifications/sa8000.pdf', logo: '/certifications/logos/sa8000.svg', desc: 'Norma de responsabilidad social corporativa.' },
  { name: 'Halal', category: 'Requisitos religiosos', pdf: '/certifications/halal.pdf', logo: '/certifications/logos/halal.svg', desc: 'Cumplimiento de la ley islámica para mercados musulmanes.' },
  { name: 'Kosher', category: 'Requisitos religiosos', pdf: '/certifications/kosher.pdf', logo: '/certifications/logos/kosher.svg', desc: 'Cumplimiento de leyes dietéticas judías.' },
  { name: 'Rainforest', category: 'Sostenibilidad', pdf: '/certifications/rainforest-alliance.pdf', logo: '/certifications/logos/rainforest-alliance.svg', desc: 'Conservación forestal, biodiversidad y derechos laborales.' },
  { name: 'LEAF Marque', category: 'Sostenibilidad', pdf: '/certifications/leaf-marque.pdf', logo: '/certifications/logos/leaf-marque.svg', desc: 'Estándar de agricultura regenerativa y medioambiental.' },
  { name: 'Regenerativa (RA)', category: 'Sostenibilidad', pdf: '/certifications/regenerativa-ra.pdf', logo: '/certifications/logos/regenerativa-ra.svg', desc: 'Agricultura regenerativa de restauración.' },
  { name: 'Huella de Carbono', category: 'Clima', pdf: '/certifications/huella-de-carbono.pdf', logo: '/certifications/logos/huella-de-carbono.svg', desc: 'Cálculo y declaración de huella de carbono.' },
  { name: 'Huella de Carbono (ISO 14064-1)', category: 'Clima', pdf: '/certifications/huella-de-carbono-iso-14064-1.pdf', logo: '/certifications/logos/huella-de-carbono-iso-14064-1.svg', desc: 'Cuantificación de gases de efecto invernadero (ISO 14064-1).' },
  { name: 'RTPO Peru', category: 'Trazabilidad', pdf: '/certifications/rtpo-peru.pdf', logo: '/certifications/logos/rtpo-peru.svg', desc: 'Registro de transacciones de palma orgánica.' },
  { name: 'SPRING', category: 'Género e inclusión', pdf: '/certifications/spring.pdf', logo: '/certifications/logos/spring.svg', desc: 'Estándar de inclusión y empoderamiento de mujeres.' },
  { name: 'EUDR Compliance', category: 'Deforestación', pdf: '/certifications/eudr-compliance.pdf', logo: '/certifications/logos/eudr-compliance.svg', desc: 'Cumplimiento del Reglamento UE de Deforestación Cero.' },
  { name: 'FSMA 204 (Trazabilidad)', category: 'Trazabilidad', pdf: '/certifications/fsma-204-trazabilidad.pdf', logo: '/certifications/logos/fsma-204-trazabilidad.svg', desc: 'Regla de trazabilidad de la Ley de Modernización de Seguridad Alimentaria de EE.UU.' },
  { name: 'FSMA PSR', category: 'Inocuidad', pdf: '/certifications/fsma-psr.pdf', logo: '/certifications/logos/fsma-psr.svg', desc: 'Norma de Seguridad de Productos Agrícolas de EE.UU.' },
  { name: 'Gluten Free', category: 'Alérgenos', pdf: '/certifications/gluten-free.pdf', logo: '/certifications/logos/gluten-free.svg', desc: 'Producto libre de gluten certificado.' },
];

const CATEGORY_META = {
  'Inocuidad alimentaria': ShieldCheck,
  'Gestión de inocuidad': ShieldCheck,
  'Inocuidad': ShieldCheck,
  'Gestión ambiental': Leaf,
  'Buenas prácticas agrícolas': Sprout,
  'Buenas prácticas': Sprout,
  'Sanidad agraria': Building2,
  'Orgánico': Leaf,
  'Comercio justo': CheckCircle2,
  'Responsabilidad social': CheckCircle2,
  'Auditoría social': CheckCircle2,
  'Bienestar social': CheckCircle2,
  'Requisitos religiosos': CheckCircle2,
  'Sostenibilidad': Leaf,
  'Clima': Globe2,
  'Trazabilidad': Globe2,
  'Deforestación': Leaf,
  'Género e inclusión': CheckCircle2,
  'Alérgenos': ShieldCheck,
};

export default function CertificationsPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('Todas');
  const [activeCert, setActiveCert] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!activeCert) return;
    const onKey = (e) => { if (e.key === 'Escape') setActiveCert(null); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeCert]);

  function PdfModal({ cert, onClose }) {
    if (!cert) return null;
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />
        <div
          className="relative glass-dark rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 shadow-2xl border border-white/10 animate-scale-in"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 mb-4 pr-10">
            <span className="w-11 h-11 rounded-xl bg-white/10 text-secondary-light flex items-center justify-center shrink-0 overflow-hidden">
              <img src={cert.logo} alt={cert.name} className="h-7 w-7 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
            </span>
            <div>
              <span className="block text-2xs uppercase tracking-wider text-secondary-light font-medium">{cert.category}</span>
              <h3 className="font-display font-bold text-lg text-white">{cert.name}</h3>
            </div>
            <a
              href={cert.pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-white text-xs font-medium hover:opacity-90 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar
            </a>
          </div>

          <p className="text-sm text-white/80 leading-relaxed mb-4">{cert.desc}</p>

          <iframe
            src={cert.pdf}
            title={`Certificado ${cert.name}`}
            className="w-full h-[65vh] min-h-[460px] rounded-lg bg-white border border-white/10"
          />
        </div>
      </div>
    );
  }

  const categories = ['Todas', ...Array.from(new Set(CERTIFICATIONS.map(c => c.category)))];

  const filtered = CERTIFICATIONS.filter(c => {
    const matchCat = cat === 'Todas' || c.category === cat;
    const q = query.trim().toLowerCase();
    const matchQuery = !q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <div className="bg-cream animate-fade-in pb-20">
      <div className="container-page py-8 md:py-12">
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6 flex-wrap">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <ArrowRight className="h-3 w-3" />
          <span className="text-ink">Certificaciones</span>
        </nav>

        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </Link>

        <SectionHeader
          eyebrow="Respaldado por estándares globales"
          title="31 Certificaciones internacionales"
          subtitle="Cada certificación cuenta con su documento oficial. Haz clic en cualquier tarjeta para abrir el PDF respectivo."
        />

        {/* Filtros */}
        <div className="mt-8 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar certificación..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-line bg-white text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                  cat === c ? 'bg-primary text-white' : 'bg-white border border-line text-ink-soft hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Grilla de tarjetas */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(cert => {
            return (
              <button
                key={cert.name}
                onClick={() => setActiveCert(cert)}
                className="group card p-5 flex flex-col h-full text-left hover:border-primary hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0 overflow-hidden">
                    <img src={cert.logo} alt={cert.name} className="h-7 w-7 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
                  </span>
                  <span className="inline-flex items-center gap-1 text-2xs text-ink-soft opacity-0 group-hover:opacity-100 transition">
                    <Eye className="h-3.5 w-3.5" />
                  </span>
                </div>
                <h3 className="font-display font-semibold text-ink mt-4 leading-snug">{cert.name}</h3>
                <span className="text-2xs uppercase tracking-wider text-secondary font-medium mt-1">{cert.category}</span>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed flex-1">{cert.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary group-hover:gap-2.5 transition-all">
                  <FileText className="h-4 w-4" />
                  Ver documento PDF
                </span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-ink-muted">No se encontraron certificaciones para tu búsqueda.</div>
        )}

        <div className="mt-12 card-flat p-6 bg-primary-50/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-display font-semibold text-ink">¿Necesitas un documento específico?</h4>
            <p className="text-sm text-ink-muted mt-1">Nuestro equipo puede enviarte copias certificadas y vigentes de cada sello.</p>
          </div>
          <Link to="/contact" className="btn-primary shrink-0">
            Contactar <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <PdfModal cert={activeCert} onClose={() => setActiveCert(null)} />
    </div>
  );
}
