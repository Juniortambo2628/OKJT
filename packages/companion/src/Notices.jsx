import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import Section from './Section.js';

const read = (key) => {
  try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); }
};

/**
 * Notices: one-way announcements ("Pitches start in 10 minutes in Cherengani Hall"). Nobody can
 * reply to them. Which ones this person has read is kept in the browser.
 *
 * @param {Array}  notices    [{ id, title, body?, at?, urgent? }], newest first
 * @param {string} [storageKey] Where read ids are kept (default 'okjt-companion-read')
 * @param {string} [title]    Default "Notices"
 * @param {string} [emptyText]
 */
export default function Notices({ notices = [], storageKey = 'okjt-companion-read', title = 'Notices', emptyText = 'No notices yet.', level, bare = false }) {
  const [seen, setSeen] = useState(() => (typeof window === 'undefined' ? new Set() : read(storageKey)));
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify([...seen])); } catch { /* private mode: read state lasts the visit */ }
  }, [seen, storageKey]);
  const unread = notices.filter((n) => !seen.has(String(n.id)));
  const mark = (ids) => setSeen((s) => new Set([...s, ...ids.map(String)]));

  return (
    <Section title={title} level={level} bare={bare} data-companion="notices"
      actions={unread.length > 0 && (
        <button type="button" className="min-h-11 text-sm font-semibold text-accent underline" onClick={() => mark(notices.map((n) => n.id))}>
          Mark all as read<span className="sr-only"> ({unread.length} unread)</span>
        </button>
      )}>
      {notices.length === 0 && <p className="text-tone-600">{emptyText}</p>}
      <ul className="flex flex-col gap-2 p-0 list-none">
        {notices.map((n) => {
          const isNew = !seen.has(String(n.id));
          return (
            <li key={n.id} className={`rounded-xl border p-3 ${n.urgent ? 'border-accent bg-accent/10' : 'border-tone-100'}`}>
              <div className="flex items-start gap-2">
                {n.urgent && <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {n.title}
                    {isNew && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-[color:var(--color-on-accent,#ffffff)]">New</span>}
                  </p>
                  {n.body && <p className="mt-1 text-sm text-tone-700">{n.body}</p>}
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-tone-600">
                    {n.at && <span>{n.at}</span>}
                    {isNew && (
                      <button type="button" className="min-h-11 font-semibold text-accent underline" onClick={() => mark([n.id])}>
                        Mark as read<span className="sr-only">: {n.title}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
