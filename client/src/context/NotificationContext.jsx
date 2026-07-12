import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const NotificationContext = createContext({});

export const useNotifications = () => useContext(NotificationContext);

const UNREAD_KEY = 'agroancash_unread';
const POLL_INTERVAL = 15000;

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(() => {
    try {
      return parseInt(localStorage.getItem(UNREAD_KEY) || '0', 10);
    } catch {
      return 0;
    }
  });
  const knownIdsRef = useRef(new Set());

  const persistUnread = useCallback((count) => {
    setUnreadCount(prev => {
      const next = typeof count === 'function' ? count(prev) : count;
      try { localStorage.setItem(UNREAD_KEY, String(next)); } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      persistUnread(0);
      return;
    }

    const load = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
        setNotifications(data);
        persistUnread(data.filter(n => !n.is_read).length);
        knownIdsRef.current = new Set(data.map(n => n.id));
      }
    };

    const poll = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
        const newNotifs = data.filter(n => !knownIdsRef.current.has(n.id));
        if (newNotifs.length > 0) {
          setNotifications(prev => [...newNotifs, ...prev]);
          persistUnread(c => c + newNotifs.filter(n => !n.is_read).length);
          newNotifs.forEach(n => knownIdsRef.current.add(n.id));
        }
      }
    };

    load();
    const interval = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [user?.id]);

  const markAsRead = useCallback(async (notificationId) => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
      .eq('user_id', user?.id);

    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
    );
    persistUnread(c => Math.max(0, c - 1));
  }, [user?.id, persistUnread]);

  const markAllAsRead = useCallback(async () => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user?.id)
      .eq('is_read', false);

    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    persistUnread(0);
  }, [user?.id, persistUnread]);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
}
