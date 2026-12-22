import { labelCase } from './labelCase.js';

const TONES = {
  ok: 'var(--okjt-badge-ok, var(--color-positive))',
  wait: 'var(--okjt-badge-wait, var(--color-accent))',
  risk: 'var(--okjt-badge-risk, #dc2626)',
  info: 'var(--okjt-badge-info, #3b82f6)',
  neutral: 'var(--color-tone-400)',
};

/**
 * A status or tag: one size and shape everywhere (the outlined button's, small),
 * with a short vertical line in the status's colour. The words always say the
 * status; the colour only helps you find it.
 *
 *   <Badge tone="ok">Chosen</Badge>
 *
 * @param {'ok'|'wait'|'risk'|'info'|'neutral'} [tone='neutral']
 * @param {boolean} [mark=true] - the coloured line (leave it out for a plain tag)
 */
export default function Badge({ tone = 'neutral', mark = true, className = '', children, ...rest }) {
  return (
    <span
      data-tone={tone}
      className={`okjt-badge inline-flex h-7 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-contrast/20 bg-contrast/5 px-3 text-xs font-semibold text-ink ${className}`}
      {...rest}
    >
      {mark && <span aria-hidden="true" className="h-3 w-0.5 shrink-0 rounded-full" style={{ background: TONES[tone] || TONES.neutral }} />}
      {labelCase(children)}
    </span>
  );
}
