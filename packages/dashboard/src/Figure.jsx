import { useEffect, useRef, useState } from 'react';

const COUNT_MS = 600;
const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const stillPlease = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

/**
 * The number on its way from the last one to `value`. A change while it is
 * still counting goes on from what is showing. The first number just appears.
 */
function useCounted(value, on) {
  const [shown, setShown] = useState(value);
  const now = useRef(value);
  useEffect(() => {
    const from = now.current;
    const show = (v) => { now.current = v; setShown(v); };
    if (!on || !isNumber(value) || !isNumber(from) || from === value || stillPlease()) { show(value); return undefined; }
    const whole = Number.isInteger(value);
    let start;
    let frame = requestAnimationFrame(function step(time) {
      start ??= time;
      const t = Math.min(1, (time - start) / COUNT_MS);
      const at = from + (value - from) * (1 - (1 - t) ** 3);
      show(t === 1 ? value : whole ? Math.round(at) : at);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, on]);
  return shown;
}

/**
 * A summary card's figure: `value` as it is, or a number written with `format`.
 * With `countUp` it counts to a new number in 0.6 seconds, in digits of one
 * width so nothing shakes; screen readers get the new number at once.
 */
export default function Figure({ value, format, countUp = false }) {
  const counted = useCounted(value, countUp);
  const write = (v) => (isNumber(v) && format ? format(v) : v);
  // Two texts only on the way there; then it is the figure and nothing else.
  if (!countUp || !isNumber(value) || counted === value) return write(value);
  return (
    <span className="relative tabular-nums">
      <span aria-hidden="true">{write(counted)}</span>
      <span className="sr-only">{write(value)}</span>
    </span>
  );
}
