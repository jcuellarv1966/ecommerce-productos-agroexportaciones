import { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isMobile = useIsMobile();
  
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);
  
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
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
        isMobile={isMobile}
        isMobileOpen={isMobileSidebarOpen}
        onClose={closeMobileSidebar}
      />
      
      {/* Main Content */}
      <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'} min-h-screen`}>
        <Header 
          onMenuToggle={() => setIsMobileSidebarOpen(true)} 
          isMobile={isMobile}
          isMobileOpen={isMobileSidebarOpen}
          onCloseSidebar={closeMobileSidebar}
        />
        
        <main className="p-4 sm:p-6 lg:p-8 animate-fade-in pb-20 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}