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
        <div className="space-y-1 flex-1">
          <p className="text-xs font-medium text-ink-muted/80 uppercase tracking-wide">{title}</p>
          <p className="text-xl font-display font-bold text-ink">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${changeType === 'up' ? 'text-success' : 'text-danger'}`}>              
              {changeType === 'up' ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>{changeType === 'up' ? '+' : ''}{change}%</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg ${iconBgMap[color]} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>            
            <Icon className={`w-5 h-5 ${iconColorMap[color]}`} />
          </div>
        )}
      </div>
    </div>
  );
}