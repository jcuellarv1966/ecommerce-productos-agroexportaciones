import { TrendingUp, TrendingDown } from 'lucide-react';

const colorMap = {
  purple: 'bg-primary/10',
  pink: 'bg-accent/10',
  green: 'bg-success/10',
  orange: 'bg-warning/10',
};

const iconBgMap = {
  purple: 'bg-primary',
  pink: 'bg-accent',
  green: 'bg-success',
  orange: 'bg-warning',
};

const iconColorMap = {
  purple: 'text-white',
  pink: 'text-white',
  green: 'text-white',
  orange: 'text-white',
};

export default function StatsCard({ title, value, change, changeType = 'up', icon: Icon, color = 'purple' }) {
  return (
    <div className="admin-card-hover relative overflow-hidden animate-fade-in group">
      <div className={`absolute top-0 left-0 w-full h-1 ${iconBgMap[color]}`} />
      
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <p className="text-sm font-medium text-ink-muted/80">{title}</p>
          <p className="text-2xl font-display font-bold text-ink">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${changeType === 'up' ? 'text-success' : 'text-danger'}`}>              
              {changeType === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>{changeType === 'up' ? '+' : ''}{change}%</span>
              <span className="text-ink-soft font-normal ml-1">vs mes anterior</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-xl ${iconBgMap[color]} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>            
            <Icon className={`w-6 h-6 ${iconColorMap[color]}`} />
          </div>
        )}
      </div>
    </div>
  );
}