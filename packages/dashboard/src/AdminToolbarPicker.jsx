import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * AdminToolbarPicker: what the whole page is about (a team, an event, a day), chosen from the
 * floating toolbar, so it stays in reach wherever you scroll and the page keeps its room for
 * content. A native select: the phone's own picker, and the keyboard and screen readers work
 * as they do everywhere.
 *
 * Pass it as `picker` to AdminPageLayout (or AdminFloatingToolbar, or the bold `toolbar`):
 *   picker={{ label: 'Team', value, options: [{ value: 1, label: 'Team 1 · Protect' }], onChange }}
 * `onChange` gets the chosen option's value as a string, as a select gives it. Unlike the
 * toolbar's custom controls, it stays on the bar on phones (its label is then read, not shown).
 */
export default function AdminToolbarPicker({ label, value, options = [], onChange, id, bold = false }) {
  const auto = useId();
  const selectId = id || `${auto}-picker`;
  const list = options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }));
  return (
    <div className="flex items-center gap-2 pl-1" data-toolbar-picker>
      <label htmlFor={selectId} className={`sr-only sm:not-sr-only text-sm font-semibold whitespace-nowrap ${bold ? 'text-soft' : 'text-tone-600'}`}>
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value)}
          className={bold
            ? 'appearance-none max-w-[14rem] truncate rounded-xl border border-contrast/10 bg-contrast/5 py-2 pl-3 pr-8 text-sm font-medium text-ink'
            : 'appearance-none max-w-[14rem] truncate min-h-10 rounded-xl border border-tone-200 bg-surface py-2 pl-3 pr-8 text-sm font-semibold text-ink shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'}
        >
          {list.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tone-500" />
      </div>
    </div>
  );
}

/** "Team: Team 1 · Protect", for the hidden toolbar's button. */
export function pickerSummary(picker) {
  if (!picker) return '';
  const chosen = (picker.options || []).map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
    .find((o) => String(o.value) === String(picker.value));
  return chosen ? `${picker.label}: ${chosen.label}` : '';
}
