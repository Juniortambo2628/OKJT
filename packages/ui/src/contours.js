const round = (n) => Math.round(n * 10) / 10;

/** Lines of equal height round a point, as on a map: one closed path for each. */
export function contourPaths({ rings = 12, points = 40, x = 365, y = 120 } = {}) {
  return Array.from({ length: rings }, (_, n) => {
    const i = n + 1;
    const at = (a) => {
      const turn = (a / points) * 2 * Math.PI;
      const r = i * 17 * (1 + 0.16 * Math.sin(3 * turn + i * 0.22) + 0.1 * Math.cos(2 * turn - i * 0.3));
      return [x + r * Math.cos(turn), y + r * 0.85 * Math.sin(turn)];
    };
    // Smooth through the midpoints between neighbours.
    const mid = (a) => at(a).map((v, k) => round((v + at(a + 1)[k]) / 2));
    const curves = Array.from({ length: points }, (__, a) => `Q${at(a + 1).map(round).join(' ')} ${mid(a + 1).join(' ')}`);
    return { d: `M${mid(0).join(' ')}${curves.join('')}Z`, major: i % 4 === 0, opacity: round((0.85 - i * 0.055) * 100) / 100 };
  });
}

const lines = () => `data:image/svg+xml,${[
  "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 240' preserveAspectRatio='xMaxYMax slice' fill='none' stroke='%23000'%3E",
  ...contourPaths({ rings: 11, points: 20, x: 230, y: 150 }).map(({ d, major }) => `%3Cpath d='${d}' stroke-width='${major ? 2 : 1.1}'/%3E`),
  '%3C/svg%3E',
].join('')}`;

/**
 * The drawing on every side panel and dialog (`theme.drawings`), as CSS: the
 * lines are a mask over the theme's accent, so they follow its colours and
 * light and dark. Under the words, never in the way of a click, not printed.
 */
export const drawings = () => `/* An element with a position of its own, a native <dialog> included, keeps it. */
@layer base {
  .okjt-dialog:not(dialog) { position: relative; }
}
:is(aside[data-side-panel], .okjt-dialog) { isolation: isolate; }
:is(aside[data-side-panel], .okjt-dialog)::before {
  content: "";
  position: absolute;
  z-index: -1;
  pointer-events: none;
  background: var(--okjt-drawing, var(--color-accent));
  -webkit-mask: var(--okjt-drawing-lines) var(--okjt-drawing-at) / cover no-repeat, var(--okjt-drawing-fade);
  mask: var(--okjt-drawing-lines) var(--okjt-drawing-at) / cover no-repeat, var(--okjt-drawing-fade);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
:root { --okjt-drawing-lines: url("${lines()}"); }
/* At the panel's foot, where its links end; quieter behind a list or tools. */
aside[data-side-panel]::before {
  --okjt-drawing-at: right bottom;
  --okjt-drawing-fade: linear-gradient(to top, #000, transparent);
  inset: auto 0 0;
  height: min(15rem, 60%);
  opacity: 0.55;
}
aside[data-side-panel][data-panel-list]::before { opacity: 0.22; }
/* In a dialog's top corner, beside its title. */
.okjt-dialog::before {
  --okjt-drawing-at: right top;
  --okjt-drawing-fade: linear-gradient(to bottom left, #000 10%, transparent 62%);
  inset: 0 0 auto auto;
  width: min(20rem, 70%);
  height: 9rem;
  opacity: 0.6;
}
@media print {
  :is(aside[data-side-panel], .okjt-dialog)::before { display: none; }
}`;
