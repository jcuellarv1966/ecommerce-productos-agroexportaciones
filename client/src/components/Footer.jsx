import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Sprout, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import SocialIcon from './SocialIcon';

const NAV_LINKS = [
  { title: 'Mercado', links: [
    { label: 'Cotizaciones en vivo', to: '/quotes' },
    { label: 'Resumen exportador', to: '/resumen-exportador' },
  ]},
  { title: 'Catálogo', links: [
    { label: 'Todos los productos', to: '/catalog' },
    { label: 'Productos destacados', to: '/catalog?cat=all' },
  ]},
  { title: 'Empresa', links: [
    { label: 'Quiénes somos', to: '/about' },
    { label: 'Productores', to: '/producers' },
    { label: 'Noticias', to: '/news' },
    { label: 'Contacto B2B', to: '/contact' },
  ]},
];

const CERT_LOGOS = [
  'fssc-22000', 'iso-22000', 'global-gap', 'halal', 'kosher', 'organico-usda', 'fair-trade', 'haccp',
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-ink text-white">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="container-page py-8 md:py-10">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-xl md:text-2xl font-display font-bold text-balance">
              Reciba oportunidades de compra directas de productores peruanos
            </h3>
            <p className="text-white/50 text-sm mt-2">
              Cotizaciones, indicadores y normativa fitosanitaria cada lunes en su correo.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="su.correo@empresa.com"
                className="flex-1 px-4 py-3 rounded-md bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-primary-light focus:ring-2 focus:ring-primary-light/30 outline-none"
              />
              <button type="submit" className="btn-secondary whitespace-nowrap px-6">
                {subscribed ? <><Check className="h-4 w-4" /> Suscrito</> : <>Suscribirme <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="container-page pt-10 pb-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <Link to="/" onClick={() => window.scrollTo(0, 0)} className="flex items-center gap-2.5 mb-4">
            <span className="bg-primary-light text-white p-2 rounded-lg">
              <Sprout className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display font-bold text-lg leading-none">AgroAncash</span>
              <span className="block text-2xs uppercase tracking-wider text-white/50 mt-0.5">Exportaciones B2B</span>
            </span>
          </Link>
          <p className="text-white/50 text-sm leading-relaxed max-w-xs">
            Plataforma B2B que conecta productores de Ancash con importadores globales. Cotizaciones en vivo, catálogo trazable y comercio directo.
          </p>
          <div className="flex gap-2 mt-5">
            {['linkedin', 'facebook', 'twitter', 'youtube'].map((net) => (
              <a key={net} href="#" onClick={(e) => e.preventDefault()} className="h-9 w-9 rounded-md bg-white/5 hover:bg-primary flex items-center justify-center transition" aria-label={net}>
                <SocialIcon name={net} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {NAV_LINKS.map((s) => (
          <div key={s.title}>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/90">{s.title}</h4>
            <ul className="space-y-2.5 text-sm">
              {s.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} onClick={() => window.scrollTo(0, 0)} className="text-white/50 hover:text-white transition">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Certification logos bar */}
      <div className="border-t border-white/10">
        <div className="container-page py-5">
          <div className="flex items-center justify-center gap-5 flex-wrap">
            <span className="text-2xs text-white/30 uppercase tracking-wider font-medium mr-2">Certificaciones:</span>
            {CERT_LOGOS.map(slug => (
              <img
                key={slug}
                src={`/certifications/logos/${slug}.svg`}
                alt={slug}
                className="h-6 w-6 object-contain opacity-30 hover:opacity-70 transition grayscale hover:grayscale-0"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Contact strip */}
      <div className="border-t border-white/10">
        <div className="container-page py-5 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/40">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary-light" /> Nuevo Chimbote, Ancash, Perú</span>
            <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-primary-light" /> +51 961 862 207</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-primary-light" /> educadigital.correo@gmail.com</span>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10">
        <div className="container-page py-5 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} AgroAncash. Todos los derechos reservados.</p>
          <div className="flex gap-5">
            <Link to="/about#documentos" className="hover:text-white transition">Privacidad</Link>
            <Link to="/about#documentos" className="hover:text-white transition">Términos</Link>
            <Link to="/about#documentos" className="hover:text-white transition">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
