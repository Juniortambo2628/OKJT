/**
 * What is happening now and next, from a schedule (lifted from Naoa's live invitation,
 * utils/liveEvent.js, without its wedding-specific parts).
 *
 * @param {Array} items  [{ id?, title, start, end?, location?, current? }]. `start` and `end` are
 *                       Dates or anything `new Date()` reads. An item with `current: true` wins
 *                       (an organiser moved the day on by hand); else the one whose start and end
 *                       contain `now`.
 * @param {Date}  [now]
 * @returns {{ state: 'none'|'before'|'live'|'between'|'after', current?, next?, minutesLeft? }}
 *          `minutesLeft` is whole minutes to the current item's end (rounded up), when it has one.
 */
export function getLiveStatus(items = [], now = new Date()) {
  const list = items
    .map((item) => ({ ...item, start: toDate(item.start), end: toDate(item.end) }))
    .filter((item) => item.start)
    .sort((a, b) => a.start - b.start);
  if (list.length === 0) return { state: 'none' };

  const flagged = list.find((i) => i.current);
  const timed = list.find((i) => i.start <= now && (i.end ? now < i.end : false));
  const current = flagged || timed || null;
  const next = list.find((i) => i.start > now && i !== current) || null;

  if (current) {
    const minutesLeft = current.end ? Math.max(0, Math.ceil((current.end - now) / 60000)) : undefined;
    return { state: 'live', current, next, minutesLeft };
  }
  const first = list[0];
  const last = list[list.length - 1];
  if (now < first.start) return { state: 'before', next: first };
  if (now >= (last.end || last.start) && !next) return { state: 'after' };
  return { state: 'between', next };
}

function toDate(value) {
  if (value == null || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "14:30" in the reader's locale, or '' for no date. */
export const formatTime = (date) => (date ? toDate(date)?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) ?? '' : '');
