import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useDashboard } from './DashboardProvider.js';
import NotificationsPanel from './NotificationsPanel.js';

/**
 * The notifications behind the bell, for a bell drawn by the project:
 * fetched on mount and every 30 seconds, with marking one or all as read.
 *
 * @param {string} [listPath='/notifications']
 * @param {string} [markAllPath='/notifications/mark-read'] - POSTed to mark all read
 * @param {string | ((id) => string)} [markOnePath] - POSTed to mark one read;
 *   a string with ':id' in it, or a function of the id
 * @param {(item) => object} [map] - Turns one of the API's items into what the bell shows
 * @returns {{ notifications, unreadCount, refresh, markRead(id), markAllRead() }}
 *   markRead and markAllRead resolve when done and reject on failure, so the
 *   caller can say so.
 */
export function useNotifications({ listPath = '/notifications', markAllPath = '/notifications/mark-read', markOnePath, map } = {}) {
  const { api } = useDashboard();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const latest = useRef({ listPath, map });
  latest.current = { listPath, map };

  const fetchNotifications = async (isCancelled = () => false) => {
    try {
      const res = await api.get(latest.current.listPath);
      if (isCancelled()) return;
      const payload = res.data;
      const raw = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
      const items = latest.current.map ? raw.map(latest.current.map) : raw;
      setNotifications(items);
      setUnreadCount(items.filter(n => !n.read_at).length);
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchNotifications(() => cancelled);
    const interval = setInterval(() => fetchNotifications(() => cancelled), 30000);
    return () => { cancelled = true; clearInterval(interval); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch on mount, then every 30 seconds
  }, []);

  const markAllRead = async () => {
    await api.post(markAllPath);
    setNotifications((list) => list.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
    setUnreadCount(0);
    fetchNotifications();
  };

  const markRead = async (id) => {
    if (!markOnePath) throw new Error('useNotifications: markOnePath is needed to mark one notification read');
    const path = typeof markOnePath === 'function' ? markOnePath(id) : markOnePath.replace(':id', encodeURIComponent(id));
    await api.post(path);
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read_at: n.read_at || new Date().toISOString() } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    fetchNotifications();
  };

  return { notifications, unreadCount, refresh: fetchNotifications, markRead, markAllRead };
}

/**
 * The header's notifications bell (for DashboardProvider `shell.Notifications`):
 * the workspace's latest notifications from okjt/laravel-kit's
 * NotificationController (GET /notifications), refreshed every 30 seconds,
 * in the kit's NotificationsPanel, with "Mark All Read". A notification with a
 * `link` opens that page, one without shows its whole message; with
 * `markOnePath` that marks it read, and each has a button that only does so.
 * It closes on a click outside it and on Escape.
 *
 * An app with its own notifications API says where they are and how each
 * one reads:
 *
 * @param {string} [listPath='/notifications']
 * @param {string} [markAllPath='/notifications/mark-read'] - POSTed by "Mark all read"
 * @param {string | ((id) => string)} [markOnePath] - for marking one read (see useNotifications)
 * @param {(item) => { id, title, message, link, icon, avatar, read_at, created_at, time }} [map]
 *   - Turns one of the API's items into what the bell shows
 *
 * An app whose bell or panel looks different draws that one, keeping the kit's behaviour
 * (fetching, polling, marking read, opening and closing):
 * @param {(bell) => node} [renderButton] - bell: { open, toggle, unreadCount }
 * @param {(bell) => node} [renderPanel]  - bell: { notifications, unreadCount,
 *   markRead, markAllRead, close, refresh }; shown while open
 */
export default function NotificationsBell({ listPath = '/notifications', markAllPath = '/notifications/mark-read', markOnePath, map, renderButton, renderPanel }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { notifications, unreadCount, refresh, markRead, markAllRead } = useNotifications({ listPath, markAllPath, markOnePath, map });
  const [showNotifications, setShowNotifications] = useState(false);
  const rootRef = useRef(null);
  const toggle = () => setShowNotifications((v) => !v);
  const close = () => setShowNotifications(false);

  // Close on a click outside the bell, and on Escape.
  useEffect(() => {
    if (!showNotifications) return undefined;
    const onPointerDown = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setShowNotifications(false); };
    const onKey = (e) => { if (e.key === 'Escape') setShowNotifications(false); };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [showNotifications]);

  // A failure is said in the panel, until the next try works.
  const tell = (work) => work.then(() => setError(''), () => setError("That didn't save. Check your connection and try again."));

  const bell = { open: showNotifications, toggle, close, unreadCount, notifications, markRead, markAllRead, refresh };

  return (
    <div className="relative" ref={rootRef}>
      {renderButton ? renderButton(bell) : (
        <button
          onClick={toggle}
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          aria-haspopup="true"
          aria-expanded={showNotifications}
          className="relative p-2 rounded-xl hover:bg-contrast/5"
        >
          <Bell className="w-5 h-5 text-soft" />
          <span
            className="absolute top-1 right-1 w-2 h-2 rounded-full"
            style={{ background: 'var(--color-accent)', display: unreadCount > 0 ? 'block' : 'none' }}
          />
        </button>
      )}

      {renderPanel ? showNotifications && renderPanel(bell) : (
        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full right-0 z-50 mt-2 w-96 origin-top-right max-sm:fixed max-sm:inset-x-4 max-sm:top-16 max-sm:mt-0 max-sm:w-auto"
            >
              <NotificationsPanel
                notifications={notifications}
                unreadCount={unreadCount}
                error={error}
                onOpen={(n) => { close(); navigate(n.link); }}
                onMarkRead={markOnePath ? (id) => tell(markRead(id)) : undefined}
                onMarkAllRead={() => tell(markAllRead())}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
