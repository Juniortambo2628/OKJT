import { forwardRef, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import CardTitle from './CardTitle.js';
import { useCardTabs } from './CardTabs.js';
import { CardHeaderSlot } from './FormSections.js';
import { useScrolls } from './ScrollRegion.js';

/**
 * AdminSectionCard — the one content card of a page (the "one-card workspace").
 *
 * Three bands: a header (title, a short description, the section's own
 * actions), a body, and an optional footer for the main action (Save, Send).
 *
 * Inside an AdminPageLayout that fits the viewport (`fill`, `panel` or
 * `sections`), on screens that are wide and tall enough (the `fit` variant:
 * lg and at least 640px tall), the card takes the space left beside the side
 * panel: the header and footer stay put and only the body scrolls, so the page
 * never grows and the main action never scrolls out of view. On phones, short
 * windows and at high zoom the card flows with the page instead: a scroll box
 * inside a scrolling page traps the thumb.
 *
 * The body is `relative`: absolutely placed content inside it (sr-only labels, menus) is clipped with
 * it, instead of stretching the document below the card.
 *
 * The body is a named region, and gets a tab stop only while it actually
 * scrolls, so keyboard users can scroll it (axe: scrollable-region-focusable)
 * without an extra stop when it doesn't.
 *
 * @param {ReactNode} title          - The card's heading (also names the scroll region)
 * @param {ReactNode} [description]  - One line under the title
 * @param {ReactNode} [actions]      - Buttons on the header's right
 * @param {Array}     [tabs]         - For a card with more than fits: [{ id, label, content | render(), hidden? }].
 *                                     One part shows at a time, chosen in the header, before `actions`. `children`
 *                                     then sit under every part. A long list scrolls instead.
 * @param {string}    [tab]          - The part to show, for a page that keeps it itself; with `onTabChange(id)`
 * @param {ReactNode} [footer]       - Pinned under the body (the main action)
 * @param {number}    [headingLevel] - 2 (default) or 3
 * @param {boolean}   [flush]        - No padding around the body, for a table that fills the card
 * @param {string}    [className]     - Extra classes for the card
 * @param {string}    [bodyClassName] - Extra classes for the body
 * The forwarded ref is the heading (tabIndex -1), so a page can move focus to it.
 */
const AdminSectionCard = forwardRef(function AdminSectionCard({
  title,
  description,
  actions,
  tabs,
  tab,
  onTabChange,
  footer,
  headingLevel = 2,
  flush = false,
  className = '',
  bodyClassName = '',
  children,
}, headingRef) {
  const id = useId();
  const titleId = `${id}-title`;
  const body = useRef(null);
  const scrolls = useScrolls(body);
  const parts = useCardTabs(tabs, { label: typeof title === 'string' ? title : undefined, tab, onTabChange });
  const shown = parts?.id;
  // Another part starts at its top, not where the last one was scrolled to.
  useLayoutEffect(() => { if (shown !== undefined && body.current) body.current.scrollTop = 0; }, [shown]);

  // A form in the body (FormSections) can put its own switch in the header.
  const [claimed, setClaimed] = useState(false);
  const [el, setEl] = useState(null);
  const claim = useCallback(() => { setClaimed(true); return () => setClaimed(false); }, []);
  const slot = useMemo(() => ({ el, claim }), [el, claim]);

  return (
    // A plain div: the body below is the card's one named region (a labelled <section> would be a second).
    <div
      data-section-card
      className={`${flush ? 'overflow-hidden ' : ''}flex flex-col fit:flex-1 fit:min-h-0 okjt-panel bg-surface rounded-2xl border border-tone-100 ${className}`}
    >
      <div className={`shrink-0 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 ${flush ? 'pb-4' : 'pb-0'}`}>
        <div className="min-w-0">
          <CardTitle as={headingLevel === 3 ? 'h3' : 'h2'} id={titleId} ref={headingRef} tabIndex={-1}
            plainClassName="text-lg font-semibold text-ink rounded" className="outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
            {title}
          </CardTitle>
          {description && <p className="mt-2 text-sm text-tone-500">{description}</p>}
        </div>
        {(parts?.control || claimed || actions) && <div className={`flex flex-wrap items-center gap-2${parts?.control || claimed ? ' min-w-0' : ''}`}>{parts?.control}{claimed && <div ref={setEl} className="min-w-0" />}{actions}</div>}
      </div>
      <div
        ref={body}
        role="region"
        aria-labelledby={titleId}
        tabIndex={scrolls ? 0 : undefined}
        data-scroll-region
        className={`relative ${flush ? '' : 'p-5 '}fit:flex-1 fit:min-h-0 fit:overflow-y-auto overscroll-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40 ${bodyClassName}`}
      >
        <CardHeaderSlot.Provider value={slot}>
          {parts?.content}
          {children}
        </CardHeaderSlot.Provider>
      </div>
      {footer && <div className="shrink-0 flex flex-wrap items-center gap-3 px-5 py-4 border-t border-tone-100">{footer}</div>}
    </div>
  );
});

export default AdminSectionCard;
