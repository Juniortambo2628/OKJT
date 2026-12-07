import { Clock, MapPin, Megaphone, Radio } from 'lucide-react';
import { getLiveStatus, formatTime } from './liveStatus.js';
import useNow from './useNow.js';
import Section from './Section.js';

/**
 * Now and next: what is happening, what is next, and the minutes left (from Naoa's LiveEventWidget).
 *
 * Give it a schedule (`items`, see getLiveStatus) and it keeps itself current, or give it a
 * `status` you work out yourself (a run of show with its own clock): { state, current, next,
 * minutesLeft }, where current and next are { title, start?, location? }.
 *
 * @param {Array}  [items]      The schedule
 * @param {object} [status]     Your own status, in place of items
 * @param {string} [title]      Default "Now and next"
 * @param {node}   [notice]     The latest announcement, shown under it
 * @param {node}   [action]     A button or link (the full programme)
 * @param {string} [emptyText]  When there is no schedule yet
 * @param {string} [doneText]   After the last item
 */
export default function NowNext({ items, status: given, title = 'Now and next', notice, action, emptyText = 'The programme appears here on the day.', doneText = 'That is everything for today.', level, bare = false }) {
  const now = useNow(30000);
  const status = given || getLiveStatus(items, now);
  const live = status.state === 'live';

  return (
    <Section title={title} level={level} bare={bare} data-companion="now-next">
      <div aria-live="polite" className="space-y-4">
        {status.state === 'none' && <p className="text-tone-600">{emptyText}</p>}
        {status.state === 'after' && <p className="text-tone-600">{doneText}</p>}
        {live && (
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <Radio className="h-4 w-4" aria-hidden="true" /> Happening now
            </p>
            <p className="mt-1 text-xl font-semibold text-ink">{status.current.title}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-tone-600">
              {status.minutesLeft != null && <span className="inline-flex items-center gap-1 font-semibold text-ink"><Clock className="h-4 w-4" aria-hidden="true" />{status.minutesLeft} min left</span>}
              {status.current.location && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden="true" />{status.current.location}</span>}
            </p>
          </div>
        )}
        {status.next && (
          <div className={live ? 'border-t border-tone-100 pt-3' : ''}>
            <p className="text-xs font-bold uppercase tracking-wider text-tone-600">{status.state === 'before' ? 'First up' : 'Up next'}</p>
            <p className="font-semibold text-ink">{status.next.title}</p>
            <p className="text-sm text-tone-600">
              {[status.next.start && formatTime(status.next.start), status.next.location].filter(Boolean).join(' · ')}
            </p>
          </div>
        )}
        {notice && (
          <div className="flex gap-2 rounded-xl bg-accent/10 p-3 text-sm text-ink">
            <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div>{notice}</div>
          </div>
        )}
        {action}
      </div>
    </Section>
  );
}
