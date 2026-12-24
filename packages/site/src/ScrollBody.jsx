import { useEffect, useRef, useState } from 'react';

/**
 * The part of a card that scrolls when there is more than fits: it fades at
 * the edge that has more, and can be scrolled with the keyboard. With room to
 * spare it's an ordinary block. Its parent is a flex column with a height.
 *
 * @param {string} [label]  Names it for screen readers while it scrolls
 */
export default function ScrollBody({ label, className = 'space-y-5', children }) {
  const ref = useRef(null);
  const [more, setMore] = useState({ up: false, down: false });
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const up = el.scrollTop > 1;
    const down = el.scrollHeight - el.clientHeight - el.scrollTop > 1;
    setMore((was) => (was.up === up && was.down === down ? was : { up, down }));
  };
  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(ref.current);
    watch.observe(ref.current.firstElementChild);
    return () => watch.disconnect();
  }, []);
  const scrolls = more.up || more.down;
  const mask = scrolls ? `linear-gradient(to bottom, ${more.up ? 'transparent, #000 2rem' : '#000'}, ${more.down ? '#000 calc(100% - 3rem), transparent' : '#000'})` : undefined;
  return (
    <div
      ref={ref}
      onScroll={measure}
      {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': label } : {})}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      // The room at the sides keeps the scrollbar off the words, and a link's focus line whole.
      className="-ml-1 -mr-4 min-h-0 flex-1 overflow-y-auto pl-1 pr-4 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-accent"
    >
      {/* A little room, so a button on the last line keeps its bottom edge. */}
      <div className={`pb-1.5 ${className}`}>{children}</div>
    </div>
  );
}
