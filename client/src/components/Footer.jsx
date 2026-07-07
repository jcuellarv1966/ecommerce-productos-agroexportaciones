import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Sprout, MapPin, Phone, Mail } from 'lucide-react';
import SocialIcon from './SocialIcon';
import { CATEGORIES } from '../data/mockData';

const CATALOG_LINKS = [
  { label: 'Catálogo', to: '/catalog' },
  ...CATEGORIES.filter(c => c.id !== 'all').map(c => ({ label: c.label, to: `/catalog?cat=${encodeURIComponent(c.id)}` })),
];

const SECTIONS = [
  {
    title: 'Mercado',
    links: [
      { label: 'Cotizaciones en vivo', to: '/quotes#cotizaciones' },
      { label: 'Indicadores semanales', to: '/quotes#indicadores' },
      { label: 'Histórico de operaciones', to: '/quotes#historico' },
      { label: 'Top exportados', to: '/quotes#top-exportados' },
    ],
  },
  {
    title: 'Catálogo',
    links: CATALOG_LINKS,
  },
  {
    title: 'Empresa',
    links: [
      { label: 'Quiénes somos', to: '/about' },
      { label: 'Productores', to: '/producers' },
      { label: 'Noticias', to: '/news' },
      { label: 'Contacto B2B', to: '/contact' },
    ],
  },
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
        <div className="container-page pt-6 pb-12">
          <div className="md:grid md:grid-cols-2 md:gap-8">
            <h3 className="text-2xl font-display font-bold text-balance text-center md:text-left">Reciba el informativo semanal AgroAncash</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 items-center mt-3">
            <p className="text-white/60 text-sm text-center md:text-left">Cotizaciones, indicadores, normativa fitosanitaria y oportunidades comerciales cada lunes en su correo.</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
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
      <div className="container-page pt-7 pb-14 grid grid-cols-2 md:grid-cols-5 gap-8">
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
          <p className="text-white/60 text-sm leading-relaxed max-w-xs">
            Plataforma B2B que conecta a productores de los valles de Ancash con importadores globales. Cotizaciones en vivo, catálogo trazable y comercio directo.
          </p>
          <div className="flex gap-2 mt-6">
            {['linkedin', 'facebook', 'twitter', 'youtube'].map((net) => (
              <a key={net} href="#" onClick={(e) => e.preventDefault()} className="h-9 w-9 rounded-md bg-white/5 hover:bg-primary flex items-center justify-center transition" aria-label={net}>
                <SocialIcon name={net} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {SECTIONS.map((s) => (
          <div key={s.title}>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/90">{s.title}</h4>
            <ul className="space-y-2.5 text-sm">
              {s.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} onClick={() => window.scrollTo(0, 0)} className="text-white/60 hover:text-white transition">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Contact strip */}
      <div className="border-t border-white/10">
        <div className="container-page py-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-white/60">
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary-light shrink-0" /> Urb Caceres Aramayo Mza D prima Lte 50 - 2do Nivel, Nuevo Chimbote, Ancash, Peru</div>
          <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary-light shrink-0" /> +51 961 862 207</div>
          <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary-light shrink-0" /> educadigital.correo@gmail.com</div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10">
        <div className="container-page py-5 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} AgroAncash. Todos los derechos reservados.</p>
          <div className="flex gap-5">
            <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition">Política de privacidad</a>
            <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition">Términos de servicio</a>
            <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
