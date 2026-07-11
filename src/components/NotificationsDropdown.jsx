import { useEffect, useState, useRef } from 'react';
import { Bell, Clock, FileText, CreditCard, Truck, Package, MessageSquare } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { formatDate } from '../utils/format';

const NOTIF_ICONS = {
  order_change: Package,
  new_quote: MessageSquare,
  export_doc: FileText,
  payment_success: CreditCard,
  shipped: Truck,
};

const NOTIF_COLORS = {
  order_change: 'text-blue-600 bg-blue-50',
  new_quote: 'text-amber-600 bg-amber-50',
  export_doc: 'text-emerald-600 bg-emerald-50',
  payment_success: 'text-emerald-600 bg-emerald-50',
  shipped: 'text-primary bg-primary-50',
};

export default function NotificationsDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-1.5 rounded-lg hover:bg-stone-100 transition"
      >
        <Bell className="h-5 w-5 text-ink-muted" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-stone-200 z-50 max-h-[500px] flex flex-col">
          <div className="flex items-center justify-between p-3 border-b border-stone-100">
            <h3 className="text-sm font-semibold text-ink">Notificaciones</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="text-xs text-primary hover:text-primary-600 transition">
                Marcar todas leídas
              </button>
            )}
          </div>

          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-ink-muted">
                <Bell className="h-8 w-8 mx-auto mb-2 text-ink-muted/30" />
                No hay notificaciones
              </div>
            ) : (
              notifications.map(n => {
                const Icon = NOTIF_ICONS[n.notif_type] || Bell;
                const colorClasses = NOTIF_COLORS[n.notif_type] || 'text-ink-muted bg-stone-50';
                return (
                  <button
                    key={n.id}
                    onClick={() => markAsRead(n.id)}
                    className={`w-full text-left p-3 flex gap-3 hover:bg-stone-50 transition border-b border-stone-50 last:border-0 ${!n.is_read ? 'bg-primary-50/30' : ''}`}
                  >
                    <div className={`p-2 rounded-lg shrink-0 ${colorClasses}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!n.is_read ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
                        {n.title}
                      </p>
                      {n.message && (
                        <p className="text-xs text-ink-muted/70 mt-0.5 line-clamp-2">{n.message}</p>
                      )}
                      <p className="text-[10px] text-ink-muted/50 mt-1">
                        {formatDate(n.created_at)}
                      </p>
                    </div>
                    {!n.is_read && (
                      <div className="shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
