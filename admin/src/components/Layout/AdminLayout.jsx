import { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
}

export default function AdminLayout() {
  const { user, loading } = useAuth();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isMobile = useIsMobile();
  
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (isMobile && isMobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
    document.body.style.overflow = '';
  }, [isMobile, isMobileSidebarOpen]);
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-ink-muted text-sm">Cargando panel...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return (
    <div className="min-h-screen bg-bg overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar
        isMobile={isMobile}
        isMobileOpen={isMobileSidebarOpen}
        onClose={closeMobileSidebar}
      />

      {/* Mobile scrim */}
      {isMobile && isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm animate-fade-in lg:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      {/* Main Content */}
      <div className="min-h-screen lg:ml-72">
        <Header
          onMenuToggle={() => setIsMobileSidebarOpen(true)}
          isMobile={isMobile}
          isMobileOpen={isMobileSidebarOpen}
          onCloseSidebar={closeMobileSidebar}
        />

        <main key={location.pathname} className="p-4 sm:p-6 animate-fade-in pb-20 lg:pb-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}