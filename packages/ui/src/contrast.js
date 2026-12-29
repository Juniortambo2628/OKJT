import { contrastRatio, parseColor, parseHex, toHex } from './colors.js';
import { defineConfig, dialogColors } from './theme.js';

export { contrastRatio };

/**
 * Colour contrast for a project's theme (WCAG 2 AA), lifted from Naoa's
 * src/config/contrast.test.js: every text/background pair the kit's own
 * components draw, read from okjt.config.js, so a colour change that makes
 * text unreadable fails `okjt-theme --check-contrast` instead of shipping.
 *
 * A colour in a pair is a token name ('body', 'tone-500'), a token with an
 * opacity laid over the background ('accent/15', as `bg-accent/15` draws
 * it), or a hex colour ('#ffffff').
 */

/** 4.5:1 for text, 3:1 for large text and for what isn't text (focus rings, icons). */
export const TEXT = 4.5;
export const LARGE = 3;

/**
 * [what, text, background, minimum, where]: the pairs the kit's components
 * draw, and where they draw them ('site': the public pages, 'dashboard', or
 * both when left out). A project adds its own in `theme.contrastPairs` (and
 * `theme.dashboard.contrastPairs` for the dashboard only), in the same shape.
 */
export const KIT_PAIRS = [
  ['Body text on the page', 'body', 'paper', TEXT],
  ['Body text on cards and dialogs', 'body', 'surface', TEXT],
  ['Headlines on the page', 'ink', 'paper', TEXT],
  ['Secondary text on cards', 'soft', 'surface', TEXT],
  ['Links and eyebrows on cards', 'accent', 'surface', TEXT],
  ['Links and eyebrows on the page', 'accent', 'paper', TEXT],
  ['Accent button text (secondary button, active filter)', 'onAccent', 'accent', TEXT],
  ['Focus ring on cards', 'accent', 'surface', LARGE],
  ['Accent text on a tint (pricing, FAQ)', 'accent', 'tint', TEXT, 'site'],
  ['Filled controls (chosen tab or chip, dark button)', 'onInk', 'fill', TEXT, 'site'],
  ['Text on the dark footer panel', '#ffffff', 'panel', TEXT, 'site'],
  ['Action button text (empty list, summary cards)', '#ffffff', 'action', TEXT, 'dashboard'],
  ['Badge text (accent-dark on accent/15)', 'accentDark', 'accent/15', TEXT, 'dashboard'],
];

/** What a dialog draws besides: its chosen part and its icons' tiles. */
const DIALOG_PAIRS = [
  ['The chosen part of a dialog', 'ink', 'tint', TEXT],
  ['A hint under the chosen part', 'soft', 'tint', TEXT],
];

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** A colour at an opacity laid over a background, as the eye sees it. */
export function over(color, alpha, background) {
  const fg = parseHex(color);
  const bg = parseHex(background);
  return toHex(fg.map((c, i) => c * alpha + bg[i] * (1 - alpha)));
}

/** A token's hex value; follows `var(--color-x)` defaults to the token they name. */
function tokenValue(colors, name, seen = []) {
  const key = camel(name);
  const tone = /^tone(\d+)$/.exec(key);
  const value = tone ? colors.tone?.[tone[1]] : colors[key];
  if (value == null) throw new Error(`okjt contrast: unknown colour '${name}'`);
  const ref = /^var\(--color-([a-z0-9-]+)\)$/.exec(String(value).trim());
  if (ref) {
    if (seen.includes(ref[1])) throw new Error(`okjt contrast: '${name}' refers to itself`);
    return tokenValue(colors, ref[1], [...seen, ref[1]]);
  }
  if (!parseColor(value)) throw new Error(`okjt contrast: '${name}' is ${value}; the check reads hex, rgb() and oklch() colours`);
  return String(value);
}

/**
 * A pair's colour as opaque hex: a hex or rgb() value, a token, or
 * `token/NN`. A translucent colour (rgb(… / 0.9), or `token/NN`) is laid over
 * `under`, as the eye sees it.
 */
function colorOf(colors, spec, under) {
  const [name, opacity] = /^(#|rgb|oklch)/.test(spec) ? [spec] : spec.split('/');
  const value = /^(#|rgb|oklch)/.test(name) ? name : tokenValue(colors, name);
  const [r, g, b, a] = parseColor(value);
  const alpha = a * (opacity == null ? 1 : Number(opacity) / 100);
  if (alpha >= 1) return toHex([r, g, b]);
  if (!under) throw new Error(`okjt contrast: '${spec}' is see-through and needs a background under it`);
  return over(toHex([r, g, b]), alpha, under);
}

function checkSet(colors, pairs, where, scope = where) {
  // Cards sit on the page; a see-through background is seen over the card.
  const paper = colorOf(colors, 'paper');
  const surface = colorOf(colors, 'surface', paper);
  return pairs.filter(([, , , , only]) => !only || only === scope).map(([what, text, background, min]) => {
    const bg = colorOf(colors, background, background === 'surface' ? paper : surface);
    const fg = colorOf(colors, text, bg);
    const ratio = contrastRatio(fg, bg);
    return { where, what, text, background, fg, bg, min, ratio: Math.round(ratio * 100) / 100, ok: ratio >= min };
  });
}

/**
 * Every pair checked against the project's theme: the kit's pairs and the
 * project's own (`theme.contrastPairs`), on the public pages and, when the theme
 * has `theme.dashboard`, on the dashboard too (its colours over the site's),
 * and with `theme.dark` or `theme.light`, in that mode too (its colours over
 * the site's, with its own `contrastPairs` added), where 'dark' or 'light'.
 *
 * @returns {{ where: 'site'|'dashboard'|'dark'|'light'|'dialog', what: string, fg: string, bg: string, ratio: number, min: number, ok: boolean }[]}
 */
export function checkContrast(config) {
  const { theme, colorMode } = defineConfig(config);
  const results = checkSet(theme.colors, [...KIT_PAIRS, ...(theme.contrastPairs ?? [])], 'site');
  if (colorMode) {
    const { other } = colorMode;
    const colors = { ...theme.colors, ...colorMode.colors };
    results.push(...checkSet(colors, [...KIT_PAIRS, ...(theme.contrastPairs ?? []), ...(theme[other].contrastPairs ?? [])], other, 'site'));
  }
  if (theme.dashboard) {
    const colors = { ...theme.colors, ...theme.dashboard.colors };
    results.push(...checkSet(colors, [...KIT_PAIRS, ...(theme.contrastPairs ?? []), ...(theme.dashboard.contrastPairs ?? [])], 'dashboard'));
    // The dashboard's other mode: the site's in that mode, with the dashboard's over it.
    const mode = theme.dashboard.otherMode;
    if (mode) {
      const both = { ...theme.colors, ...theme[mode.mode].colors, ...mode.colors };
      const extra = theme.dashboard[mode.mode].contrastPairs ?? [];
      results.push(...checkSet(both, [...KIT_PAIRS, ...(theme.contrastPairs ?? []), ...extra], `dashboard ${mode.mode}`, 'dashboard'));
    }
  }
  // Dialogs are light on every page: where the page is dark, they have colours of their own.
  for (const { where, colors } of dialogColors(config)) {
    results.push(...checkSet(colors, [...KIT_PAIRS, ...DIALOG_PAIRS], where));
  }
  return results;
}
