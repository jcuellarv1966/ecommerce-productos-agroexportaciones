import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, ShieldCheck, ArrowRight, Mail, Lock, Eye, EyeOff, Loader2, User, Globe2 } from 'lucide-react';
import { Briefcase, Tractor } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'login', label: 'Iniciar sesión' },
  { id: 'register', label: 'Crear cuenta' },
];

const ROLES = [
  { id: 'buyer', label: 'Comprador / Importador', Icon: Briefcase, desc: 'Acceda a cotizaciones, productos y productores' },
  { id: 'producer', label: 'Productor / Cooperativa', Icon: Tractor, desc: 'Publique su oferta exportable y gestione clientes' },
];

export default function LoginPage() {
  const { session, profile, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  
  const [tab, setTab] = useState('login');
  const [showPwd, setShowPwd] = useState(false);
  const [role, setRole] = useState('buyer');
  const [form, setForm] = useState({ email: '', password: '', name: '', company: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (session && profile) {
      navigate('/');
    } else if (session && !profile) {
      // Waiting for profile to load
    }
  }, [session, profile, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        const { error: signInError } = await signIn(form.email, form.password);
        if (signInError) throw signInError;
      } else {
        const { error: signUpError } = await signUp(form.email, form.password, {
          full_name: form.name,
          company_name: form.company,
          role: role
        });
        if (signUpError) throw signUpError;
        toast.success('Cuenta creada exitosamente. Por favor revise su correo para verificar su cuenta (si aplica), o inicie sesión si fue redirigido automáticamente.');
      }
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Credenciales incorrectas' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-primary-800 via-primary to-primary-700 grid grid-cols-1 lg:grid-cols-2 animate-fade-in">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-secondary/30 rounded-full blur-3xl" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="bg-white/15 backdrop-blur p-2 rounded-lg">
              <Sprout className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-display font-bold text-xl leading-none">AgroAncash</span>
              <span className="block text-2xs uppercase tracking-wider text-white/60 mt-0.5">Exportaciones B2B</span>
            </span>
          </Link>
        </div>
        <div className="relative">
          <h2 className="font-display font-bold text-3xl text-balance leading-tight text-white">
            La plataforma B2B líder en productos agrícolas de los valles de Ancash
          </h2>
          <p className="text-white/70 mt-4 text-balance">
            Cotizaciones en vivo, catálogo trazable, contratos digitales y conexión directa con 186 productores certificados.
          </p>
          <ul className="mt-8 space-y-3">
            {['Cotizaciones FOB/CIF actualizadas', 'Trazabilidad por lote', 'Pagos en USD con LC o SWIFT', 'Soporte 24/7 multilingüe'].map(b => (
              <li key={b} className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-secondary-light" /> {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative text-xs text-white/50">© {new Date().getFullYear()} AgroAncash · Huaraz, Perú</div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-cream relative">
        <div className="w-full max-w-md">
          {/* Mobile brand header - compact version */}
          <div className="lg:hidden mb-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="bg-primary text-white p-2 rounded-lg"><Sprout className="h-5 w-5" /></span>
              <span className="font-display font-bold text-lg text-ink">AgroAncash</span>
            </Link>
            <p className="text-xs text-ink-muted mt-2">Conectamos productores con el mundo</p>
            <div className="flex justify-center gap-3 mt-3">
              {['Cotizaciones FOB/CIF', 'Trazabilidad', 'Pagos seguros'].map(b => (
                <span key={b} className="inline-flex items-center gap-1 text-2xs text-primary bg-primary-50 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="h-3 w-3" /> {b}
                </span>
              ))}
            </div>
          </div>

          <div className="card p-8">
            <h1 className="font-display font-bold text-2xl text-ink text-center">
              {tab === 'login' ? 'Bienvenido de vuelta' : 'Crear cuenta B2B'}
            </h1>
            <p className="text-sm text-ink-muted text-center mt-1">
              {tab === 'login' ? 'Acceda a su panel personalizado' : 'Únase a más de 450 empresas en la plataforma'}
            </p>

            <div className="flex mt-6 bg-stone-100 rounded-md p-0.5">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => { setTab(t.id); setError(''); }}
                  className={`flex-1 py-2 text-sm font-medium rounded transition ${
                    tab === t.id ? 'bg-white text-primary shadow-soft' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 rounded bg-danger/10 text-danger text-sm border border-danger/20">
                  {error}
                </div>
              )}

              {tab === 'register' && (
                <>
                  <div>
                    <label className="label inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Nombre completo</label>
                    <input required className="input" value={form.name} onChange={update('name')} disabled={loading} />
                  </div>
                  <div>
                    <label className="label">Empresa</label>
                    <input required className="input" value={form.company} onChange={update('company')} disabled={loading} />
                  </div>
                </>
              )}

              <div>
                <label className="label inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Email</label>
                <input required type="email" className="input" value={form.email} onChange={update('email')} placeholder="su.correo@empresa.com" disabled={loading} />
              </div>

              <div>
                <label className="label inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Contraseña</label>
                <div className="relative">
                  <input
                    required
                    type={showPwd ? 'text' : 'password'}
                    className="input pr-10"
                    value={form.password}
                    onChange={update('password')}
                    minLength={6}
                    disabled={loading}
                  />
                  <button type="button" onClick={() => setShowPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink" disabled={loading}>
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <div>
                  <label className="label">Tipo de cuenta</label>
                  <div className="grid grid-cols-1 gap-2">
                    {ROLES.map(r => (
                      <button
                        type="button"
                        key={r.id}
                        onClick={() => setRole(r.id)}
                        disabled={loading}
                        className={`flex items-start gap-3 p-3 rounded-md border text-left transition ${
                          role === r.id ? 'border-primary bg-primary-50/50' : 'border-line hover:border-primary/50'
                        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <r.Icon className={`h-5 w-5 mt-0.5 ${role === r.id ? 'text-primary' : 'text-ink-soft'}`} />
                        <div>
                          <div className="text-sm font-medium text-ink">{r.label}</div>
                          <div className="text-xs text-ink-soft">{r.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'login' && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-ink-muted cursor-pointer">
                    <input type="checkbox" className="rounded text-primary focus:ring-primary cursor-pointer" disabled={loading} /> Recordarme
                  </label>
                  <a href="#" className="text-primary hover:underline">¿Olvidó su contraseña?</a>
                </div>
              )}

              {tab === 'register' && (
                <label className="flex items-start gap-2 text-xs text-ink-soft cursor-pointer">
                  <input type="checkbox" required className="mt-0.5 rounded text-primary focus:ring-primary cursor-pointer" disabled={loading} />
                  <span>Acepto los <a href="#" className="text-primary hover:underline">términos de servicio</a> y la <a href="#" className="text-primary hover:underline">política de privacidad</a>.</span>
                </label>
              )}

              {!session && (
                <button type="submit" className="btn-primary w-full justify-center flex items-center gap-2" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {tab === 'login' ? 'Iniciar sesión' : 'Crear mi cuenta'} 
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              )}
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-ink-soft">
              <div className="flex-1 h-px bg-line" />
              <span>o continuar con</span>
              <div className="flex-1 h-px bg-line" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-outline btn-sm justify-center" disabled={loading}>Google</button>
              <button className="btn-outline btn-sm justify-center inline-flex items-center gap-1" disabled={loading}><Globe2 className="h-3.5 w-3.5" /> SSO</button>
            </div>
          </div>

          <p className="text-center text-xs text-ink-soft mt-6">
            <Link to="/" className="hover:text-primary transition">← Volver al inicio</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
