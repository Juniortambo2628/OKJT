import { labelCase } from './labelCase.js';

// Parts without a tone take these in turn: one colour getting paler, so they belong together.
const STEPS = ['var(--color-accent)', 'color-mix(in srgb, var(--color-accent) 55%, var(--color-surface, #fff))', 'color-mix(in srgb, var(--color-accent) 28%, var(--color-surface, #fff))', 'var(--color-tone-400)'];
const TONES = {
  ok: 'var(--okjt-badge-ok, var(--color-positive))',
  wait: 'var(--okjt-badge-wait, var(--color-accent))',
  risk: 'var(--okjt-badge-risk, #dc2626)',
  info: 'var(--okjt-badge-info, #3b82f6)',
  neutral: 'var(--color-tone-400)',
};
const MOVE = 'duration-[400ms] ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none';
const TRACK = 'color-mix(in srgb, var(--color-contrast, #000) 9%, transparent)';
const amount = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
// Never "100%" while something is left, nor "0%" once something is used.
const percentOf = (used, whole) => {
  if (!whole) return 0;
  const exact = (used / whole) * 100;
  if (exact > 0 && exact < 1) return 1;
  if (exact > 99 && exact < 100) return 99;
  return Math.round(exact);
};

/**
 * Meter — how much of something is used, and what makes it up: a budget's
 * paid, due and left, or a plan's limit.
 *
 *   <Meter label="Budget" total={500000} rest="Left" format={formatMoney}
 *     parts={[{ label: 'Paid', value: 280000 }, { label: 'Due', value: 90000 }]} />
 *   <Meter variant="ring" label="Storage" total={200} parts={[{ label: 'Used', value: 144 }]} />
 *
 * The words carry it all; the colours only help you match them.
 *
 * @param {Array}    parts      - [{ label, value, tone? }]; tone as on Badge: 'ok', 'wait', 'risk', 'info', 'neutral'
 * @param {number}   [total]    - The whole. Left out, the parts are the whole. Parts past it fill the
 *                                meter, and the ring says so ("112%")
 * @param {string}   label      - What is measured
 * @param {'bar'|'ring'} [variant='bar']
 * @param {string}   [rest]     - Names what is left over, in the list of parts ("Left")
 * @param {function} [format]   - (value) => string
 * @param {boolean}  [legend=true] - The list of parts beside or under it; without it the parts are read out only
 * @param {ReactNode} [children] - What the ring holds, in place of the percentage
 * @param {number}   [size=84]  - The ring's width in px
 */
export default function Meter({ parts = [], total, label, variant = 'bar', rest, format = String, legend = true, children, size = 84, className = '' }) {
  const drawn = parts.map((part, i) => ({ ...part, value: amount(part.value), color: TONES[part.tone] || STEPS[Math.min(i, STEPS.length - 1)] }));
  const used = drawn.reduce((sum, part) => sum + part.value, 0);
  const whole = total == null ? used : amount(total);
  const scale = Math.max(used, whole) || 1;
  const percent = percentOf(used, whole);
  const left = Math.max(0, whole - used);
  const list = [...drawn, ...(rest && total != null ? [{ label: rest, value: left, color: TRACK, isRest: true }] : [])];
  const words = `${label ? `${label}: ` : ''}${list.map((part) => `${part.label} ${format(part.value)}`).join(', ')}${total == null ? '' : `, of ${format(whole)}`}`;
  const ring = variant === 'ring';
  const Shape = ring ? Ring : Bar;

  return (
    <div data-meter={variant} className={`${ring ? 'flex items-center gap-4' : ''} ${className}`}>
      <div role="img" aria-label={words} className={ring ? 'relative shrink-0' : ''} style={ring ? { width: size, height: size } : undefined}>
        <Shape parts={drawn} scale={scale} />
        {ring && <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-base font-semibold tabular-nums text-ink">{children ?? `${percent}%`}</span>}
      </div>
      {legend && (
        // Said already, by the picture's own words.
        <ul aria-hidden="true" className={`min-w-0 text-sm ${ring ? 'space-y-1' : 'mt-2.5 flex flex-wrap gap-x-5 gap-y-1'}`}>
          {list.map((part) => (
            <li key={part.label} className="flex min-w-0 items-center gap-2">
              <span className={`h-3 w-1 shrink-0 rounded-full ${part.isRest ? 'ring-1 ring-inset ring-contrast/20' : ''}`} style={{ background: part.color }} />
              <span className="truncate text-soft">{labelCase(part.label)}</span>
              <span className="whitespace-nowrap font-medium tabular-nums text-ink">{format(part.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Bar({ parts, scale }) {
  return (
    <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" style={{ background: TRACK }}>
      {parts.map((part) => (
        <span key={part.label} className={`h-full rounded-[2px] transition-[width] ${MOVE}`} style={{ width: `${(part.value / scale) * 100}%`, background: part.color, minWidth: part.value ? 3 : 0 }} />
      ))}
    </div>
  );
}

function Ring({ parts, scale }) {
  const shown = parts.filter((part) => part.value);
  const gap = shown.length > 1 ? 1.4 : 0;
  let start = 0;
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="h-full w-full -rotate-90">
      <circle cx="20" cy="20" r="17.5" fill="none" strokeWidth="4" style={{ stroke: TRACK }} />
      {parts.map((part) => {
        const length = (part.value / scale) * 100;
        const from = start;
        start += length;
        if (!part.value) return null;
        return (
          <circle
            key={part.label}
            cx="20" cy="20" r="17.5" fill="none" strokeWidth="4" pathLength="100"
            className={`transition-[stroke-dasharray,stroke-dashoffset] ${MOVE}`}
            style={{ stroke: part.color, strokeDasharray: `${Math.max(0.8, length - gap)} 200`, strokeDashoffset: -from }}
          />
        );
      })}
    </svg>
  );
}
