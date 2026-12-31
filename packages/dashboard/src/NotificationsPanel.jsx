import { useState } from 'react';
import { Bell, BellRing, Calendar, Check, CheckCheck, CheckCircle, Gift, Mail, Settings, UserPlus } from 'lucide-react';
import CardTitle from './CardTitle.js';
import DashboardIcon from './DashboardIcon.js';
import ScrollRegion from './ScrollRegion.js';
import { useComponentDefaults } from './DashboardProvider.js';

const ICONS = { bell: BellRing, user_plus: UserPlus, gift: Gift, mail: Mail, calendar: Calendar, check: CheckCircle, settings: Settings };

function timeAgo(date) {
  const then = new Date(date);
  if (!date || Number.isNaN(then.getTime())) return '';
  const minutes = Math.floor((Date.now() - then) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`;
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(then.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
}

/** Today, the six days before it, and the rest; an empty group is left out. Without dates, one list. */
function byDay(list) {
  if (!list.some((n) => n.created_at)) return [['', list]];
  const today = new Date().setHours(0, 0, 0, 0);
  const groups = [['Today', []], ['This Week', []], ['Earlier', []]];
  for (const n of list) {
    const at = new Date(n.created_at).getTime();
    groups[at >= today ? 0 : at >= today - 6 * 864e5 ? 1 : 2][1].push(n);
  }
  return groups.filter(([, items]) => items.length);
}

function Row({ item: n, open, onOpen, onMarkRead }) {
  const unread = !n.read_at;
  const Tag = onOpen ? 'button' : 'div';
  return (
    <li className="relative">
      <Tag
        {...(onOpen ? { type: 'button', onClick: onOpen, 'aria-expanded': n.link ? undefined : open } : {})}
        className={`flex w-full items-start gap-3 rounded-xl py-2.5 pl-2.5 pr-11 text-left ${unread ? 'bg-contrast/5' : ''} ${onOpen ? 'transition-colors hover:bg-contrast/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50' : ''}`}
      >
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-contrast/10 bg-accent/10 text-accent-dark">
          {n.avatar
            ? <img src={n.avatar} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            : <DashboardIcon icon={n.icon} fallback={ICONS[n.icon] || BellRing} className="h-4 w-4" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block text-sm leading-snug text-ink [overflow-wrap:anywhere] ${unread ? 'font-semibold' : 'font-medium'} ${open ? '' : 'line-clamp-2'}`}>
            {n.title || 'Notification'}{unread && <span className="sr-only"> (unread)</span>}
          </span>
          {n.message && <span className={`mt-0.5 block text-sm leading-snug text-body [overflow-wrap:anywhere] ${open ? '' : 'line-clamp-2'}`}>{n.message}</span>}
          <span className="mt-1 block text-xs text-soft">{n.time ?? timeAgo(n.created_at)}</span>
        </span>
      </Tag>
      {unread && (onMarkRead ? (
        <button type="button" onClick={onMarkRead} aria-label={`Mark as read: ${n.title || 'Notification'}`} title="Mark as Read"
          className="group absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full text-soft hover:bg-contrast/10 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent group-hover:hidden group-focus-visible:hidden" />
          <Check aria-hidden="true" className="hidden h-4 w-4 group-hover:block group-focus-visible:block" />
        </button>
      ) : <span aria-hidden="true" className="absolute right-4 top-4 h-2 w-2 rounded-full bg-accent" />)}
    </li>
  );
}

/**
 * What opens under the bell: the notifications by day, in the opposite colours
 * of the dashboard as the side panel is (dark on a light one, light on a dark
 * one), with the drawing at its foot. NotificationsBell shows it by itself;
 * this is for a bell or a page of a project's own.
 *
 * `componentDefaults: { NotificationsPanel: { contrast: false } }` gives it the
 * other cards' colours.
 *
 * @param {Array}    notifications - [{ id, title, message?, link?, icon?, avatar?, read_at, created_at, time? }]
 *                                   icon: one of the kit's names, or anything the project's `iconFor` draws;
 *                                   `time` is shown in place of "2h ago"
 * @param {number}   [unreadCount]
 * @param {Function} [onOpen]        - (notification) => void, for one with a link. One without opens its whole message here
 * @param {Function} [onMarkRead]    - (id) => void; adds the button to each unread one
 * @param {Function} [onMarkAllRead]
 * @param {string}   [error]         - Something that failed, said under the title
 * @param {boolean}  [contrast=true]
 * @param {string}   [className]
 */
export default function NotificationsPanel(ownProps) {
  const {
    title = 'Notifications', emptyText = "You're all caught up", notifications = [], unreadCount = notifications.filter((n) => !n.read_at).length,
    onOpen, onMarkRead, onMarkAllRead, error, contrast = true, className = '',
  } = useComponentDefaults('NotificationsPanel', ownProps);
  const [openId, setOpenId] = useState(null);

  // One with a page goes there; one with a message shows all of it, here.
  const opener = (n) => {
    if (n.link ? !onOpen : !n.message) return undefined;
    return () => {
      if (!n.read_at) onMarkRead?.(n.id);
      if (n.link) onOpen(n);
      else setOpenId((id) => (id === n.id ? null : n.id));
    };
  };

  return (
    <div
      role="region"
      aria-label={title}
      data-notifications-panel
      className={`relative isolate flex max-h-[min(34rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-2xl border border-contrast/15 bg-[var(--okjt-glass-solid,var(--color-surface))] text-body shadow-xl${contrast ? ' okjt-contrast' : ''} ${className}`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-[var(--okjt-drawing,var(--color-accent))] print:hidden ${notifications.length ? 'opacity-10' : 'opacity-50'}`}
        style={{ mask: 'var(--okjt-drawing-lines, linear-gradient(transparent, transparent)) right bottom / cover no-repeat, linear-gradient(to top, #000, transparent)', maskComposite: 'intersect' }} />
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 pb-2">
        <CardTitle size="sm" plainClassName="text-base font-semibold text-ink"
          end={unreadCount > 0 ? <span className="ml-0.5 text-xs font-semibold tabular-nums text-soft">{unreadCount}<span className="sr-only"> unread</span></span> : null}>
          {title}
        </CardTitle>
        {unreadCount > 0 && onMarkAllRead && (
          <button type="button" onClick={onMarkAllRead}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-soft transition-colors hover:bg-contrast/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
            <CheckCheck aria-hidden="true" className="h-4 w-4" />Mark All Read
          </button>
        )}
      </div>
      {error && <p role="alert" className="shrink-0 px-4 pb-2 text-xs text-ink">{error}</p>}
      {notifications.length ? (
        <ScrollRegion label={`${title}, the list`} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-2 pb-3 pt-1">
          {byDay(notifications).map(([day, items]) => (
            <section key={day}>
              {day && <h3 className="px-2.5 pb-1.5 text-xs font-semibold text-soft">{day}</h3>}
              <ul className="space-y-1">
                {items.map((n) => (
                  <Row key={n.id} item={n} open={openId === n.id} onOpen={opener(n)} onMarkRead={onMarkRead && (() => onMarkRead(n.id))} />
                ))}
              </ul>
            </section>
          ))}
        </ScrollRegion>
      ) : (
        <div className="flex flex-col items-center gap-3 px-6 pb-14 pt-8 text-center">
          <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full border border-contrast/10 bg-accent/10 text-accent-dark"><Bell className="h-5 w-5" /></span>
          <p className="text-sm font-medium text-ink">{emptyText}</p>
        </div>
      )}
    </div>
  );
}
