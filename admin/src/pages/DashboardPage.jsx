import { useState, useEffect } from 'react';
import { Package, Users, MessageSquare, UserCheck, UserCircle, Users2, Calendar, Newspaper, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import StatsCard from '../components/Dashboard/StatsCard';
import { BarChartWidget, LineChartWidget, PieChartWidget } from '../components/Dashboard/Charts';
import { dashboardService } from '../services';

const statusColors = {
  pending: 'bg-warning/10 text-warning',
  reviewed: 'bg-primary/10 text-primary',
  quoted: 'bg-success/10 text-success',
  closed: 'bg-gray-100 text-ink-muted',
  rejected: 'bg-danger/10 text-danger',
};

const statusLabels = {
  pending: 'Pendiente',
  reviewed: 'Revisada',
  quoted: 'Cotizada',
  closed: 'Cerrada',
  rejected: 'Rechazada',
};

export default function DashboardPage() {
  const [stats, setStats] = useState({ products: 0, producers: 0, inquiries: 0, users: 0, profiles: 0, team: 0, events: 0, news: 0 });
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [s, recent] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentInquiries(),
      ]);
      setStats(s);
      setRecentInquiries(recent);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="animate-slide-up">
        <h1 className="text-2xl font-display font-bold text-ink">Panel de Control</h1>
        <p className="text-ink-muted text-sm mt-1">Resumen general del sistema AgroAncash Exportaciones</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <StatsCard
          title="Productos"
          value={stats.products}
          change={12}
          changeType="up"
          icon={Package}
          color="purple"
          to="/products"
        />
        <StatsCard
          title="Productores"
          value={stats.producers}
          change={8}
          changeType="up"
          icon={Users}
          color="pink"
          to="/producers"
        />
        <StatsCard
          title="Perfiles"
          value={stats.profiles}
          icon={UserCircle}
          color="blue"
          to="/profiles"
        />
        <StatsCard
          title="Equipo"
          value={stats.team}
          icon={Users2}
          color="teal"
          to="/team"
        />
        <StatsCard
          title="Eventos"
          value={stats.events}
          icon={Calendar}
          color="indigo"
          to="/events"
        />
        <StatsCard
          title="Noticias"
          value={stats.news}
          icon={Newspaper}
          color="red"
          to="/news"
        />
        <StatsCard
          title="Consultas"
          value={stats.inquiries}
          change={-3}
          changeType="down"
          icon={MessageSquare}
          color="green"
          to="/inquiries"
        />
        <StatsCard
          title="Usuarios"
          value={stats.users}
          change={15}
          changeType="up"
          icon={UserCheck}
          color="orange"
          to="/users"
        />
      </div>

      {/* Recent Inquiries */}
      <div className="admin-card-hover animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-display font-bold text-ink">Consultas Recientes</h3>
          <a href="/inquiries" className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
            Ver todas <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="space-y-3">
          {recentInquiries.length === 0 ? (
            <p className="text-ink-muted text-sm text-center py-8">No hay consultas recientes</p>
          ) : (
            recentInquiries.map((inquiry) => (
              <div key={inquiry.id} className="flex items-center justify-between p-3 rounded-lg bg-bg-subtle/50 hover:bg-bg-subtle transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{inquiry.contact_name || 'Sin nombre'}</p>
                    <p className="text-xs text-ink-muted">
                      {inquiry.products?.name || 'Producto'} · {new Date(inquiry.created_at).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
                <span className={`admin-badge ${statusColors[inquiry.status] || 'admin-badge-neutral'} text-xs`}>
                  {statusLabels[inquiry.status] || inquiry.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}