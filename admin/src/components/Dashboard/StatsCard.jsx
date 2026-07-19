import { TrendingUp, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const colorMap = {
  purple: 'bg-primary/10',
  pink: 'bg-accent/10',
  green: 'bg-success/10',
  orange: 'bg-warning/10',
  blue: 'bg-blue-100',
  teal: 'bg-teal-100',
  indigo: 'bg-indigo-100',
  red: 'bg-red-100',
};

const iconBgMap = {
  purple: 'bg-primary',
  pink: 'bg-accent',
  green: 'bg-success',
  orange: 'bg-warning',
  blue: 'bg-blue-500',
  teal: 'bg-teal-500',
  indigo: 'bg-indigo-500',
  red: 'bg-red-500',
};

const iconColorMap = {
  purple: 'text-white',
  pink: 'text-white',
  green: 'text-white',
  orange: 'text-white',
  blue: 'text-white',
  teal: 'text-white',
  indigo: 'text-white',
  red: 'text-white',
};

export default function StatsCard({ title, value, change, changeType = 'up', icon: Icon, color = 'purple', to, alert = false }) {
  const content = (
    <div className={`admin-card-hover relative overflow-hidden animate-fade-in group cursor-pointer ${alert ? 'ring-2 ring-warning/40' : ''}`}>
      <div className={`absolute top-0 left-0 w-full h-1 ${iconBgMap[color]}`} />
      {alert && (
        <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
          <span className="animate-pulse-soft absolute inline-flex h-full w-full rounded-full bg-warning opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-warning" />
        </span>
      )}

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

  if (to) {
    return <Link to={to}>{content}</Link>;
  }

  return content;
}