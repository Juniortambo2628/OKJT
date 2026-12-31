const HIDDEN = 'linear-gradient(transparent, transparent)';

/**
 * The theme's contour lines (theme.drawings) behind a card's words, in the
 * accent. The card needs `relative isolate`. Left out where the theme has none.
 *
 * @param {string} [at]        - which part of the drawing shows ('right bottom')
 * @param {string} [fade]      - where it clears, as a gradient
 * @param {string} [className] - its place and strength (opacity-*)
 */
export default function Drawing({ at = 'right bottom', fade = 'linear-gradient(to top, #000, transparent)', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 bg-[var(--okjt-drawing,var(--color-accent))] print:hidden ${className}`}
      style={{ mask: `var(--okjt-drawing-lines, ${HIDDEN}) ${at} / cover no-repeat, ${fade}`, maskComposite: 'intersect' }}
    />
  );
}
