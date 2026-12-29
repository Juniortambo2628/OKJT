import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, CircleAlert, X } from 'lucide-react';
import { DIALOG, keepTabInside } from '@okjt/ui';

/**
 * A dialog for long forms and information that would otherwise scroll:
 * named sections on the left, one section at a time on the right. On phones
 * it fills the screen and the sections become a row of steps at the top.
 * Sections are parallel views (not a forced sequence); `done` marks the ones
 * already checked, and `wrong` the ones with something to fix (true, or what
 * to say): a warning icon and the words, on phones too. The back and next buttons at the bottom left go through
 * them too, so a page doesn't add its own.
 *
 *   <TwoPaneDialog open title sections={[{ id, label, hint, icon, done, wrong }]} active onSelect onClose footer>
 *
 * It looks as every dialog in the kit does (DIALOG in @okjt/ui).
 *
 * Drawn on the page's body, so a blurred card it was opened from (whose
 * backdrop-filter would hold anything fixed inside it) can't trap it.
 *
 * Lifted from Naoa (components/admin/TwoPaneDialog), where it was built for its long forms.
 */
export default function TwoPaneDialog({ open, title, subtitle, sections, active, onSelect, onClose, footer, children }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const rowRef = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    // Escape closes the dialog on top: not this one while the focus is in another opened over it (a confirm box).
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const inside = document.activeElement?.closest?.('[role="dialog"], [role="alertdialog"], dialog');
      if (inside && inside !== panelRef.current) return;
      close.current();
    };
    document.addEventListener('keydown', onKey);
    // Only on opening: a page that passes a new onClose each render must not
    // pull the focus out of the field someone is typing in.
    const previous = document.activeElement;
    panelRef.current?.focus();
    const letGo = keepTabInside(panelRef.current);
    return () => {
      letGo();
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open]);

  // On a phone the parts are a row that scrolls: keep the chosen one in view.
  useEffect(() => {
    const row = rowRef.current;
    const on = row?.querySelector('[aria-current]');
    if (on) row.scrollTo?.({ left: on.offsetLeft - row.offsetLeft - 12, behavior: 'smooth' });
  }, [open, active]);

  if (!open || typeof document === 'undefined') return null;

  const many = sections.length > 1;
  const index = sections.findIndex((s) => s.id === active);
  const step = (label, n, Icon) => (
    <button type="button" className={DIALOG.round} disabled={!sections[n]} onClick={() => onSelect(sections[n].id)} aria-label={label}>
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  return createPortal(
    <div className={`fixed inset-0 z-[150] flex items-stretch justify-center sm:items-center ${DIALOG.backdrop}`}>
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`${DIALOG.screen} outline-none`}>
        {/* Not <header> or <footer>: this is drawn on the body, where those are the page's own. */}
        <div className={DIALOG.header}>
          <div className="min-w-0">
            <h2 id={titleId} className={DIALOG.title}>{title}</h2>
            {subtitle && <p className={DIALOG.description}>{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className={DIALOG.round} aria-label="Close">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className={DIALOG.sides}>
          {many && (
            <nav aria-label="Sections" className="contents">
              <ol ref={rowRef} className={DIALOG.parts}>
                {sections.map((s, i) => {
                  const on = i === index;
                  const done = s.done && !s.wrong && !on;
                  const Icon = s.wrong ? CircleAlert : done ? Check : s.icon;
                  return (
                    <li key={s.id} className="shrink-0">
                      <button type="button" onClick={() => onSelect(s.id)} aria-current={on ? 'step' : undefined} className={DIALOG.part(on)}>
                        <span className={DIALOG.icon}>
                          {Icon
                            ? <Icon className={`h-4 w-4 ${s.wrong ? 'text-red-600' : done ? 'text-positive' : ''}`} aria-hidden="true" />
                            : <span className="tabular-nums">{i + 1}</span>}
                        </span>
                        <span className="min-w-0">
                          <span className={DIALOG.partName}>{s.label}{s.done && !s.wrong && <span className="sr-only"> (done)</span>}</span>
                          {s.wrong
                            ? <span className="block whitespace-nowrap text-xs font-normal text-red-600">{s.wrong === true ? 'Something to fix' : s.wrong}</span>
                            : s.hint && <span className={DIALOG.partHint}>{s.hint}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
          <section className={DIALOG.body}>{children}</section>
        </div>

        {(many || footer) && (
          <div className={DIALOG.footer}>
            {many && (
              <div className="mr-auto flex items-center gap-3 text-sm text-soft">
                {step('Previous', index - 1, ChevronLeft)}
                <span aria-live="polite">{index + 1} / {sections.length}</span>
                {step('Next', index + 1, ChevronRight)}
              </div>
            )}
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
