import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, MapPin, Package, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { signUp, updateMyProfile } from '../backend/authService';
import { opportunitiesService } from '../backend/opportunitiesService';
import { CATEGORIES } from '../data/mockData';

export default function BuyerRegistrationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
    country: '',
    product_category: '',
    product_name: '',
    estimated_quantity: '',
    budget_range: '',
    notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Crear usuario en Supabase Auth pasándole los metadatos completos
      const { data: authData, error: signUpError } = await signUp(form.email, form.password, {
        full_name: form.full_name,
        role: 'buyer',
        company_name: form.company_name,
        country: form.country,
      });

      if (signUpError) throw signUpError;
      
      const userId = authData?.user?.id;
      if (!userId) throw new Error('No se pudo obtener el ID del usuario creado.');

      // 2. Actualizar el perfil recién creado por el trigger con los datos extra
      const { error: profileError } = await updateMyProfile({
        company_name: form.company_name,
        country: form.country,
      });
      if (profileError) throw profileError;

      // 3. Insertar intereses de compra
      if (form.product_category) {
        await opportunitiesService.addInterests({
          buyer_id: userId,
          product_category: form.product_category,
          product_name: form.product_name || form.product_category,
          estimated_quantity: form.estimated_quantity,
          budget_range: form.budget_range,
          notes: form.notes,
        });
      }

      setSuccess(true);
      setTimeout(() => navigate('/login'), 4000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al registrar el comprador.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-gray-100 animate-fade-in">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-ink mb-2">¡Registro Exitoso!</h2>
          <p className="text-ink-muted mb-6">
            Tu cuenta como comprador ha sido creada. Ahora puedes iniciar sesión para conectar con productores.
          </p>
          <p className="text-sm text-gray-500">Serás redirigido al inicio de sesión en unos segundos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-primary px-8 py-10 text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-2">Registro de Compradores</h2>
          <p className="text-primary-light">Únete a nuestra red para importar los mejores productos agroindustriales.</p>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-8 space-y-8">
          {error && (
            <div className="bg-danger/10 text-danger p-4 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Información de Cuenta */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
              <span className="bg-primary text-white w-6 h-6 rounded-full inline-flex justify-center items-center text-sm">1</span>
              Cuenta
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Nombre Completo *</label>
                <input required name="full_name" value={form.full_name} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Correo Electrónico *</label>
                <input required name="email" value={form.email} onChange={handleChange} type="email" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Contraseña *</label>
                <input required name="password" value={form.password} onChange={handleChange} type="password" minLength={6} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100"></div>

          {/* Información de Empresa */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
              <span className="bg-primary text-white w-6 h-6 rounded-full inline-flex justify-center items-center text-sm">2</span>
              Empresa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-ink mb-1 flex items-center gap-1"><Building2 className="w-4 h-4 text-gray-400"/> Empresa</label>
                <input name="company_name" value={form.company_name} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1 flex items-center gap-1"><MapPin className="w-4 h-4 text-gray-400"/> País</label>
                <input required name="country" value={form.country} onChange={handleChange} type="text" placeholder="Ej. Estados Unidos, España..." className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100"></div>

          {/* Intereses Iniciales */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
              <span className="bg-primary text-white w-6 h-6 rounded-full inline-flex justify-center items-center text-sm">3</span>
              Interés de Compra
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-ink mb-1 flex items-center gap-1"><Package className="w-4 h-4 text-gray-400"/> Producto de Interés</label>
                <select name="product_category" value={form.product_category} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="">Selecciona una categoría...</option>
                  {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Nombre del Producto Específico *</label>
                <input required={!!form.product_category} name="product_name" value={form.product_name} onChange={handleChange} type="text" placeholder="Ej. Mango Kent, Palta Hass..." className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Volumen Estimado</label>
                <input name="estimated_quantity" value={form.estimated_quantity} onChange={handleChange} type="text" placeholder="Ej. 10 toneladas / mes" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Rango de Presupuesto</label>
                <select name="budget_range" value={form.budget_range} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="">Sin especificar</option>
                  <option value="Menos de $10,000">Menos de $10,000</option>
                  <option value="$10,000 - $50,000">$10,000 - $50,000</option>
                  <option value="$50,000 - $100,000">$50,000 - $100,000</option>
                  <option value="Más de $100,000">Más de $100,000</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Notas (Opcional)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows="2" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Certificaciones requeridas, tiempos, etc." />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-lg font-bold shadow-md shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Registrando...
                </>
              ) : (
                'Completar Registro'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
