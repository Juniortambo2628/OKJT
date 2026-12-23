import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { STAT_LABEL, STAT_NUM } from './studioStyle.js';

const EASE = [0.22, 1, 0.36, 1];
const SHOT = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('shot');

/** Nothing moves: for people who ask for less motion, and for screenshots (?shot=1). */
export function useStill() {
  return useReducedMotion() || SHOT;
}

/** Rises and sharpens into place when scrolled into view (`now`: at once). */
export function Reveal({ children, delay = 0, y = 40, className = '', as: Tag = 'div', now = false }) {
  const still = useStill();
  if (still) return <Tag className={className}>{children}</Tag>;
  const M = motion[Tag];
  const shown = { opacity: 1, y: 0, filter: 'blur(0px)' };
  return (
    <M
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(10px)' }}
      {...(now ? { animate: shown } : { whileInView: shown, viewport: { once: true, margin: '-10% 0px' } })}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

/** A headline that comes into focus word by word. */
export function BlurWords({ text, className = '', delay = 0, stagger = 0.06 }) {
  const still = useStill();
  const words = String(text ?? '').split(' ');
  return (
    <span className={className}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          initial={still ? false : { opacity: 0, filter: 'blur(14px)', y: '0.25em' }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{ duration: 1.1, delay: delay + i * stagger, ease: EASE }}
        >
          {word}{i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </span>
  );
}

/** A number that counts up once it is on screen. */
export function CountUp({ to, prefix = '', suffix = '', duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const still = useStill();
  const [value, setValue] = useState(still ? to : 0);
  useEffect(() => {
    if (still) { setValue(to); return undefined; }
    if (!inView) return undefined;
    const run = animate(0, to, { duration, ease: EASE, onUpdate: (x) => setValue(Math.round(x)) });
    return () => run.stop();
  }, [inView, still, to, duration]);
  return <span ref={ref}>{prefix}{value.toLocaleString('en-KE')}{suffix}</span>;
}

/**
 * The row of big numbers under a title. Up to three share one row on a phone,
 * their words wrapping under them.
 *
 * @param {Array} stats  [{ value (a number counts up), prefix?, suffix?, label }]
 */
export function StatRow({ stats }) {
  const row = stats.length <= 3 ? 'grid grid-flow-col auto-cols-fr sm:flex' : 'flex';
  return (
    <div className={`${row} flex-wrap divide-x divide-white/15`}>
      {stats.map(({ value, prefix, suffix, label }) => (
        <div key={label} className="px-4 py-1 first:pl-0 sm:max-w-[15rem] sm:px-7">
          <p className={STAT_NUM}>{typeof value === 'number' ? <CountUp to={value} prefix={prefix} suffix={suffix} /> : value}</p>
          <p className={STAT_LABEL}>{label}</p>
        </div>
      ))}
    </div>
  );
}

/** A soft light that follows the pointer. */
export function CursorLight() {
  const ref = useRef(null);
  const still = useStill();
  useEffect(() => {
    if (still) return undefined;
    const move = (e) => { if (ref.current) ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [still]);
  return still ? null : <div ref={ref} className="okjt-cursor-light" aria-hidden="true" />;
}
