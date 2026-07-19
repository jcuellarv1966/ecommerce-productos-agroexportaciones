import { Bell, Menu, X, User, LogOut, ChevronDown, Camera, Loader2, Moon, Sun, Palette } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import CRUDModal from '../Tables/CRUDModal';
import PaletteSelector from './PaletteSelector';
import { profilesService } from '../../services';
import { uploadAvatar, getAvatarUrl } from '../../lib/cloudinary';

export default function Header({ onMenuToggle, isMobile = false, isMobileOpen = false, onCloseSidebar }) {
  const { profile, signOut, refreshProfile } = useAuth();
  const { dark, toggleDark, themeStyle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showPaletteSelector, setShowPaletteSelector] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [form, setForm] = useState({ full_name: '', company_name: '', country: '', avatar_url: '' });
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const userMenuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isProfileModalOpen && profile) {
      setForm({
        full_name: profile.full_name || '',
        company_name: profile.company_name || '',
        country: profile.country || '',
        avatar_url: profile.avatar_url || '',
      });
      setPreviewAvatar(profile.avatar_url || null);
    }
  }, [isProfileModalOpen, profile]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(file);
      setPreviewAvatar(url);
      setForm((f) => ({ ...f, avatar_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = () => {
    setPreviewAvatar(null);
    setForm((f) => ({ ...f, avatar_url: '' }));
  };

  async function handleProfileSubmit(e) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    await profilesService.update(profile.id, form);
    await refreshProfile();
    setSaving(false);
    setIsProfileModalOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className="h-16 bg-white border-b border-border/50 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3 lg:gap-4">
          {isMobile ? (
            <>
              {isMobileOpen ? (
                <button
                  onClick={onCloseSidebar}
                  className="p-2 rounded-lg hover:bg-bg-subtle transition-colors"
                >
                  <X className="w-5 h-5 text-ink-muted" />
                </button>
              ) : (
                <button
                  onClick={onMenuToggle}
                  className="p-2 rounded-lg hover:bg-bg-subtle transition-colors"
                >
                  <Menu className="w-5 h-5 text-ink-muted" />
                </button>
              )}
            </>
          ) : (
            <button
              onClick={onMenuToggle}
              className="p-2 rounded-lg hover:bg-bg-subtle transition-colors lg:hidden"
            >
              <Menu className="w-5 h-5 text-ink-muted" />
            </button>
          )}
          
          <div className="min-w-0 flex-1">
            <h2 className="text-base lg:text-lg font-display font-bold text-ink truncate">
              Panel Admin
            </h2>
          </div>
        </div>
        
        <div className="flex items-center gap-2 lg:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleDark}
            className="p-2.5 rounded-xl hover:bg-bg-subtle transition-colors"
            title={dark ? 'Modo claro' : 'Modo oscuro'}
          >
            {dark ? <Sun className="w-5 h-5 text-ink-muted" /> : <Moon className="w-5 h-5 text-ink-muted" />}
          </button>

          {/* Palette Selector */}
          <button
            onClick={() => setShowPaletteSelector(true)}
            className="p-2.5 rounded-xl hover:bg-bg-subtle transition-colors"
            title="Personalizar colores"
          >
            <Palette className="w-5 h-5 text-ink-muted" />
          </button>

          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl hover:bg-bg-subtle transition-colors">
            <Bell className="w-5 h-5 text-ink-muted" />
          </button>
          
          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 lg:gap-3 pl-2 lg:pl-3 pr-2 lg:pr-3 border-l border-border/50 hover:bg-bg-subtle rounded-xl transition-colors"
            >
              <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full overflow-hidden flex items-center justify-center font-semibold text-sm border shrink-0"
                style={{ backgroundColor: themeStyle.primaryBgLight.backgroundColor, color: themeStyle.primary.color, borderColor: themeStyle.primaryBorderLight.borderColor }}>
                {profile?.avatar_url ? (
                  <img
                    src={getAvatarUrl(profile.avatar_url)}
                    alt={profile.full_name || ''}
                    className="block w-full h-full object-cover"
                  />
                ) : (
                  profile?.full_name?.charAt(0) || 'A'
                )}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-ink truncate max-w-32 lg:max-w-none">{profile?.full_name || 'Admin'}</p>
                <p className="text-xs text-ink-muted truncate">Administrador</p>
              </div>
              <ChevronDown className="w-4 h-4 text-ink-muted ml-1" />
            </button>
            
            {isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-card border border-border/50 py-2 z-50 animate-fade-in">
                <button
                  onClick={() => { setIsProfileModalOpen(true); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink hover:bg-bg-subtle transition-colors"
                >
                  <User className="w-4 h-4" />
                  Mi Perfil
                </button>
                <button
                  onClick={() => { signOut(); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink hover:bg-bg-subtle transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Profile Modal */}
      <CRUDModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Mi Perfil"
        onSubmit={handleProfileSubmit}
        loading={saving}
        submitLabel="Guardar cambios"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center font-bold text-xl border shrink-0"
                style={{ backgroundColor: themeStyle.primaryBgLight.backgroundColor, color: themeStyle.primary.color, borderColor: themeStyle.primaryBorderLight.borderColor }}>
                {previewAvatar ? (
                  <img
                    src={getAvatarUrl(previewAvatar)}
                    alt={form.full_name || 'Avatar'}
                    className="block w-full h-full object-cover"
                  />
                ) : (
                  form.full_name?.charAt(0) || 'A'
                )}
              </div>
              <label
                htmlFor="admin-avatar-upload"
                className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                title="Cambiar avatar"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" style={themeStyle.primaryText} />
                ) : (
                  <Camera className="h-3.5 w-3.5" style={themeStyle.primaryText} />
                )}
                <input
                  ref={fileInputRef}
                  id="admin-avatar-upload"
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
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                  title="Eliminar avatar"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-ink">{form.full_name || 'Sin nombre'}</p>
              <p className="text-xs text-ink-muted">Administrador</p>
            </div>
          </div>

          <div>
            <label className="admin-label">Nombre Completo</label>
            <input
              className="admin-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="admin-label">Empresa</label>
            <input
              className="admin-input"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">País</label>
            <input
              className="admin-input"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>
        </div>
      </CRUDModal>

      {showPaletteSelector && (
        <PaletteSelector onClose={() => setShowPaletteSelector(false)} />
      )}
    </>
  );
}