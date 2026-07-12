import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Save, ArrowLeft, Loader2, CheckCircle, AlertCircle, Camera, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../backend/authService';
import { uploadAvatar } from '../lib/cloudinary';
import { opportunitiesService } from '../backend/opportunitiesService';

export default function ProfilePage() {
  const { profile, session, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    country: '',
    phone: '',
    email: '',
    bio: '',
    avatar_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState(null);
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setMessage(null);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'El archivo debe ser una imagen.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'La imagen no debe superar 5MB.' });
      return;
    }

    setUploadingAvatar(true);
    setMessage(null);

    try {
      const url = await uploadAvatar(file);
      setPreviewAvatar(url);
      setForm((f) => ({ ...f, avatar_url: url }));
      setMessage({ type: 'success', text: 'Imagen subida. Guarda los cambios para confirmar.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Error al subir la imagen.' });
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = () => {
    setPreviewAvatar(null);
    setForm((f) => ({ ...f, avatar_url: '' }));
    setMessage({ type: 'success', text: 'Avatar eliminado. Guarda los cambios para confirmar.' });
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
        email: profile.email || session?.user?.email || '',
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
      });
      setPreviewAvatar(profile.avatar_url || null);
    }
  }, [profile, session]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (profile?.role === 'producer') {
        try {
          setLoadingRecs(true);
          // Obtenemos oportunidades y mostramos las mejores (simulado matching simple)
          const opps = await opportunitiesService.getOpportunities();
          // Solo mostrar algunas oportunidades de Perú de compradores de alto valor
          setRecommendations(opps.filter(o => o.profiles?.country && ['Peru', 'Perú', 'PE'].includes(o.profiles.country)).slice(0, 3));
        } catch (err) {
          // silent — recommendations are non-critical
        } finally {
          setLoadingRecs(false);
        }
      }
    };
    
    if (profile) fetchRecommendations();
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
            <div className="relative">
              {previewAvatar ? (
                <img
                  src={previewAvatar}
                  alt={form.full_name || 'Avatar'}
                  className="w-20 h-20 rounded-full object-cover border-2 border-primary"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center">
                  <UserCircle className="h-10 w-10" />
                </div>
              )}
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md cursor-pointer hover:bg-primary-50 transition-colors border-2 border-primary"
                title="Cambiar avatar"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-4 w-4 text-primary animate-spin" />
                ) : (
                  <Camera className="h-4 w-4 text-primary" />
                )}
                <input
                  ref={fileInputRef}
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploadingAvatar || saving}
                />
              </label>
              {previewAvatar && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-danger text-white rounded-full flex items-center justify-center shadow-md hover:bg-danger-600 transition-colors"
                  title="Eliminar avatar"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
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
                    ? 'bg-green-50 text-ink border-green-200'
                    : 'bg-danger/10 text-danger border-danger/20'
                }`}
              >
                {message.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label className="label">Nombre completo</label>
                <input
                  required
                  className="input"
                  value={form.full_name}
                  onChange={update('full_name')}
                  disabled={saving}
                />
              </div>
              <div className="sm:col-span-3">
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
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={update('email')}
                  placeholder="correo@ejemplo.com"
                  disabled={saving}
                />
              </div>
              <div className="sm:col-span-3">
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
        
        {/* Recomendaciones (Solo para Productores) */}
        {profile?.role === 'producer' && (
          <div className="mt-8 bg-surface rounded-2xl p-6 md:p-8 border border-line shadow-sm">
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
              <span className="bg-primary/10 text-primary p-2 rounded-lg">⭐</span>
              Compradores Sugeridos para Ti
            </h3>
            
            {loadingRecs ? (
              <div className="flex justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : recommendations.length === 0 ? (
              <p className="text-ink-muted text-sm text-center py-4">No hay recomendaciones disponibles en este momento.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommendations.map(rec => (
                  <div key={rec.id} className="border border-line rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-1 rounded-full capitalize">
                        {rec.product_category?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="font-medium text-ink text-sm">{rec.profiles?.full_name}</p>
                    <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                      <ArrowLeft className="w-3 h-3 rotate-180" /> {rec.profiles?.country}
                    </p>
                    <div className="mt-3 text-xs bg-gray-50 p-2 rounded text-ink-muted">
                      Volumen: {rec.estimated_quantity || 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-6 text-center">
              <button 
                onClick={() => navigate('/oportunidades')}
                className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
              >
                Ver todas las oportunidades comerciales &rarr;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
