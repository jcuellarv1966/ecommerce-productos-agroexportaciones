import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Send, MessageSquare, Building2, Clock,
  Globe2, CheckCircle2, ChevronRight, Sprout, ExternalLink
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import SocialIcon from '../components/SocialIcon';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { getProducts } from '../backend';

const SUBJECTS = [
  'Solicitud de cotización',
  'Información de producto',
  'Unirse como productor',
  'Prensa y comunicaciones',
  'Otro',
];

export default function ContactPage() {
  const [params] = useSearchParams();
  const initialProduct = params.get('product') || '';
  const [sent, setSent] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '', country: '',
    subject: 'Solicitud de cotización', product: initialProduct, message: '',
  });

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data, error } = await getProducts();
        if (!error && data) {
          setProducts(data);
        }
      } catch (err) {
        // silent — non-critical product list
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      let productData = null;
      if (form.product) {
        const { data, error } = await supabase.from('products').select('id').eq('slug', form.product).maybeSingle();
        if (!error) productData = data;
      }

      const { error } = await supabase.from('inquiries').insert([{
        contact_name: form.name,
        contact_email: form.email,
        contact_phone: form.phone || null,
        contact_company: form.company || null,
        contact_country: form.country || null,
        subject: form.subject,
        product_id: productData?.id || null,
        message: form.message,
        status: 'pending',
      }]);

      if (error) throw error;
      setSent(true);
    } catch (err) {
      toast.error('Error al enviar mensaje. Por favor intente de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <SectionHeader
          eyebrow="Contacto B2B"
          title="Conversemos sobre su próxima compra"
          subtitle="Equipo comercial, técnico y de productores listo para responder en menos de 24 horas hábiles."
        />

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form */}
          <div className="lg:col-span-7">
            <div className="card p-6 md:p-8">
              {sent ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-success" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-ink mb-2">¡Mensaje enviado!</h3>
                  <p className="text-ink-muted">Le responderemos en menos de 24 horas hábiles a su correo {form.email}.</p>
                  <button onClick={() => setSent(false)} className="btn-outline mt-5">Enviar otro mensaje</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Nombre completo *</label>
                      <input required className="input" value={form.name} onChange={update('name')} />
                    </div>
                    <div>
                      <label className="label inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> Empresa</label>
                      <input className="input" value={form.company} onChange={update('company')} />
                    </div>
                    <div>
                      <label className="label inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Email *</label>
                      <input required type="email" className="input" value={form.email} onChange={update('email')} />
                    </div>
                    <div>
                      <label className="label inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Teléfono</label>
                      <input className="input" value={form.phone} onChange={update('phone')} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label inline-flex items-center gap-1.5"><Globe2 className="h-3.5 w-3.5" /> País</label>
                      <input className="input" value={form.country} onChange={update('country')} />
                    </div>
                  </div>

                  <hr className="border-line" />

                  <div>
                    <label className="label">Asunto *</label>
                    <select required className="input" value={form.subject} onChange={update('subject')}>
                      {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>

                  {form.subject === 'Solicitud de cotización' && (
                    <div>
                      <label className="label">Producto de interés</label>
                      <select className="input" value={form.product} onChange={update('product')} disabled={loading}>
                        <option value="">Seleccionar producto (opcional)</option>
                        {loading ? (
                          <option>Cargando productos...</option>
                        ) : (
                          products.map(p => <option key={p.slug} value={p.slug}>{p.name} · {p.variety}</option>)
                        )}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="label inline-flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" /> Mensaje *</label>
                    <textarea required rows={5} className="input" value={form.message} onChange={update('message')} placeholder="Cuéntenos sobre su requerimiento: volumen, frecuencia, especificaciones, destino..." />
                  </div>

                  <div className="flex items-start gap-2 text-xs text-ink-soft">
                    <input id="c" type="checkbox" required className="mt-0.5 rounded text-primary focus:ring-primary" />
                    <label htmlFor="c">Acepto la política de privacidad y el tratamiento de mis datos para fines comerciales.</label>
                  </div>

                  <button type="submit" className="btn-primary btn-lg w-full" disabled={submitting}>
                    {submitting ? 'Enviando...' : <>Enviar mensaje <Send className="h-4 w-4" /></>}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="card p-6">
              <h3 className="font-display font-bold text-lg text-ink mb-4">Información de contacto</h3>
              <div className="space-y-4">
                {[
                  { Icon: MapPin, label: 'Oficina matriz', value: 'Urb Caceres Aramayo Mza D prima Lte 50 - 2do Nivel, Nuevo Chimbote, Ancash, Peru' },
                  { Icon: Mail, label: 'Email comercial', value: 'educadigital.correo@gmail.com' },
                  { Icon: Phone, label: 'Teléfono', value: '+51 961 862 207' },
                  { Icon: Clock, label: 'Horario de atención', value: 'Lun-Vie 8:00-18:00 PET · Sáb 9:00-13:00' },
                ].map(({ Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-primary-50 text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-2xs uppercase tracking-wider text-ink-soft">{label}</div>
                      <div className="text-sm text-ink">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-display font-bold text-lg text-ink mb-3">Asociaciones del sector</h3>
              <p className="text-xs text-ink-muted mb-4 leading-relaxed">
                Contacto directo con las principales asociaciones gremiales que agrupan a productores peruanos de agroexportación.
              </p>
              <div className="space-y-3">
                {[
                  { name: 'ProHass · Palta Hass', address: 'Av. Nicolás Arriola 314 Of. 901, La Victoria, Lima', href: 'https://prohass.com.pe/contacto/' },
                  { name: 'ProArándanos · Arándanos', address: 'contacto@proarandanos.pe · +51 980 503 363', href: 'https://proarandanos.org.pe/' },
                  { name: 'SENASA Ancash', address: 'Dirección ejecutiva · Laura Acosta Díaz', href: 'https://www.gob.pe/senasa' },
                ].map(a => (
                  <a key={a.name} href={a.href} target="_blank" rel="noreferrer" className="flex items-start gap-3 p-3 rounded-lg border border-line hover:border-primary hover:bg-primary-50/50 transition group">
                    <div className="w-9 h-9 rounded-md bg-primary-50 text-primary flex items-center justify-center shrink-0">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-ink">{a.name}</div>
                      <div className="text-xs text-ink-muted leading-snug mt-0.5">{a.address}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-ink-soft group-hover:text-primary shrink-0 mt-1" />
                  </a>
                ))}
              </div>
            </div>

            <div className="card p-6 bg-gradient-to-br from-primary to-primary-800 text-white">
              <Sprout className="h-7 w-7 text-secondary-light mb-3" />
              <h3 className="font-display font-bold text-lg mb-2 text-white">¿Es productor?</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Únase a nuestra red de 186 productores certificados. Onboarding gratuito, gestión documental y conexión directa con importadores verificados.
              </p>
              <a href="#" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-secondary-light hover:text-secondary-300">
                Iniciar proceso de unión <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <div className="card p-6">
              <h3 className="font-display font-bold text-lg text-ink mb-3">Síganos</h3>
              <div className="flex gap-2">
                {['linkedin', 'twitter', 'facebook'].map((net) => (
                  <a key={net} href="#" className="w-10 h-10 rounded-md bg-stone-100 hover:bg-primary hover:text-white text-ink-muted flex items-center justify-center transition">
                    <SocialIcon name={net} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
