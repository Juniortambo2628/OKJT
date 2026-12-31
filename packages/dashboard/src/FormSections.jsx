import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import { SegmentedControl, labelCase } from '@okjt/ui';

/** Where a form puts its switch: the header of the card it is in (AdminSectionCard gives it). */
export const CardHeaderSlot = createContext(null);

const FULL = '[&>*:has(textarea)]:col-span-full [&>[data-wide]]:col-span-full';
const GRID = { 1: 'grid-cols-1', 2: 'grid-cols-1 @md:grid-cols-2', 3: 'grid-cols-1 @md:grid-cols-2 @4xl:grid-cols-3' };

/**
 * Fields side by side, as many as the space takes (up to `columns`), so a form
 * uses the width of its card before its height. A text area takes the whole
 * row, as does anything with `data-wide`.
 */
export function FormGrid({ columns = 3, className = '', children }) {
  return (
    <div className={`@container min-w-0 ${className}`}>
      <div className={`grid items-start gap-x-5 gap-y-5 ${GRID[columns] ?? GRID[3]} ${FULL}`}>{children}</div>
    </div>
  );
}

/** The box the form scrolls in: a card's body, a dialog's. Null when the page itself scrolls. */
function scrollBox(el) {
  for (let box = el?.parentElement; box && box !== document.body; box = box.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return null;
}

/** Whether all the parts together are more than their card, dialog or window has room for. */
function overflows(root, panels) {
  // Measured as they would all look, whichever way they show now: the two never take turns.
  const was = panels.map((el) => el.hidden);
  const mode = root.dataset.formSections;
  panels.forEach((el) => { el.hidden = false; });
  root.dataset.formSections = 'all';
  const box = scrollBox(root);
  const over = box ? box.scrollHeight > box.clientHeight + 1 : root.offsetHeight > window.innerHeight * 0.75;
  panels.forEach((el, i) => { el.hidden = was[i]; });
  root.dataset.formSections = mode;
  return over;
}

const has = (section, errors) => (section.fields || []).some((name) => Object.keys(errors).some((key) => errors[key] && (key === name || key.startsWith(`${name}.`))));

/**
 * A form in named parts that never makes its card scroll for no reason. Parts
 * that all fit are shown together, each under its name; when they don't, one
 * shows at a time, with the switch in the card's header (or above the fields,
 * where there is no card).
 *
 * Every field stays in the form, so what was typed in another part is kept and
 * sent. A field that stops the form being sent, by the browser's own check or
 * by `errors` from the server, brings its part forward.
 *
 *   <form onSubmit={save}>
 *     <FormSections errors={errors} sections={[
 *       { id: 'what', label: 'Details', fields: ['title', 'description'], content: <FormGrid>…</FormGrid> },
 *       { id: 'when', label: 'Dates', fields: ['start_date'], content: <FormGrid>…</FormGrid> },
 *     ]} />
 *   </form>
 *
 * @param {Array}   sections        - [{ id, label, content | render(), fields?: names in `errors`, hidden? }]
 * @param {object}  [errors]        - { field: message }, from the server or the form
 * @param {string}  [label]         - what the switch chooses, for screen readers
 * @param {'auto'|'always'|'never'} [tabs='auto'] - one part at a time: when they don't fit, always, or never
 * @param {boolean} [next=true]  - "Next: Dates" under the fields; false where the parts have no order
 * @param {string}  [className]
 */
export default function FormSections({ sections, errors = {}, label = 'Parts of the form', tabs = 'auto', next: withNext = true, className = '' }) {
  const id = useId();
  const root = useRef(null);
  const parts = sections.filter((s) => s && !s.hidden);
  const [split, setSplit] = useState(tabs === 'always');
  const [chosen, setChosen] = useState(null);
  const tabbed = split && parts.length > 1;
  const at = Math.max(0, parts.findIndex((s) => s.id === chosen));
  const active = parts[at]?.id;
  const next = parts[at + 1];
  const ids = parts.map((s) => s.id).join('|');

  useLayoutEffect(() => {
    if (tabs !== 'auto') { setSplit(tabs === 'always'); return undefined; }
    const measure = () => {
      if (!root.current) return;
      const panels = [...root.current.querySelectorAll(':scope > [data-form-part]')];
      const over = overflows(root.current, panels);
      // Going to one part at a time never takes away the field someone is in.
      const here = panels.find((el) => el.contains(document.activeElement));
      if (over && here) setChosen((was) => was ?? here.dataset.formPart);
      setSplit(over);
    };
    measure();
    const box = scrollBox(root.current);
    window.addEventListener('resize', measure);
    const observer = box && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(box);
    return () => { window.removeEventListener('resize', measure); observer?.disconnect(); };
  }, [tabs, ids]);

  // New errors from the server: show the first part that has one, unless the one showing does.
  const wrong = Object.keys(errors).filter((k) => errors[k]).join('|');
  useEffect(() => {
    if (!wrong) return;
    const first = parts.find((s) => has(s, errors));
    if (first && !has(parts[at], errors)) setChosen(first.id);
  }, [wrong]); // eslint-disable-line react-hooks/exhaustive-deps

  // The browser can't point at a field in a hidden part, so the form would refuse to send and not say why.
  const checking = useRef(false);
  const onInvalid = (e) => {
    if (checking.current) return;
    checking.current = true;
    setTimeout(() => { checking.current = false; });
    const part = e.target.closest('[data-form-part]')?.dataset.formPart;
    if (tabbed && part !== undefined && part !== active) flushSync(() => setChosen(part));
  };

  const go = (part) => {
    setChosen(part);
    const box = scrollBox(root.current);
    if (box) box.scrollTop = 0;
  };

  const slot = useContext(CardHeaderSlot);
  const claim = slot?.claim;
  useLayoutEffect(() => (tabbed && claim ? claim() : undefined), [tabbed, claim]);
  const control = tabbed && (
    <div data-card-tabs className={`-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1 ${slot ? '' : 'group-data-[form-sections=all]/form:hidden'}`}>
      <SegmentedControl
        size="sm"
        aria-label={label}
        options={parts.map((s) => ({
          value: s.id,
          label: has(s, errors) ? <>{labelCase(s.label)}<span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current align-middle" /></> : labelCase(s.label),
          ariaLabel: has(s, errors) ? `${labelCase(s.label)}, has something to fix` : undefined,
        }))}
        value={active}
        onChange={go}
      />
    </div>
  );

  return (
    <div ref={root} data-form-sections={tabbed ? 'tabs' : 'all'} onInvalidCapture={onInvalid} className={`group/form min-w-0 space-y-6 ${className}`}>
      {control && (slot ? slot.el && createPortal(control, slot.el) : <div>{control}</div>)}
      {parts.map((s) => (
        <div key={s.id} data-form-part={s.id} role="group" aria-labelledby={parts.length > 1 ? `${id}-${s.id}` : undefined} hidden={tabbed && s.id !== active}>
          {parts.length > 1 && <h3 id={`${id}-${s.id}`} className="mb-3 text-sm font-semibold text-ink group-data-[form-sections=tabs]/form:sr-only">{labelCase(s.label)}</h3>}
          {s.render ? s.render() : s.content}
        </div>
      ))}
      {tabbed && withNext && next && (
        <div className="flex justify-end group-data-[form-sections=all]/form:hidden">
          <button type="button" onClick={() => go(next.id)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-contrast/20 px-4 text-sm font-medium text-ink transition-colors hover:bg-contrast/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            Next: {labelCase(next.label)}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
