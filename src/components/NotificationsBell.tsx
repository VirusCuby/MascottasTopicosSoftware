'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setNotifications([]);
        return;
      }

      const response = await apiClient.getNotifications(true); // Get only unread
      if (response.error) {
        console.error('Error fetching notifications:', response.error);
        return;
      }
      if (response.data) {
        setNotifications(response.data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
      // Silently fail - don't show error to user for background fetches
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al montar, patrón intencional
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await apiClient.markNotificationAsRead(id);
      setNotifications(notifications.filter((n) => n.id !== id));
    } catch {
      toast.error('Error al marcar la notificación como leída');
    }
  };

  const handleMarkAllAsRead = async () => {
    setIsLoading(true);
    try {
      await apiClient.markAllNotificationsAsRead();
      setNotifications([]);
      setIsOpen(false);
    } catch {
      toast.error('Error al marcar todas las notificaciones como leídas');
    } finally {
      setIsLoading(false);
    }
  };

  const unreadCount = notifications.length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-ink/70 hover:text-ink transition-colors"
        aria-label="Notificaciones"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 text-[10px] font-bold leading-none text-white bg-coral rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 mt-2 w-80 bg-white stitched-border rounded-tag shadow-lg z-50"
          >
            <div className="p-4 border-b border-ink/10 flex justify-between items-center">
              <h3 className="font-display text-lg font-semibold text-ink">Notificaciones</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  disabled={isLoading}
                  className="text-sm text-marigold hover:text-marigold/80 disabled:opacity-50"
                >
                  {isLoading ? 'Marcando...' : 'Marcar todas como leídas'}
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-ink/50">No tienes notificaciones nuevas</div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-4 border-b border-ink/5 hover:bg-ink/5 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-ink">{notification.title}</h4>
                        <p className="text-sm text-ink/70 mt-1">{notification.message}</p>
                        <p className="text-xs text-ink/40 mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="text-ink/40 hover:text-ink ml-2"
                        aria-label="Cerrar"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
