import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Save, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../backend/authService';

export default function ProfilePage() {
  const { profile, session, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    country: '',
    phone: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setMessage(null);
  };

  useEffect(() => {
    if (!authLoading && !session) {
      navigate('/login');
    }
  }, [session, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        company_name: profile.company_name || '',
        country: profile.country || '',
        phone: profile.phone || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const { data, error } = await updateMyProfile(form);
      if (error) throw error;

      await refreshProfile();
      setMessage({ type: 'success', text: 'Perfil actualizado exitosamente.' });
      setTimeout(() => navigate('/'), 800);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Error al actualizar el perfil.' });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] bg-cream animate-fade-in">
      <div className="container-page py-8 sm:py-12">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>

        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center">
              <UserCircle className="h-8 w-8" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-ink">Mi Perfil</h1>
              <p className="text-sm text-ink-muted">
                {profile?.role === 'producer' ? 'Productor / Cooperativa' : profile?.role === 'admin' ? 'Administrador' : 'Comprador / Importador'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-6">
            {message && (
              <div
                className={`flex items-center gap-2 p-3 rounded-md text-sm border ${
                  message.type === 'success'
                    ? 'bg-green-50 text-success border-green-200'
                    : 'bg-danger/10 text-danger border-danger/20'
                }`}
              >
                {message.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Nombre completo</label>
                <input
                  required
                  className="input"
                  value={form.full_name}
                  onChange={update('full_name')}
                  disabled={saving}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Empresa</label>
                <input
                  className="input"
                  value={form.company_name}
                  onChange={update('company_name')}
                  placeholder="Nombre de su empresa o cooperativa"
                  disabled={saving}
                />
              </div>
              <div>
                <label className="label">País</label>
                <input
                  className="input"
                  value={form.country}
                  onChange={update('country')}
                  placeholder="Ej: Perú"
                  disabled={saving}
                />
              </div>
              <div>
                <label className="label">Teléfono</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={update('phone')}
                  placeholder="+51 999 999 999"
                  disabled={saving}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Biografía / Descripción</label>
                <textarea
                  className="input min-h-[100px] resize-y"
                  value={form.bio}
                  onChange={update('bio')}
                  placeholder="Breve descripción profesional o de su empresa..."
                  disabled={saving}
                  rows={4}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-outline btn-sm"
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary btn-sm flex items-center gap-2"
                disabled={saving}
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
