import { useId } from 'react';

// Drawn on a 440 × 240 sheet, the drawing to the right so words have the left.
const WIDTH = 440;
const HEIGHT = 240;

// Each drawing uses the theme's accent and two paler steps of it, so it
// changes with the theme and with light and dark.
const INKS = ['var(--color-accent)', 'color-mix(in srgb, var(--color-accent) 72%, var(--color-surface))', 'color-mix(in srgb, var(--color-accent) 48%, var(--color-surface))'];

const round = (n) => Math.round(n * 10) / 10;

const STRANDS = Array.from({ length: 34 }, (_, i) => {
  const across = Math.sin((i / 33) * Math.PI);
  return {
    d: `M${150 + i * 5} 270C${230 + i * 3} ${190 - i * 2} ${215 + i * 7} ${60 + i * 3} ${345 + i * 5} ${-90 + i * 2}`,
    width: round(1 + 2.2 * across),
    opacity: round((0.12 + 0.6 * across ** 2) * 10) / 10,
  };
});

/** A band of fine strands sweeping up the right-hand side. */
function Ribbon() {
  const id = `okjt-art-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop style={{ stopColor: INKS[1], stopOpacity: 0.1 }} />
          <stop offset="0.45" style={{ stopColor: INKS[0] }} />
          <stop offset="1" style={{ stopColor: INKS[2] }} />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`}>
        {STRANDS.map(({ d, width, opacity }) => <path key={d} d={d} strokeWidth={width} opacity={opacity} />)}
      </g>
    </>
  );
}

const POINTS = 40;
const RINGS = Array.from({ length: 12 }, (_, n) => {
  const i = n + 1;
  const at = (a) => {
    const turn = (a / POINTS) * 2 * Math.PI;
    const r = i * 17 * (1 + 0.16 * Math.sin(3 * turn + i * 0.22) + 0.1 * Math.cos(2 * turn - i * 0.3));
    return [365 + r * Math.cos(turn), 120 + r * 0.85 * Math.sin(turn)];
  };
  // Smooth through the midpoints between neighbours.
  const mid = (a) => at(a).map((v, k) => round((v + at(a + 1)[k]) / 2));
  const curves = Array.from({ length: POINTS }, (__, a) => `Q${at(a + 1).map(round).join(' ')} ${mid(a + 1).join(' ')}`);
  return { d: `M${mid(0).join(' ')}${curves.join('')}Z`, major: i % 4 === 0, opacity: round((0.85 - i * 0.055) * 100) / 100 };
});

/** Lines of equal height, as on a map. */
function Contours() {
  return (
    <g fill="none">
      {RINGS.map(({ d, major, opacity }) => <path key={d} d={d} style={{ stroke: INKS[major ? 0 : 1] }} strokeWidth={major ? 1.8 : 1} opacity={opacity} />)}
    </g>
  );
}

const KINDS = { ribbon: Ribbon, contours: Contours };

/** The drawings `Artwork` knows. */
export const ARTWORK_KINDS = Object.keys(KINDS);

/**
 * A drawing in the theme's own colours, filling its (positioned) parent. No
 * image file, so nothing to load, and it follows light and dark. Decoration
 * only: screen readers skip it.
 *
 * @param {'ribbon'|'contours'} [kind]
 */
export default function Artwork({ kind = 'ribbon', className = '' }) {
  const Drawing = Object.hasOwn(KINDS, kind) ? KINDS[kind] : Ribbon;
  return (
    <svg aria-hidden="true" focusable="false" data-artwork={kind} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMaxYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <Drawing />
    </svg>
  );
}
