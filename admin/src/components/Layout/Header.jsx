import { Bell, Search, Menu, X, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CRUDModal from '../Tables/CRUDModal';
import { profilesService } from '../../services';

export default function Header({ onMenuToggle, isMobile = false, isMobileOpen = false, onCloseSidebar }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: '', company_name: '', country: '' });
  const userMenuRef = useRef(null);

  useEffect(() => {
    if (isProfileModalOpen && profile) {
      setForm({
        full_name: profile.full_name || '',
        company_name: profile.company_name || '',
        country: profile.country || '',
      });
    }
  }, [isProfileModalOpen, profile]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    await profilesService.update(profile.id, form);
    setSaving(false);
    setIsProfileModalOpen(false);
    navigate('/dashboard');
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
          {/* Search */}
          <div className="relative">
            {isSearchOpen ? (
              <div className="absolute right-0 top-full mt-2 w-72 lg:w-80 bg-white rounded-xl shadow-card border border-border/50 p-2 z-50">
                <div className="flex items-center gap-2 bg-bg-subtle rounded-lg px-3 py-2">
                  <Search className="w-4 h-4 text-ink-soft" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    className="bg-transparent text-sm outline-none w-full placeholder:text-ink-soft"
                    autoFocus
                    onBlur={() => setIsSearchOpen(false)}
                  />
                  <button
                    onClick={() => setIsSearchOpen(false)}
                    className="text-ink-muted hover:text-ink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="hidden md:flex items-center gap-2 bg-bg-subtle hover:bg-bg-subtle/80 rounded-xl px-4 py-2.5 w-64 transition-all duration-200"
              >
                <Search className="w-4 h-4 text-ink-soft" />
                <span className="text-sm text-ink-muted truncate">Buscar...</span>
              </button>
            )}
          </div>
          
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
              <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm border border-primary/20">
                {profile?.full_name?.charAt(0) || 'A'}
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
    </>
  );
}