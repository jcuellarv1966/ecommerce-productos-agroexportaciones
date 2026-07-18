import { Link } from 'react-router-dom';
import { Phone, Mail, Globe, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import { useState } from 'react';

const LANGUAGES = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
  { code: 'zh', label: '中文' },
];

const TRUST_BADGES = [
  { icon: Truck, label: 'Envíos Internacionales' },
  { icon: ShieldCheck, label: '31 Certificaciones' },
  { icon: CreditCard, label: 'Pago Seguro' },
];

export default function TopBar() {
  const [lang, setLang] = useState('es');
  const [openLang, setOpenLang] = useState(false);

  return (
    <div className="bg-ink text-white/80 text-xs">
      <div className="container-page flex items-center justify-between h-9">
        <div className="flex items-center gap-4">
          <a href="tel:+51961862207" className="inline-flex items-center gap-1.5 hover:text-white transition">
            <Phone className="h-3.5 w-3.5" /> +51 961 862 207
          </a>
          <a href="mailto:educadigital.correo@gmail.com" className="hidden sm:inline-flex items-center gap-1.5 hover:text-white transition">
            <Mail className="h-3.5 w-3.5" /> educadigital.correo@gmail.com
          </a>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-3">
            {TRUST_BADGES.map(badge => (
              <span key={badge.label} className="inline-flex items-center gap-1 text-white/50">
                <badge.icon className="h-3 w-3" />
                <span className="text-2xs">{badge.label}</span>
              </span>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-4">
            <Link to="/news" className="hover:text-white transition">Noticias</Link>
            <Link to="/quotes" className="hover:text-white transition">Cotizaciones</Link>
            <Link to="/login" className="hover:text-white transition">Acceso B2B</Link>
          </div>
          <div className="relative">
            <button
              onClick={() => setOpenLang(o => !o)}
              onBlur={() => setTimeout(() => setOpenLang(false), 150)}
              className="inline-flex items-center gap-1 hover:text-white transition"
            >
              <Globe className="h-3.5 w-3.5" /> {LANGUAGES.find(l => l.code === lang)?.label || 'ES'}
            </button>
            {openLang && (
              <div className="absolute right-0 top-full mt-1 bg-white text-ink shadow-pop rounded-md py-1 w-24 animate-slide-down z-50">
                {LANGUAGES.map(l => (
                  <button
                    key={l.code}
                    onMouseDown={() => { setLang(l.code); setOpenLang(false); }}
                    className={`block w-full text-left px-3 py-1.5 text-xs hover:bg-primary-50 ${l.code === lang ? 'text-primary font-medium' : ''}`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
