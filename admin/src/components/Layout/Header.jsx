import { Bell, Search, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';

export default function Header({ onMenuToggle, isMobile = false, isMobileOpen = false, onCloseSidebar }) {
  const { profile } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const today = new Date().toLocaleDateString('es-ES', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const headerClasses = `h-16 bg-white/95 backdrop-blur-md border-b border-border/50 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 transition-all duration-300 ${scrolled ? 'shadow-card' : ''}`;
  
  return (
    <header className={headerClasses}>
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
          <h2 className="text-base lg:text-lg font-display font-bold text-ink capitalize truncate">
            {today}
          </h2>
        </div>
      </div>
      
      <div className="flex items-center gap-2 lg:gap-3">
        {/* Search */}
        <div className="relative">
          {isSearchOpen ? (
            <div className="absolute right-0 top-full mt-2 w-72 lg:w-80 bg-white rounded-xl shadow-card border border-border/50 p-2 animate-slide-down z-50">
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
        <button className="relative p-2.5 rounded-xl hover:bg-bg-subtle transition-colors group">
          <Bell className="w-5 h-5 text-ink-muted group-hover:text-ink" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full animate-pulse" />
        </button>
        
        {/* User Menu */}
        <div className="flex items-center gap-2 lg:gap-3 pl-2 lg:pl-3 border-l border-border/50">
          <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm border border-primary/20">
            {profile?.full_name?.charAt(0) || 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-ink truncate max-w-32 lg:max-w-none">{profile?.full_name || 'Admin'}</p>
            <p className="text-xs text-ink-muted truncate">Administrador</p>
          </div>
        </div>
      </div>
    </header>
  );
}