const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** What Tab stops at inside `panel`, in order: nothing inert, and nothing in a part that isn't drawn. */
export const tabStops = (panel) => [...panel.querySelectorAll(FOCUSABLE)].filter((el) => !el.closest('[inert]') && (el.checkVisibility?.() ?? true));

/**
 * While a dialog is open, Tab goes round inside it and never to the page
 * behind. A dialog opened on top (a confirmation, say) keeps its own.
 * Returns what stops it.
 */
export function keepTabInside(panel) {
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const on = document.activeElement;
    const other = on?.closest?.('[aria-modal="true"]');
    if (other && !other.contains(panel)) return;
    const stops = tabStops(panel);
    if (!stops.length) { e.preventDefault(); return; }
    const last = stops[stops.length - 1];
    // The panel itself has the focus just after opening: before the first stop.
    if (e.shiftKey && (on === stops[0] || on === panel || !panel.contains(on))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (on === last || !panel.contains(on))) {
      e.preventDefault();
      stops[0].focus();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  return () => document.removeEventListener('keydown', onKeyDown);
}
