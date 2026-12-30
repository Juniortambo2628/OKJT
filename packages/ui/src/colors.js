/* Colour sums shared by the theme and its contrast check. */

/** oklch(L C h) → sRGB 0–255 (Björn Ottosson's OKLab matrices), clamped to the gamut. */
function oklchToRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = Math.min(1, Math.max(0, c));
    return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  });
}

const alphaOf = (raw) => (raw == null ? 1 : raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw));

/** [r, g, b, alpha] from #rgb, #rrggbb(aa), rgb()/rgba() or oklch(); null otherwise. */
export function parseColor(value) {
  const v = String(value).trim();
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/i.exec(v);
  if (ok) return [...oklchToRgb(ok[2] ? parseFloat(ok[1]) / 100 : parseFloat(ok[1]), parseFloat(ok[3]), parseFloat(ok[4])), alphaOf(ok[5])];
  if (v.startsWith('#')) {
    const h = v.slice(1);
    const full = h.length === 3 || h.length === 4 ? [...h].map((c) => c + c).join('') : h;
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(full)) return null;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
    return [r, g, b, full.length === 8 ? parseInt(full.slice(6), 16) / 255 : 1];
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i.exec(v);
  if (!m) return null;
  return [+m[1], +m[2], +m[3], alphaOf(m[4])];
}

export const parseHex = (value) => parseColor(value)?.slice(0, 3) ?? null;

export const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

/** Relative luminance of an [r, g, b] (0–255). */
export function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The contrast ratio of two hex colours (1 to 21). */
export function contrastRatio(a, b) {
  const [l1, l2] = [luminance(parseHex(a)), luminance(parseHex(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Whether words in this colour are for a light page. A colour that can't be read as numbers counts as one. */
export function isForLight(ink) {
  const rgb = parseHex(ink);
  return !rgb || luminance(rgb) < 0.4;
}

/** The colour, darkened only as far as it takes to read on `background` at `min` to 1. */
export function darkenToRead(color, background, min) {
  const rgb = parseHex(color);
  if (!rgb) return color;
  for (let keep = 1; keep > 0; keep -= 0.02) {
    const hex = toHex(rgb.map((c) => c * keep));
    if (contrastRatio(hex, background) >= min) return hex;
  }
  return '#000000';
}

/** `part` of one colour (0 to 1) over another. */
export function mix(color, over, part) {
  const [a, b] = [parseHex(color), parseHex(over)];
  return toHex(a.map((c, i) => c * part + b[i] * (1 - part)));
}

/** The colour, lightened only as far as it takes to read on a dark `background` at `min` to 1. */
export function lightenToRead(color, background, min) {
  if (!parseHex(color)) return color;
  for (let part = 1; part > 0; part -= 0.02) {
    const hex = mix(color, '#ffffff', part);
    if (contrastRatio(hex, background) >= min) return hex;
  }
  return '#ffffff';
}
