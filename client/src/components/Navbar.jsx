import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Sprout, ChevronDown, Search, UserCircle, LogOut, X, Menu, ShoppingCart, Package, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getAvatarUrl } from '../lib/cloudinary';
import { supabase } from '../lib/supabase';
import CartDrawer from './cart/CartDrawer';
import NotificationsDropdown from './NotificationsDropdown';

const NAV = [
  {
    label: 'Mercado',
    to: '/quotes',
    children: [
      { label: 'Cotizaciones en vivo', to: '/quotes#cotizaciones', desc: 'Precios FOB actualizados por producto' },
      { label: 'Resumenes Consolidados', to: '/quotes#indicadores', desc: 'Tendencia, máx, mín, volumen' },
      { label: 'Resumen Mensual de Exportaciones', to: '/quotes#historico', desc: 'Últimas operaciones cerradas' },
      { label: 'Resumen exportador por zona', to: '/resumen-exportador', desc: 'Métrica agregada por valle de Áncash' },
    ],
  },
  {
    label: 'Productos',
    to: '/catalog',
    children: [], // se llena dinámicamente desde la tabla categories
  },
  {
    label: 'Productores',
    to: '/producers',
    children: [
      { label: 'Directorio de productores', to: '/producers', desc: 'Cooperativas y asociaciones' },
      { label: 'Únete como productor', to: '/contact', desc: 'Onboarding y certificación' },
    ],
  },
  {
    label: 'Compradores',
    to: '/oportunidades',
    children: [
      { label: 'Oportunidades Comerciales', to: '/oportunidades', desc: 'Intereses de compradores' },
      { label: 'Compradores Nacionales', to: '/compradores-nacionales', desc: 'Empresas peruanas compradoras' },
      { label: 'Compradores Internacionales', to: '/compradores-internacionales', desc: 'Empresas importadoras por país y producto' },
      { label: 'Unete como Comprador', to: '/registro-comprador', desc: 'Regístrate para importar' },
    ],
  },
  {
    label: 'Información',
    to: '/about',
    children: [
      { label: 'Quiénes somos', to: '/about', desc: 'Misión, visión, equipo' },
      { label: 'Documentos y normativa', to: '/about#documentos', desc: 'Circulares y protocolos' },
      { label: 'Noticias del sector', to: '/news', desc: 'Análisis y regulación' },
    ],
  },
  { label: 'Contacto', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const userMenuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { session, profile, signOut } = useAuth();
  const { items } = useCart();

  useEffect(() => {
    supabase.from('categories').select('name').order('display_order').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    setShowUserMenu(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      setMobileOpen(false);
      setOpenMenu(null);
      setSearchOpen(false);
      setCartOpen(false);
    }
  }, [location.pathname]);

  return (
    <header className={`sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-line transition-shadow ${scrolled ? 'shadow-soft' : ''}`}>
      <div className="flex items-center justify-between h-16 lg:h-20 px-2 sm:px-3 lg:px-4 max-w-7xl mx-auto">
        <Link 
          to="/" 
          onClick={() => {
            setMobileOpen(false);
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex items-center gap-1.5 group"
        >
          <span className="bg-primary text-white p-1.5 rounded-lg group-hover:bg-primary-600 transition">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-display font-bold text-lg text-ink">AgroAncash</span>
            <span className="hidden xl:block text-2xs uppercase tracking-wider text-ink-soft">Exportaciones B2B</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5" onMouseLeave={() => setOpenMenu(null)}>
          {NAV.map((item) => {
            const productChildren = item.label === 'Productos'
              ? [{ label: 'Catálogo', to: '/catalog', desc: 'Todos los productos disponibles' },
                 ...categories.map(c => ({ label: c.name, to: `/catalog?cat=${encodeURIComponent(c.name)}`, desc: '' }))]
              : item.children;
            return (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(productChildren?.length ? item.label : null)}
            >
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 px-1 xl:px-2.5 py-2 text-sm font-medium rounded-md transition ${
                    isActive ? 'text-primary' : 'text-ink hover:text-primary hover:bg-primary-50/60'
                  }`
                }
              >
                {item.label}
                {productChildren?.length > 0 && <ChevronDown className="h-3.5 w-3.5 opacity-60" />}
              </NavLink>
                  {productChildren?.length > 0 && openMenu === item.label && (
                    <div className="absolute left-0 top-full pt-2 w-80">
                      <div className="bg-white border border-line rounded-xl shadow-pop p-2 animate-slide-down">
                        {productChildren.map(child => (
                          <Link
                            key={child.label}
                            to={child.to}
                            onClick={() => setOpenMenu(null)}
                            className="block px-3 py-2.5 rounded-lg hover:bg-primary-50/60 group"
                          >
                            <div className="text-sm font-medium text-ink group-hover:text-primary">{child.label}</div>
                            {child.desc && <div className="text-xs text-ink-soft mt-0.5">{child.desc}</div>}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
            </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5 lg:gap-1.5">
          <button
            onClick={() => setSearchOpen(s => !s)}
            className="p-1.5 rounded-md text-ink-muted hover:text-primary hover:bg-primary-50 transition"
            aria-label="Buscar"
          >
            <Search className="h-5 w-5" />
          </button>

          <NotificationsDropdown />

          <button
            onClick={() => setCartOpen(true)}
            className="relative p-1.5 rounded-md text-ink-muted hover:text-primary hover:bg-primary-50 transition"
            aria-label="Carrito"
          >
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-secondary text-white text-[10px] font-bold w-4.5 h-4.5 flex items-center justify-center rounded-full leading-none">
                {items.length}
              </span>
            )}
          </button>

          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

          {session && profile ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-100 transition-colors"
              >
                {profile.avatar_url ? (
                  <img
                    src={getAvatarUrl(profile.avatar_url)}
                    alt={profile.full_name || ''}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                    <UserCircle className="h-5 w-5" />
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-ink">{profile.full_name || profile.email}</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-line">
                  <button
                    onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-primary-50 flex items-center gap-2"
                  >
                    <UserCircle className="h-4 w-4" /> Perfil
                  </button>
                  <button
                    onClick={() => { navigate('/my-orders'); setShowUserMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-primary-50 flex items-center gap-2"
                  >
                    <Package className="h-4 w-4" /> Mis órdenes
                  </button>
                  {(profile?.role === 'producer' || profile?.role === 'admin') && (
                    <button
                      onClick={() => { navigate('/producer/orders'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-primary-50 flex items-center gap-2"
                    >
                      <ClipboardList className="h-4 w-4" /> Pedidos como productor
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-danger/10 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden md:inline-flex btn-outline btn-sm !px-2">
              Acceder
            </Link>
          )}

          <Link to="/contact" className="hidden md:inline-flex btn-primary btn-sm !px-2">
            Cotizar
          </Link>
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="lg:hidden p-2 rounded-md text-ink hover:bg-primary-50"
            aria-label="Menú"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line bg-white animate-slide-down">
          <div className="container-page py-4">
            <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q'); window.location.href = `/catalog?q=${encodeURIComponent(q || '')}`; }} className="flex items-center gap-2">
              <Search className="h-5 w-5 text-ink-soft" />
              <input
                name="q"
                autoFocus
                type="text"
                placeholder="Buscar productos, productores, noticias..."
                className="flex-1 text-base outline-none bg-transparent placeholder:text-ink-soft"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1.5 rounded-md hover:bg-primary-50">
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-white animate-slide-down max-h-[80vh] overflow-y-auto">
          <div className="container-page py-4 space-y-1">
            {NAV.map((item) => {
              const productChildren = item.label === 'Productos'
                ? [{ label: 'Catálogo', to: '/catalog' },
                   ...categories.map(c => ({ label: c.name, to: `/catalog?cat=${encodeURIComponent(c.name)}` }))]
                : item.children;
              return (
              <div key={item.label} className="border-b border-line/60 last:border-0">
                <NavLink
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block py-3 text-sm font-medium ${isActive ? 'text-primary' : 'text-ink'}`
                  }
                >
                  {item.label}
                </NavLink>
                {productChildren && (
                  <div className="pl-4 pb-3 space-y-1">
                    {productChildren.map(c => (
                      <Link
                        key={c.label}
                        to={c.to}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-sm text-ink-muted hover:text-primary"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              );
            })}
            <div className="flex flex-col gap-2 pt-4">
              <Link to="/cart" onClick={() => setMobileOpen(false)} className="btn-outline justify-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Mi Carrito {items.length > 0 && `(${items.length})`}
              </Link>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline justify-center">Acceder B2B</Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="btn-primary justify-center">Solicitar Cotización</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
