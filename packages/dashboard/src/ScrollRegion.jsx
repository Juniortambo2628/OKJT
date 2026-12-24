import { useEffect, useRef, useState } from 'react';

/** Whether the element scrolls right now (its content is taller than it). */
export function useScrolls(ref) {
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const check = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    check();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  }, [ref]);
  return scrolls;
}

/** A block that scrolls when it is full, and can then be reached and scrolled with the keyboard. */
export default function ScrollRegion({ label, className = '', children }) {
  const ref = useRef(null);
  const scrolls = useScrolls(ref);
  return (
    <div ref={ref} {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': label } : {})}
      className={scrolls ? `${className} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40` : className}>
      {children}
    </div>
  );
}
