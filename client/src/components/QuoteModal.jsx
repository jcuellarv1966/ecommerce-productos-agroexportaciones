import { useEffect, useState } from 'react';
import { X, CheckCircle2, Building2, Mail, Phone, MapPin, Package, MessageSquare, Send } from 'lucide-react';
import { getProducts } from '../backend';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export default function QuoteModal({ open, onClose, preselectedSlug }) {
  const [sent, setSent] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    company: '', contact: '', email: '', phone: '', country: '',
    product: preselectedSlug || '', quantity: '', incoterm: 'FOB', message: '', frecuency: 'Única',
  });

  const handleOpenChange = (isOpen) => {
    if (isOpen) {
      setSent(false);
      setForm(f => ({ ...f, product: preselectedSlug || f.product }));
    }
  };

  useEffect(() => {
    handleOpenChange(open);
  }, [open, preselectedSlug]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data, error } = await getProducts();
        if (!error && data) {
          setProducts(data);
        }
      } catch (err) {
        toast.error('Error al cargar productos');
      } finally {
        setLoading(false);
      }
    };
    
    if (open) {
      fetchProducts();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('quotes').insert({
        company: form.company,
        contact_name: form.contact,
        email: form.email,
        phone: form.phone,
        country: form.country,
        product_slug: form.product,
        quantity: form.quantity,
        incoterm: form.incoterm,
        message: form.message,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      toast.error('Error al enviar solicitud. Intente de nuevo.');
    }
  };

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in" aria-modal="true" role="dialog">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-pop w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-up">
        <div className="sticky top-0 bg-white border-b border-line px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="font-display font-bold text-xl text-ink">Solicitar Cotización B2B</h3>
            <p className="text-xs text-ink-soft mt-0.5">Le responderemos en menos de 24 horas hábiles</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-primary-50 text-ink-muted hover:text-ink" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>
            <h4 className="font-display font-bold text-2xl text-ink mb-2">¡Solicitud enviada!</h4>
            <p className="text-ink-muted mb-6">Hemos recibido su cotización. Nuestro equipo comercial se pondrá en contacto en las próximas 24 horas hábiles.</p>
            <button onClick={onClose} className="btn-primary">Entendido</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> Empresa</label>
                <input required className="input" value={form.company} onChange={update('company')} placeholder="Razón social" />
              </div>
              <div>
                <label className="label">Persona de contacto</label>
                <input required className="input" value={form.contact} onChange={update('contact')} placeholder="Nombre completo" />
              </div>
              <div>
                <label className="label inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Email</label>
                <input required type="email" className="input" value={form.email} onChange={update('email')} placeholder="compras@empresa.com" />
              </div>
              <div>
                <label className="label inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Teléfono</label>
                <input className="input" value={form.phone} onChange={update('phone')} placeholder="+51 999 999 999" />
              </div>
              <div className="md:col-span-2">
                <label className="label inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> País de destino</label>
                <input required className="input" value={form.country} onChange={update('country')} placeholder="Ej: Países Bajos" />
              </div>
            </div>

            <hr className="border-line" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label inline-flex items-center gap-1.5"><Package className="h-3.5 w-3.5" /> Producto</label>
                <select required className="input" value={form.product} onChange={update('product')} disabled={loading}>
                  <option value="">Seleccionar producto</option>
                  {loading ? (
                    <option>Cargando productos...</option>
                  ) : (
                    products.map(p => <option key={p.slug} value={p.slug}>{p.name} · {p.variety}</option>)
                  )}
                </select>
              </div>
              <div>
                <label className="label">Cantidad estimada</label>
                <input required className="input" value={form.quantity} onChange={update('quantity')} placeholder="Ej: 1 contenedor 40' (20 t)" />
              </div>
              <div>
                <label className="label">Incoterm preferido</label>
                <select className="input" value={form.incoterm} onChange={update('incoterm')}>
                  <option>FOB</option><option>CIF</option><option>EXW</option><option>CFR</option>
                </select>
              </div>
              <div>
                <label className="label">Frecuencia</label>
                <select className="input" value={form.frecuency || 'Única'} onChange={update('frecuency')}>
                  <option>Única</option><option>Mensual</option><option>Trimestral</option><option>Campaña completa</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label inline-flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" /> Mensaje adicional</label>
              <textarea rows={3} className="input" value={form.message} onChange={update('message')} placeholder="Especificaciones, calibre requerido, fecha de embarque, condiciones especiales..." />
            </div>

            <div className="flex items-start gap-2 text-xs text-ink-soft">
              <input id="consent" type="checkbox" required className="mt-0.5 rounded text-primary focus:ring-primary" />
              <label htmlFor="consent">Acepto la política de privacidad y el tratamiento de mis datos para fines comerciales.</label>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
              <button type="submit" className="btn-primary flex-1">
                Enviar solicitud <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
