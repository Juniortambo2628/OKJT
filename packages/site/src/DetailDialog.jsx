import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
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
  const arrow = 'grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:bg-tint disabled:opacity-35';

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="okjt-detail m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-surface p-0 font-sans text-body backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:m-auto sm:h-[min(44rem,calc(100dvh-3rem))] sm:w-[min(68rem,calc(100vw-3rem))] sm:rounded-[2rem] sm:border sm:border-line"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 id={`${id}-title`} className="mt-1 font-display text-xl text-ink sm:text-2xl">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className={`${arrow} shrink-0`}><X className="h-4 w-4" aria-hidden="true" /></button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {many && (
            <div ref={row} role="tablist" aria-label={typeof title === 'string' ? title : 'Topics'} className="flex shrink-0 gap-1 overflow-x-auto border-b border-line p-3 [scrollbar-width:none] lg:w-64 lg:flex-col lg:gap-0 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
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
                    className={`flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-left text-sm transition-colors lg:rounded-none lg:border-l-2 lg:py-3 ${on ? 'bg-fill font-semibold text-on-ink lg:border-accent lg:bg-transparent lg:text-ink' : 'text-muted hover:text-ink lg:border-line'}`}
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap lg:whitespace-normal">{labelCase(item.label)}</span>
                      {item.hint && <span className="hidden text-xs font-normal text-faint lg:block">{item.hint}</span>}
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
            className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8"
          >
            <div className={active.phone ? 'grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,1fr)_16rem]' : ''}>
              <div className="min-w-0">
                {active.title && <h3 className="mb-4 font-display text-2xl leading-tight text-ink sm:text-3xl">{active.title}</h3>}
                {active.render ? active.render() : active.content}
              </div>
              {active.phone && (active.phone.media
                ? <MediaFrame media={active.phone.media} variant="phone" className="max-w-[16rem]" />
                : <PhoneFrame scroll label={active.phone.label} className={LIVE_PHONE}>{active.phone.content}</PhoneFrame>)}
            </div>
          </div>
        </div>

        {(many || beside) && (
          <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-5 py-3 sm:px-8">
            {many ? (
              <div className="flex items-center gap-3 text-sm text-muted">
                <button type="button" className={arrow} disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
                <span aria-live="polite">{index + 1} / {items.length}</span>
                <button type="button" className={arrow} disabled={index === items.length - 1} onClick={() => go(index + 1)} aria-label="Next"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            ) : <span />}
            {beside}
          </footer>
        )}
      </div>
    </dialog>
  );
}
