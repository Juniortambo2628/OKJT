import { useLayoutEffect, useRef, useState } from 'react';
import Button from './Button.js';
import { BUTTON_VARIANTS } from './buttonStyles.js';

const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];
// The fill is the group's own piece, so the options over it show only their words.
const CLEAR = { background: 'transparent', borderColor: 'transparent', boxShadow: 'none' };
// Its words change colour as the fill arrives under them, not before: white on the bare track can't be read.
const FILLING = '!transition-colors !duration-200 !delay-[140ms] motion-reduce:!delay-0 motion-reduce:!duration-0';

/**
 * Where the chosen option sits in its group, kept up to date as either changes
 * size (a font arriving, a label changing). Null until it is measured, and
 * while it isn't drawn (a closed tab).
 */
function useBox(refs, index, on) {
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const el = on ? refs.current[index] : null;
    if (!el) { setBox(null); return undefined; }
    const measure = () => {
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = el;
      setBox((was) => {
        if (!width) return null;
        return was && was.left === left && was.top === top && was.width === width && was.height === height ? was : { left, top, width, height };
      });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.parentElement) observer.observe(el.parentElement);
    return () => observer.disconnect();
  }, [refs, index, on]);
  return box;
}

/**
 * SegmentedControl — a single choice from a few options, drawn with the shared
 * button styles (the selected option is 'secondary', the rest 'primary').
 *
 * Rendered as a radio group: each option is a role="radio" button with
 * aria-checked, only the selected option is in the tab order, and the arrow
 * keys (plus Home/End) move the selection, as for native radio buttons.
 *
 * @param {Array}    options   - [{ value, label?, icon?, ariaLabel?, title?, disabled? }];
 *                               an option without a label is icon-only and needs ariaLabel
 * @param {*}        value     - the selected option's value
 * @param {function} onChange  - (value) => void
 * @param {'sm'|'md'} [size='md']
 * @param {boolean}  [fullWidth] - stretch the options to share the width equally
 * @param {boolean}  [sliding=true] - the options share one outlined track, and the
 *                               selected one's fill glides to the next choice
 *                               (at once for people who ask for less motion).
 *                               `false`: separate buttons, as is a group whose className lets it wrap
 * @param {string}   [aria-label]
 * @param {string}   [className] - layout classes for the group (a gap-* here
 *                               replaces the default gap)
 */
export default function SegmentedControl({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  className = '',
  // One track can't hold two rows.
  sliding = !/(^|\s)flex-wrap(\s|$)/.test(className),
  ...props
}) {
  const refs = useRef([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  const selectedIndex = options.findIndex((o) => o.value === value);
  // Roving tabindex: the selected option, or the first enabled one if none is.
  const tabStop = selectedIndex >= 0 && !options[selectedIndex].disabled ? selectedIndex : enabled[0];

  const box = useBox(refs, selectedIndex, sliding);

  const select = (index) => {
    refs.current[index]?.focus();
    if (options[index].value !== value) onChange?.(options[index].value);
  };

  const onKeyDown = (e, index) => {
    const pos = enabled.indexOf(index);
    let target;
    if (NEXT_KEYS.includes(e.key)) target = enabled[(pos + 1) % enabled.length];
    else if (PREV_KEYS.includes(e.key)) target = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === 'Home') target = enabled[0];
    else if (e.key === 'End') target = enabled[enabled.length - 1];
    else return;
    e.preventDefault();
    select(target);
  };

  return (
    <div
      role="radiogroup"
      className={[
        fullWidth ? 'flex w-full' : 'inline-flex',
        /(^|\s)gap-/.test(className) ? '' : sliding ? 'gap-0.5' : 'gap-1.5',
        // okjt-btn gives the track the buttons' corners, whichever shape the theme sets; its size is the options'.
        sliding ? 'okjt-btn relative isolate rounded-xl border border-tone-200/60 bg-surface/80 !h-auto !p-0.5' : '',
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    >
      {box && (
        <span
          aria-hidden="true"
          data-segment-fill
          className={`${BUTTON_VARIANTS.secondary} okjt-btn pointer-events-none absolute -z-10 rounded-xl !p-0 transition-[left,top,width,height] duration-[400ms] ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none`}
          style={box}
        />
      )}
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        const iconOnly = option.label === undefined || option.label === null;
        return (
          <Button
            key={String(option.value)}
            ref={(el) => { refs.current[index] = el; }}
            role="radio"
            aria-checked={selected}
            aria-label={option.ariaLabel}
            title={option.title}
            tabIndex={index === tabStop ? 0 : -1}
            disabled={option.disabled}
            variant={selected ? 'secondary' : 'primary'}
            size={iconOnly ? (size === 'sm' ? 'icon-sm' : 'icon') : size}
            icon={option.icon}
            className={[fullWidth ? 'flex-1 min-w-0' : '', !sliding ? '' : selected ? FILLING : 'hover:text-ink'].filter(Boolean).join(' ')}
            // Until the fill is measured the selected option draws its own.
            style={sliding && (box || !selected) ? CLEAR : undefined}
            onClick={() => select(index)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
