import { useState, useEffect } from 'react';
import { ShieldCheck, X, BadgeCheck, Check, Download, FileText } from 'lucide-react';
import AnimatedSection from './AnimatedSection';
import { Link } from 'react-router-dom';

const CERTIFICATIONS = [
  {
    name: 'FSSC 22000',
    logo: '/certifications/logos/fssc-22000.svg',
    pdf: '/certifications/fssc-22000.pdf',
    category: 'Inocuidad alimentaria',
    desc: 'Sistema de gestión de inocuidad alimentaria basado en ISO 22000, reconocido por la Global Food Safety Initiative (GFSI). Garantiza el control de peligros en toda la cadena de producción.',
    benefits: ['Reconocimiento GFSI', 'Trazabilidad completa', 'Auditado anualmente'],
  },
  {
    name: 'ISO 22000',
    logo: '/certifications/logos/iso-22000.svg',
    pdf: '/certifications/iso-22000.pdf',
    category: 'Gestión de inocuidad',
    desc: 'Norma internacional que especifica los requisitos para un sistema de gestión de la inocuidad de los alimentos, abarcando toda la cadena de suministro alimentaria.',
    benefits: ['Enfoque HACCP', 'Mejora continua', 'Aceptación global'],
  },
  {
    name: 'Global GAP',
    logo: '/certifications/logos/global-gap.svg',
    pdf: '/certifications/global-gap.pdf',
    category: 'Buenas prácticas agrícolas',
    desc: 'Estándar voluntario para buenas prácticas agrícolas que asegura producción segura, trazable y respetuosa con el medio ambiente y el bienestar laboral.',
    benefits: ['Origen trazable', 'Cuidado ambiental', 'Bienestar de trabajadores'],
  },
  {
    name: 'Halal',
    logo: '/certifications/logos/halal.svg',
    pdf: '/certifications/halal.pdf',
    category: 'Requisitos religiosos',
    desc: 'Certificación que garantiza que los productos y procesos cumplen con la ley islámica, permitiendo su comercialización en mercados de mayoría musulmana.',
    benefits: ['Acceso a Medio Oriente', 'Proceso supervisado', 'Sello oficial'],
  },
  {
    name: 'Kosher',
    logo: '/certifications/logos/kosher.svg',
    pdf: '/certifications/kosher.pdf',
    category: 'Requisitos religiosos',
    desc: 'Certificación que acredita el cumplimiento de las leyes dietéticas judías, ampliamente valorada como estándar de calidad e higiene.',
    benefits: ['Mercado internacional', 'Alto estándar de limpieza', 'Sello rabínico'],
  },
  {
    name: 'USDA Organic',
    logo: '/certifications/logos/organico-usda.svg',
    pdf: '/certifications/organico-usda.pdf',
    category: 'Orgánico',
    desc: 'Certificación del Departamento de Agricultura de EE.UU. que valida producción sin pesticidas sintéticos ni organismos genéticamente modificados.',
    benefits: ['Sin químicos sintéticos', 'No OGM', 'Acceso a EE.UU.'],
  },
  {
    name: 'Fair Trade',
    logo: '/certifications/logos/fair-trade.svg',
    pdf: '/certifications/fair-trade.pdf',
    category: 'Comercio justo',
    desc: 'Sello que promueve relaciones comerciales equitativas, precios justos para productores y condiciones laborales dignas en comunidades rurales.',
    benefits: ['Precio justo', 'Comunidades fortalecidas', 'Comercio ético'],
  },
  {
    name: 'Rainforest',
    logo: '/certifications/logos/rainforest-alliance.svg',
    pdf: '/certifications/rainforest-alliance.pdf',
    category: 'Sostenibilidad',
    desc: 'Certificación de sostenibilidad que protege bosques, biodiversidad y derechos de trabajadores en la producción agrícola tropical.',
    benefits: ['Conservación forestal', 'Biodiversidad', 'Derechos laborales'],
  },
];

function CertModal({ cert, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />
      <div
        className="relative glass-dark rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-white/10 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden">
            <img
              src={cert.logo}
              alt={cert.name}
              className="h-8 w-8 object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'block';
              }}
            />
            <BadgeCheck className="h-7 w-7 text-secondary-light hidden" />
          </span>
          <div>
            <span className="block text-2xs uppercase tracking-wider text-secondary-light font-medium">{cert.category}</span>
            <h3 className="font-display font-bold text-lg text-white">{cert.name}</h3>
          </div>
        </div>

        <p className="text-sm text-white/80 leading-relaxed">{cert.desc}</p>

        <div className="mt-4 space-y-2">
          {cert.benefits.map((b) => (
            <div key={b} className="flex items-center gap-2 text-sm text-white/85">
              <Check className="h-4 w-4 text-secondary-light shrink-0" />
              {b}
            </div>
          ))}
        </div>

        {/* Visor del PDF asociado */}
        {cert.pdf && (
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-white/60 font-medium">
                <FileText className="h-3.5 w-3.5" />
                Documento de certificación
              </span>
              <a
                href={cert.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-2xs text-secondary-light hover:text-white transition"
              >
                <Download className="h-3.5 w-3.5" />
                Descargar
              </a>
            </div>
            <iframe
              src={cert.pdf}
              title={`Certificado ${cert.name}`}
              className="w-full h-[70vh] min-h-[480px] rounded-lg bg-white/95 border border-white/10"
            />
          </div>
        )}

        <Link
          to="/certificaciones"
          onClick={onClose}
          className="mt-6 btn-outline btn-sm w-full justify-center !border-white/20 !text-white hover:!bg-white/10"
        >
          Ver todas las certificaciones
        </Link>
      </div>
    </div>
  );
}

export default function SocialProofBar() {
  const [active, setActive] = useState(null);

  return (
    <AnimatedSection animation="fade-in" className="py-6 border-b border-line bg-white/50">
      <div className="container-page">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-ink-soft uppercase tracking-wider font-medium">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Certificaciones internacionales respaldan nuestra calidad</span>
          </div>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            {CERTIFICATIONS.map((cert, i) => (
              <AnimatedSection key={cert.name} animation="scale-in" delay={i * 60}>
                <button
                  onClick={() => setActive(cert)}
                  className="group flex items-center gap-1.5 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer"
                  aria-label={`Ver detalle de ${cert.name}`}
                >
                  <img
                    src={cert.logo}
                    alt={cert.name}
                    className="h-7 w-7 object-contain"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <span className="text-2xs font-medium text-ink-soft group-hover:text-ink hidden sm:inline">{cert.name}</span>
                </button>
              </AnimatedSection>
            ))}
          </div>
           <Link to="/certificaciones" className="text-xs text-primary hover:text-primary-600 font-medium inline-flex items-center gap-1 transition">
             Ver las 31 certificaciones →
           </Link>
        </div>
      </div>

      {active && <CertModal cert={active} onClose={() => setActive(null)} />}
    </AnimatedSection>
  );
}

