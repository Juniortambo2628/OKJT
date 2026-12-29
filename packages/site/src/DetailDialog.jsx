import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DIALOG } from '@okjt/ui/dialog';
import MediaFrame from './MediaFrame.js';
import PhoneFrame from './PhoneFrame.js';
import { labelCase } from './labelCase.js';
import { onTabKeys, showTab } from './tabKeys.js';
import { Eyebrow } from './ui.js';

// Live phone screens: as tall as the dialog has room for, not a phone's full
// height, so the bottom of the screen is never cut off (from Mkreativity's tour).
const LIVE_PHONE = '!aspect-auto h-[min(33rem,calc(100dvh-20rem))] max-w-[16rem] !shadow-none sm:h-[min(29rem,calc(100dvh-18rem))]';

/**
 * More about a card, in a dialog with two sides: topics down the left, the
 * chosen one on the right. A topic can have a phone beside its words, with a
 * screenshot or live pieces of the product in it, which makes the dialog a
 * short tour of the features for people without an account. On a phone the
 * dialog fills the screen and the topics are a row along the top.
 *
 *   <DetailDialog open={open} onClose={close} eyebrow="Research" title="What the Research Found"
 *     items={[
 *       { id: 'context', label: 'Context', title: 'Why we asked', content: <p>…</p> },
 *       { id: 'sources', label: 'Sources', content: <ul>…</ul> },
 *       { id: 'sign', label: 'Signing', content: <p>…</p>, phone: { content: <SignExample />, label: 'Example: signing' } },
 *     ]} />
 *
 * @param {Array}  items      { id, label, hint?, icon?, title?, content | render(), action?, phone?: { media } | { content, label } }
 * @param {string} [initial]  The topic it opens on (default: the first)
 * @param {ReactNode} [action] Shown beside the back and next buttons; a topic's own `action` takes its place
 */
export default function DetailDialog({ open, onClose, eyebrow, title, items = [], initial, action }) {
  const dialog = useRef(null);
  const scroller = useRef(null);
  const row = useRef(null);
  const id = useId();
  const [activeId, setActiveId] = useState(initial);
  const found = items.findIndex((item) => item.id === activeId);
  const index = found < 0 ? 0 : found;
  const active = items[index];

  // The browser's own modal dialog: it keeps focus inside, closes on Escape,
  // gives focus back on closing, and covers the page whatever it's inside.
  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return undefined;
    setActiveId(initial);
    const from = document.activeElement;
    if (el.showModal) el.showModal(); else el.setAttribute('open', '');
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (el.close) el.close(); else el.removeAttribute('open');
      // The browser gives focus back only while the dialog is still on the page: a page that drops it on closing doesn't have it.
      if (!el.isConnected && from?.isConnected) from.focus?.({ preventScroll: true });
    };
  }, [open, initial]);
  useEffect(() => {
    scroller.current?.scrollTo?.({ top: 0 });
    showTab(row.current);
  }, [activeId, open]);

  if (!open || !active) return null;
  const go = (n) => setActiveId(items[n].id);
  const many = items.length > 1;
  const beside = active.action ?? action;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`okjt-detail m-0 max-h-none max-w-none p-0 sm:m-auto ${DIALOG.screen} ${DIALOG.nativeBackdrop}`}
    >
      <div className="flex h-full flex-col">
        {/* Not <header> or <footer>: a dialog isn't a section, so those would be the page's own. */}
        <div className={DIALOG.header}>
          <div className="min-w-0">
            {eyebrow && <Eyebrow className="mb-1">{eyebrow}</Eyebrow>}
            <h2 id={`${id}-title`} className={DIALOG.title}>{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className={DIALOG.round}><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>

        <div className={DIALOG.sides}>
          {many && (
            <div ref={row} role="tablist" aria-label={typeof title === 'string' ? title : 'Topics'} className={DIALOG.parts}>
              {items.map((item, n) => {
                const Icon = item.icon;
                const on = n === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`${id}-tab-${item.id}`}
                    aria-selected={on}
                    aria-controls={`${id}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(n)}
                    onKeyDown={(e) => onTabKeys(e, n, items.length, go)}
                    className={DIALOG.part(on)}
                  >
                    {Icon && <span className={DIALOG.icon}><Icon className="h-4 w-4" aria-hidden="true" /></span>}
                    <span className="min-w-0">
                      <span className={DIALOG.partName}>{labelCase(item.label)}</span>
                      {item.hint && <span className={DIALOG.partHint}>{item.hint}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div
            ref={scroller}
            id={`${id}-panel`}
            role={many ? 'tabpanel' : undefined}
            aria-labelledby={many ? `${id}-tab-${active.id}` : undefined}
            tabIndex={0}
            className={DIALOG.body}
          >
            <div className={active.phone ? 'grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,1fr)_16rem]' : ''}>
              <div className="min-w-0">
                {active.title && <h3 className="mb-4 font-sans text-2xl font-medium leading-tight text-ink">{active.title}</h3>}
                {active.render ? active.render() : active.content}
              </div>
              {active.phone && (active.phone.media
                ? <MediaFrame media={active.phone.media} variant="phone" className="max-w-[16rem]" />
                : <PhoneFrame scroll label={active.phone.label} className={LIVE_PHONE}>{active.phone.content}</PhoneFrame>)}
            </div>
          </div>
        </div>

        {(many || beside) && (
          <div className={`${DIALOG.footer} !justify-between`}>
            {many ? (
              <div className="flex items-center gap-3 text-sm text-muted">
                <button type="button" className={DIALOG.round} disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
                <span aria-live="polite">{index + 1} / {items.length}</span>
                <button type="button" className={DIALOG.round} disabled={index === items.length - 1} onClick={() => go(index + 1)} aria-label="Next"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            ) : <span />}
            {beside}
          </div>
        )}
      </div>
    </dialog>
  );
}
