import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Users,
  MessageSquare,
  Award,
  Calendar,
  FileText,
  Newspaper,
  Settings,
  ChevronLeft,
  Sprout,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Productos' },
  { to: '/producers', icon: Users, label: 'Productores' },
  { to: '/inquiries', icon: MessageSquare, label: 'Consultas' },
  { to: '/certifications', icon: Award, label: 'Certificaciones' },
  { to: '/events', icon: Calendar, label: 'Eventos' },
  { to: '/documents', icon: FileText, label: 'Documentos' },
  { to: '/news', icon: Newspaper, label: 'Noticias' },
];

export default function Sidebar({ collapsed, onToggle, isMobile = false, isMobileOpen = false, onClose }) {
  const { signOut, profile } = useAuth();
  const location = useLocation();
  
  const sidebarClasses = `fixed left-0 top-0 h-screen bg-sidebar z-40 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col shadow-sidebar ${collapsed ? 'w-20' : 'w-72'} ${isMobile ? (isMobileOpen ? 'translate-x-0' : '-translate-x-full') : ''}`;
  
  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isMobileOpen && (
        <div 
          className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-30 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}
      
      <aside className={sidebarClasses}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center flex-shrink-0 shadow-sm">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-white font-display font-bold text-base leading-tight">AgroAncash</h1>
              <p className="text-white/40 text-xs">Panel Admin</p>
            </div>
          )}
          {isMobile && (
            <button
              onClick={onClose}
              className="ml-auto p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto scrollbar-thin">
          {!collapsed && (
            <div className="px-4 py-2 mb-3">
              <p className="text-white/30 text-xs font-semibold uppercase tracking-wider">Menú Principal</p>
            </div>
          )}
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'} group`}
                title={collapsed ? item.label : undefined}
                onClick={isMobile ? onClose : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {isActive && !collapsed && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </NavLink>
            );
          })}
        </nav>
        
        {/* Footer */}
        <div className="border-t border-white/10 p-4 space-y-3">
          {!collapsed && profile && (
            <div className="px-4 py-3 mb-2 rounded-xl bg-white/5 backdrop-blur-sm">
              <p className="text-white text-sm font-medium truncate mb-1">{profile.full_name || 'Admin'}</p>
              <p className="text-white/40 text-xs truncate">{profile.role}</p>
            </div>
          )}
          
          <button
            onClick={signOut}
            className="sidebar-link-inactive w-full group"
            title={collapsed ? 'Cerrar sesión' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
            {!collapsed && <span>Cerrar Sesión</span>}
          </button>
          
          {!isMobile && (
            <button
              onClick={onToggle}
              className="sidebar-link-inactive w-full group"
              title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              <ChevronLeft className={`w-5 h-5 flex-shrink-0 transition-all group-hover:scale-110 ${collapsed ? 'rotate-180' : ''}`} />
              {!collapsed && <span>Colapsar Menú</span>}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}