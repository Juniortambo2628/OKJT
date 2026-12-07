import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import Section from './Section.js';

/**
 * The information centre: what people keep asking (venue, programme, rules, contacts) and FAQs,
 * each a section that opens in place, with a search when there are more than a few.
 *
 * @param {Array}  sections  [{ id, title, body, text? }]: `body` is what shows; `text` (else body,
 *                           when it is a string) is what the search reads
 * @param {Array}  [faqs]    [{ q, a }]
 * @param {string} [title]   Default "Information centre"
 * @param {number} [searchFrom] Show the search from this many entries (default 5)
 */
export default function InfoCentre({ sections = [], faqs = [], title = 'Information centre', searchFrom = 5, level, bare = false }) {
  const id = useId();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const matches = (...parts) => !needle || parts.some((p) => typeof p === 'string' && p.toLowerCase().includes(needle));
  const shownSections = sections.filter((s) => matches(s.title, s.text, s.body));
  const shownFaqs = faqs.filter((f) => matches(f.q, f.a));
  const entry = 'rounded-xl border border-tone-100 [&_summary]:min-h-11 [&_summary]:cursor-pointer [&_summary]:px-3 [&_summary]:py-2.5 [&_summary]:font-semibold [&_summary]:text-ink';

  return (
    <Section title={title} level={level} bare={bare} data-companion="info">
      {sections.length + faqs.length >= searchFrom && (
        <div className="relative mb-3">
          <label htmlFor={`${id}-q`} className="sr-only">Search the information</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tone-500" aria-hidden="true" />
          <input id={`${id}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search"
            className="min-h-11 w-full rounded-xl border border-tone-200 bg-surface py-2 pl-9 pr-3 text-ink" />
        </div>
      )}
      <div className="flex flex-col gap-2" aria-live="polite">
        {shownSections.map((s) => (
          <details key={s.id} className={entry}>
            <summary>{s.title}</summary>
            <div className="px-3 pb-3 text-tone-700">{s.body}</div>
          </details>
        ))}
        {shownFaqs.length > 0 && <p className="mt-2 text-sm font-semibold text-tone-600">Questions</p>}
        {shownFaqs.map((f) => (
          <details key={f.q} className={entry}>
            <summary>{f.q}</summary>
            <div className="px-3 pb-3 text-tone-700">{f.a}</div>
          </details>
        ))}
        {needle && shownSections.length + shownFaqs.length === 0 && <p className="text-tone-600">Nothing matches "{q}".</p>}
      </div>
    </Section>
  );
}
