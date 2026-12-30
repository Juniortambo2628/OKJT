import { drawings } from './contours.js';
import { darkenToRead, isForLight, lightenToRead, mix, parseHex, toHex } from './colors.js';
import { RAMPS } from './ramps.js';

/**
 * The colours every kit component may use, by the name a project gives them in
 * `theme.colors` (camelCase) and the class name they become (kebab-case):
 * `accentStrong` → `--color-accent-strong` → `text-accent-strong`.
 */
export const COLOR_TOKENS = {
  ink: 'Headlines and the darkest text; dark buttons',
  inkDeep: 'Darker than ink: dark panels and footers',
  body: 'Body text on light surfaces',
  soft: 'Secondary text',
  muted: 'Hints, captions, placeholders',
  faint: 'The lightest text that still reads',
  accent: 'The brand colour: links, eyebrows, active states',
  accentStrong: 'Accent on hover, or where it must stand out',
  accentDark: 'Accent on dark-on-light buttons and pressed states',
  accentSoft: 'Accent for decoration: rules, icons, borders',
  line: 'Borders and dividers',
  lineStrong: 'Borders that must show: outlines, inputs',
  tint: 'The palest coloured surface: hovers, chips, panels',
  paper: 'The page itself, off-white',
  paperWarm: 'A second off-white, for surfaces on the page',
  positive: 'Confirmations and ticks',
  positiveDark: 'Positive text on pale surfaces',
};

/**
 * Colours a project may set; left out, they take the value the kit used
 * before they existed, so nothing changes for a project that doesn't set them.
 */
export const OPTIONAL_COLOR_TOKENS = {
  surface: ['Cards, panels, menus and dialogs on the page', '#ffffff'],
  contrast: ['What hovers and pressed states shade toward: black on light, white on dark', '#000000'],
  action: ['Solid action buttons (e.g. an empty list\'s next step)', 'var(--color-accent)'],
  fill: ['Filled controls: dark buttons, the chosen tab or chip (default: ink)', 'var(--color-ink)'],
  fillHover: ['A filled control on hover (default: body)', 'var(--color-body)'],
  onAccent: ['Text and icons on accent fills (secondary buttons, the current step, an active filter): white, or dark when the accent is light (a dark mode\'s accent)', '#ffffff'],
  onInk: ['Text and icons on ink-coloured fills (dark buttons, chosen tabs): white on light pages, dark on dark pages', '#ffffff'],
  accentOnFill: ['The accent on a filled control or card (a tip\'s title, the chosen chapter\'s number, the highlighted plan): accentSoft; a dark mode with a light `fill` needs a darker one, such as the light colours\' accentDark', 'var(--color-accent-soft)'],
  panel: ['Dark panels that always carry light text (the footer)', 'var(--color-ink)'],
};

/** Steps of the grey ramp (`theme.colors.tone`), as Tailwind numbers them. */
export const TONE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export const FONT_TOKENS = {
  sans: 'Everything that sets no other font',
  display: 'Large headlines on the public pages',
};

/**
 * Dialogs are white with dark words on every page (Kevin, 29 December 2026:
 * Mkreativity's search window). A theme with light colours of its own uses
 * those; one that is only dark gets these, with its own accent darkened until
 * it reads. `theme.dialog.colors` changes any of them.
 */
const DIALOG_LIGHT = {
  ink: '#1d160d', inkDeep: '#0f0b06', body: '#3b2f1f', soft: '#57472f', muted: '#6b5b41', faint: '#75654a',
  line: '#e3d6b9', lineStrong: '#cdbb96', tint: '#f6eedb', paper: '#ffffff', paperWarm: '#fbf6ea',
  positive: '#4d6b2e', positiveDark: '#3b5323', surface: '#ffffff', contrast: '#000000',
  fill: '#241c11', fillHover: '#3a2e1d', onInk: '#ffffff', onAccent: '#ffffff', panel: '#241c11',
};
const DIALOG_TONE = {
  50: '#fbf6ea', 100: '#f1e8d3', 200: '#e3d6b9', 300: '#cdbb96', 400: '#75654a', 500: '#6b5b41',
  600: '#57472f', 700: '#3b2f1f', 800: '#2a2116', 900: '#1d160d', 950: '#0f0b06',
};

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Checks a project's config and fills in what the kit derives, so a mistake
 * shows up when the theme is built, not as a colour that silently renders as
 * nothing.
 */
export function defineConfig(config) {
  const theme = config?.theme;
  if (!theme?.colors) throw new Error('okjt config: theme.colors is required');

  const missing = Object.keys(COLOR_TOKENS).filter((name) => !theme.colors[name]);
  if (missing.length) throw new Error(`okjt config: theme.colors is missing ${missing.join(', ')}`);

  checkUnknown(theme.colors, 'theme.colors');
  const defaults = Object.fromEntries(Object.entries(OPTIONAL_COLOR_TOKENS).map(([name, [, value]]) => [name, value]));
  const colors = { ...defaults, ...theme.colors, tone: resolveTone(theme.colors.tone) };

  // theme.dashboard: the same colours again, for the dashboard only (a dark
  // dashboard beside light public pages). Any token may be left out.
  let dashboard;
  if (theme.dashboard) {
    if (!theme.dashboard.colors) throw new Error('okjt config: theme.dashboard needs colors');
    checkUnknown(theme.dashboard.colors, 'theme.dashboard.colors');
    dashboard = { ...theme.dashboard, colors: { ...theme.dashboard.colors, ...(theme.dashboard.colors.tone ? { tone: resolveTone(theme.dashboard.colors.tone) } : {}) } };
    checkControls(theme.dashboard.controls, 'theme.dashboard.controls');
    // theme.dashboard.dark / .light: the dashboard's colours in the page's
    // other mode. `true` takes that mode's own colours as they are.
    if (theme.dashboard.dark && theme.dashboard.light) throw new Error('okjt config: set theme.dashboard.dark or theme.dashboard.light, not both');
    const other = theme.dashboard.dark ? 'dark' : theme.dashboard.light ? 'light' : null;
    if (other) {
      if (!theme[other]) throw new Error(`okjt config: theme.dashboard.${other} needs theme.${other}`);
      const given = theme.dashboard[other];
      if (given !== true && !given.colors) throw new Error(`okjt config: theme.dashboard.${other} needs colors (or true, for theme.${other}'s own)`);
      const own = given === true ? {} : given.colors;
      checkUnknown(own, `theme.dashboard.${other}.colors`);
      // Whatever the dashboard sets for its first mode must not show in the other.
      const kept = Object.keys(dashboard.colors).filter((name) => name !== 'tone');
      const back = Object.fromEntries(kept.map((name) => [name, theme[other].colors?.[name] ?? colors[name]]));
      const tone = own.tone ?? (dashboard.colors.tone ? theme[other].colors?.tone ?? theme.colors.tone : undefined);
      dashboard.otherMode = { mode: other, colors: { ...back, ...own, ...(tone ? { tone: resolveTone(tone) } : {}) } };
    }
  }

  // theme.colorScheme: what `colors` is ('light' or 'dark'), written as CSS
  // `color-scheme`. 'only light' / 'only dark' also tell the browser not to
  // repaint the page in colours of its own (Safari's Adaptive Dark Mode,
  // Chrome's Auto Dark Mode).
  if (theme.colorScheme != null && !COLOR_SCHEMES.includes(theme.colorScheme)) {
    throw new Error(`okjt config: theme.colorScheme must be one of ${COLOR_SCHEMES.map((s) => `'${s}'`).join(', ')} (got ${theme.colorScheme})`);
  }

  // theme.dark / theme.light: the other colour mode, the same tokens again.
  let mode;
  if (theme.dark && theme.light) throw new Error('okjt config: set theme.dark (for light colours) or theme.light (for dark colours), not both');
  const other = theme.dark ? 'dark' : theme.light ? 'light' : null;
  if (other) {
    const set = theme[other];
    if (!set.colors) throw new Error(`okjt config: theme.${other} needs colors`);
    checkUnknown(set.colors, `theme.${other}.colors`);
    const base = other === 'dark' ? 'light' : 'dark';
    if (theme.colorScheme && theme.colorScheme.replace('only ', '') !== base) {
      throw new Error(`okjt config: theme.${other} is the other mode of ${base} colours, but theme.colorScheme is '${theme.colorScheme}'`);
    }
    mode = { base, other, followSystem: theme.followSystem !== false, colors: { ...set.colors, ...(set.colors.tone ? { tone: resolveTone(set.colors.tone) } : {}) } };
  } else if (theme.followSystem != null) {
    throw new Error('okjt config: theme.followSystem needs theme.dark or theme.light');
  }

  // theme.dialog.colors: a dialog's own light colours, over the theme's.
  if (theme.dialog) {
    if (!theme.dialog.colors) throw new Error('okjt config: theme.dialog needs colors');
    checkUnknown(theme.dialog.colors, 'theme.dialog.colors');
  }

  return { ...config, theme: { ...theme, colors, ...(dashboard ? { dashboard } : {}) }, ...(mode ? { colorMode: mode } : {}) };
}

/** Values `theme.colorScheme` may take. */
export const COLOR_SCHEMES = ['light', 'dark', 'only light', 'only dark'];

/** Where a visitor's choice of mode is kept (localStorage), and the attribute it sets on <html>. */
export const COLOR_MODE_KEY = 'okjt-color-mode';
export const COLOR_MODE_ATTRIBUTE = 'data-theme';

/**
 * The lines for `<head>`, before any stylesheet: a `color-scheme` meta tag,
 * so the browser knows the page's colours before the CSS arrives, and (with
 * theme.dark or theme.light) a one-line script that applies a visitor's
 * saved choice before the first paint, so the page never flashes the other
 * mode. Empty when the theme sets neither.
 */
export function themeHead(config) {
  const { theme, colorMode } = defineConfig(config);
  if (!colorMode) return theme.colorScheme ? `<meta name="color-scheme" content="${theme.colorScheme}">\n` : '';
  const content = colorMode.followSystem ? `${colorMode.base} ${colorMode.other}` : `only ${colorMode.base}`;
  const script = `(function(){try{var m=localStorage.getItem('${COLOR_MODE_KEY}');if(m==='light'||m==='dark')document.documentElement.setAttribute('${COLOR_MODE_ATTRIBUTE}',m)}catch(e){}})();`;
  return `<meta name="color-scheme" content="${content}">\n<script>${script}</script>\n`;
}

/** Values `theme.controls` may take. */
export const CONTROLS = ['classic', 'pill'];

// Outside any cascade layer, so these win over the utilities on the components.
const PILL_CONTROLS = `.okjt-btn {
  height: 2.5rem;
  padding: 0 1.125rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: none;
}
.okjt-btn-sm { height: 2rem; padding: 0 0.875rem; font-size: 0.75rem; }
.okjt-btn-icon { width: 2.5rem; padding: 0; }
.okjt-btn-icon-sm { width: 2rem; height: 2rem; padding: 0; }
.okjt-btn-fill {
  background: var(--okjt-control-fill, var(--color-ink));
  color: var(--okjt-control-on-fill, var(--color-paper));
  border: 1px solid transparent;
}
.okjt-btn-fill:hover:not(:disabled) { background: color-mix(in srgb, var(--okjt-control-fill, var(--color-ink)) 88%, var(--color-accent)); }
.okjt-btn-outline {
  background: color-mix(in srgb, var(--color-contrast) 5%, transparent);
  color: var(--color-ink);
  border: 1px solid color-mix(in srgb, var(--color-contrast) 26%, transparent);
}
.okjt-btn-outline:hover:not(:disabled) { background: color-mix(in srgb, var(--color-contrast) 12%, transparent); }
.admin-floating-toolbar, .admin-bold-toolbar { border-radius: 1.75rem; }
.okjt-btn-danger svg { color: var(--okjt-badge-risk, #dc2626); }`;

/** The same rules, for the dashboard only (`theme.dashboard.controls`). */
const DASHBOARD_PILL_CONTROLS = PILL_CONTROLS.split('\n')
  .map((line) => (line.startsWith('.') ? line.replace(/(^|, )\./g, '$1.admin-theme .') : line)).join('\n');

/** Values `theme.cards` may take. */
export const CARDS = ['flat', 'soft'];

// Outside any cascade layer, as above. The shadow joins Tailwind's own list, so a chosen card keeps its ring.
const SOFT_CARDS = `.okjt-panel {
  --tw-shadow: var(--okjt-card-shadow);
  --color-tone-100: var(--okjt-card-line);
  background-color: var(--okjt-card-surface);
  box-shadow: var(--tw-inset-shadow, 0 0 #0000), var(--tw-inset-ring-shadow, 0 0 #0000), var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.okjt-dialog .okjt-panel, .okjt-panel .okjt-panel {
  --okjt-card-shadow: 0 0 #0000;
  --color-tone-100: inherit;
}
.okjt-dialog .okjt-panel {
  --okjt-card-surface: var(--color-surface);
}`;

/**
 * What a soft card is, on light colours or on dark ones. Light: a shadow in the
 * theme's own ink and accent, never black. Dark, where a shadow can't be seen:
 * a card a little lighter than usual, its border and dividers lighter with it.
 */
function softCardLines(colors) {
  return isForLight(colors.ink) ? [
    '  --okjt-card-tint: color-mix(in srgb, var(--color-ink) 45%, var(--color-accent));',
    '  --okjt-card-shadow: 0 1px 2px color-mix(in srgb, var(--okjt-card-tint) 4%, transparent), 0 8px 32px -8px color-mix(in srgb, var(--okjt-card-tint) 11%, transparent);',
    '  --okjt-card-surface: var(--color-surface);',
    '  --okjt-card-line: var(--color-tone-100);',
  ] : [
    '  --okjt-card-shadow: 0 0 #0000;',
    '  --okjt-card-surface: color-mix(in srgb, var(--color-surface) 95%, var(--color-ink));',
    '  --okjt-card-line: color-mix(in srgb, var(--color-surface) 86%, var(--color-ink));',
  ];
}

function checkControls(value, where) {
  if (value != null && !CONTROLS.includes(value)) {
    throw new Error(`okjt config: ${where} must be one of ${CONTROLS.map((c) => `'${c}'`).join(', ')} (got ${value})`);
  }
}

function checkUnknown(colors, where) {
  const known = [...Object.keys(COLOR_TOKENS), ...Object.keys(OPTIONAL_COLOR_TOKENS), 'tone'];
  const unknown = Object.keys(colors).filter((name) => !known.includes(name));
  if (unknown.length) throw new Error(`okjt config: ${where} has unknown ${unknown.join(', ')} (known: ${known.join(', ')})`);
}

/** The colour declarations for a set of colours, one per line. */
function colorLines(colors) {
  const lines = [];
  for (const name of [...Object.keys(COLOR_TOKENS), ...Object.keys(OPTIONAL_COLOR_TOKENS)]) {
    if (colors[name]) lines.push(`  --color-${kebab(name)}: ${colors[name]};`);
  }
  if (colors.tone) for (const step of TONE_STEPS) lines.push(`  --color-tone-${step}: ${colors.tone[step]};`);
  return lines;
}

/** `tone` is a ramp's name ('stone', 'slate', …) or the eleven steps written out. */
function resolveTone(tone = 'stone') {
  if (typeof tone === 'string') {
    if (!RAMPS[tone]) throw new Error(`okjt config: theme.colors.tone '${tone}' is not one of ${Object.keys(RAMPS).join(', ')}`);
    return RAMPS[tone];
  }
  const missing = TONE_STEPS.filter((step) => !tone[step]);
  if (missing.length) throw new Error(`okjt config: theme.colors.tone is missing steps ${missing.join(', ')}`);
  return tone;
}

/**
 * The dialogs' light colours, for each place the page around them is dark (or
 * everywhere, with `theme.dialog`): the selectors of the page, the page's own
 * colours there, and the dialog's.
 */
export function dialogColors(config) {
  const always = Boolean(config.theme.dialog);
  return colorPlaces(config).filter(({ page }) => always || !isForLight(page.ink));
}

/** Every place the theme sets colours (page, other mode, dashboard), with the page's there and a dialog's. */
function colorPlaces(config) {
  const { theme, colorMode } = defineConfig(config);
  const own = theme.dialog?.colors ?? {};
  const plain = (colors) => ({ ...colors, tone: resolveTone(colors.tone) });
  const defaults = Object.fromEntries(Object.entries(OPTIONAL_COLOR_TOKENS).map(([name, [, value]]) => [name, value]));
  const other = colorMode ? { ...theme.colors, ...colorMode.colors } : null;

  // The light colours a dialog starts from: the page's, its other mode's, or the kit's.
  let light;
  if (isForLight(theme.colors.ink)) light = theme.colors;
  else if (other && isForLight(other.ink)) light = { ...theme.colors, ...defaults, ...colorMode.colors };
  else {
    const accent = darkenToRead(theme.colors.accent, DIALOG_LIGHT.tint, 4.6);
    light = {
      ...defaults, ...DIALOG_LIGHT, tone: DIALOG_TONE, accent, action: accent,
      accentStrong: darkenToRead(accent, DIALOG_LIGHT.tint, 6), accentDark: darkenToRead(accent, DIALOG_LIGHT.tint, 7),
      accentSoft: theme.colors.accentSoft, accentOnFill: theme.colors.accentSoft,
    };
  }
  const site = plain({ ...light, ...own });

  const places = [];
  const add = (where, selectors, page, colors) => {
    places.push({ where, selectors, page: plain(page), colors });
  };
  const at = (mode) => `:root[${COLOR_MODE_ATTRIBUTE}="${mode}"]`;
  const system = (mode) => `@media (prefers-color-scheme: ${mode})`;
  add('dialog', [':root'], theme.colors, site);
  if (colorMode) {
    const { base, other: mode, followSystem } = colorMode;
    add(`dialog ${mode}`, [at(mode), ...(followSystem ? [[system(mode), `:root:not([${COLOR_MODE_ATTRIBUTE}="${base}"])`]] : [])], other, site);
  }
  if (theme.dashboard) {
    const { otherMode, colors } = theme.dashboard;
    const first = { ...theme.colors, ...colors };
    const second = otherMode && { ...theme.colors, ...colorMode.colors, ...otherMode.colors };
    // The dashboard's own accents, where its light colours have them.
    const lightOnes = isForLight(first.ink) ? colors : second && isForLight(second.ink) ? otherMode.colors : {};
    const dash = plain({ ...light, ...lightOnes, ...own });
    add('dialog dashboard', [':root.admin-theme'], first, dash);
    if (otherMode) {
      const mode = otherMode.mode;
      add(`dialog dashboard ${mode}`, [`:root.admin-theme[${COLOR_MODE_ATTRIBUTE}="${mode}"]`, ...(colorMode?.followSystem ? [[system(mode), `:root.admin-theme:not([${COLOR_MODE_ATTRIBUTE}="${colorMode.base}"])`]] : [])], second, dash);
    } else if (colorMode) {
      // One set of colours in both modes: the page's other mode must not decide the dialog's.
      add('dialog dashboard', [`:root.admin-theme[${COLOR_MODE_ATTRIBUTE}]`, ...(colorMode.followSystem ? [[system(colorMode.other), `:root.admin-theme:not([${COLOR_MODE_ATTRIBUTE}="${colorMode.base}"])`]] : [])], first, dash);
    }
  }
  return places;
}

/** `dialogColors` as CSS. `.okjt-page-colors` inside a dialog (a phone showing the page) keeps the page's own. */
function dialogLines(config) {
  const lines = [];
  const surface = (colors) => { const rgb = parseHex(colors.surface); return rgb ? toHex(rgb) : colors.surface; };
  for (const { selectors, page, colors } of dialogColors(config)) {
    for (const entry of selectors) {
      const [media, selector] = Array.isArray(entry) ? entry : [null, entry];
      // :where(): a project changes one of these with a plain `.okjt-dialog { … }` after its theme.
      const block = [
        `:where(${selector}) .okjt-dialog {`, ...colorLines(colors),
        // What a dark dashboard sets for its glass and its buttons is not for a white card.
        `  --okjt-glass: ${surface(colors)};`, `  --okjt-glass-solid: ${surface(colors)};`, `  --okjt-glass-line: ${colors.line};`,
        ...['control-fill', 'control-on-fill', 'badge-ok', 'badge-wait', 'badge-risk', 'badge-info', 'shadow'].map((name) => `  --okjt-${name}: initial;`),
        '  color-scheme: light;', '}',
        `:where(${selector}) .okjt-dialog .okjt-page-colors {`, ...colorLines(page), `  color-scheme: ${isForLight(page.ink) ? 'light' : 'dark'};`, '}',
      ];
      lines.push(...(media ? [`${media} {`, ...block.map((l) => `  ${l}`), '}'] : block), '');
    }
  }
  return lines;
}

/** Dark colours made from a light theme's own: its darkest panel, and its accents lightened until they read there. */
function darkFrom(page) {
  const base = [page.panel, page.ink].find((c) => c && parseHex(c) && isForLight(c)) ?? DIALOG_LIGHT.ink;
  const surface = darkenToRead(base, '#ffffff', 12);
  const white = (part) => mix('#ffffff', surface, part);
  const reads = (color, min) => lightenToRead(color, surface, min);
  return {
    ink: white(0.96), inkDeep: '#ffffff', body: white(0.86), soft: white(0.76), muted: white(0.64), faint: white(0.56),
    accent: reads(page.accent, 4.6), accentStrong: reads(page.accent, 6), accentDark: reads(page.accent, 7), accentSoft: reads(page.accentSoft, 3),
    line: white(0.16), lineStrong: white(0.28), tint: white(0.08), paper: surface, paperWarm: white(0.05),
    positive: reads(page.positive, 4.6), positiveDark: reads(page.positive, 7),
    surface, contrast: '#ffffff', action: 'var(--color-accent)', fill: 'var(--color-ink)', fillHover: 'var(--color-body)',
    onAccent: surface, onInk: surface, accentOnFill: page.accentDark, panel: surface,
    tone: {
      50: white(0.06), 100: white(0.12), 200: white(0.18), 300: white(0.3), 400: white(0.52), 500: white(0.62),
      600: white(0.72), 700: white(0.82), 800: white(0.9), 900: white(0.96), 950: '#ffffff',
    },
  };
}

/**
 * The colours of `.okjt-contrast` (a card's `contrast`), for each place: dark
 * where the page is light, light where it is dark. They are the project's own
 * from its other mode; with no other mode they are made from its colours.
 */
export function contrastColors(config) {
  const { theme, colorMode } = defineConfig(config);
  const defaults = Object.fromEntries(Object.entries(OPTIONAL_COLOR_TOKENS).map(([name, [, value]]) => [name, value]));
  const site = [theme.colors, colorMode && { ...theme.colors, ...colorMode.colors }];
  const { colors: own, otherMode } = theme.dashboard ?? {};
  const dashboard = own ? [{ ...theme.colors, ...own }, otherMode && { ...theme.colors, ...colorMode?.colors, ...otherMode.colors }] : [];
  const isDark = (c) => c && !isForLight(c.ink) && parseHex(c.surface ?? '#ffffff') && isForLight(c.surface ?? '#ffffff');
  return colorPlaces(config).map(({ where, selectors, page, colors }) => {
    if (!isForLight(page.ink)) return { where, selectors, page, colors: { ...defaults, ...colors } };
    const dark = (where.includes('dashboard') ? dashboard : site).find(isDark);
    return { where, selectors, page, colors: dark ? { ...defaults, ...dark, tone: resolveTone(dark.tone) } : darkFrom(page) };
  });
}

/** `contrastColors` as CSS. */
function contrastLines(config) {
  return contrastColors(config).flatMap(({ selectors, page, colors }) => selectors.flatMap((entry) => {
    const [media, selector] = Array.isArray(entry) ? entry : [null, entry];
    const rgb = parseHex(colors.surface);
    const surface = rgb ? toHex(rgb) : colors.surface;
    const block = [
      // :where(): a project changes one of these with a plain `.okjt-contrast { … }` after its theme.
      `:where(${selector}) .okjt-contrast {`, ...colorLines({ ...colors, surface }),
      `  --okjt-glass: ${surface};`, `  --okjt-glass-solid: ${surface};`, `  --okjt-glass-line: ${colors.line};`,
      // The soft card shadow's own surface and edge (theme.cards).
      ...(config.theme.cards !== 'flat' ? [`  --okjt-card-surface: ${surface};`, `  --okjt-card-line: ${colors.tone[100]};`] : []),
      ...['control-fill', 'control-on-fill', 'badge-ok', 'badge-wait', 'badge-risk', 'badge-info'].map((name) => `  --okjt-${name}: initial;`),
      '  color: var(--color-body);', `  color-scheme: ${isForLight(page.ink) ? 'dark' : 'light'};`, '}',
    ];
    return media ? [`${media} {`, ...block.map((l) => `  ${l}`), '}'] : block;
  })).concat('');
}

/**
 * The kit's shadows are the ink's colour, which on dark colours is a pale glow.
 * There they are black instead. :where(), so a project's own --okjt-shadow on :root wins.
 */
function shadowLines(config) {
  const places = colorPlaces(config).map((place) => ({ ...place, dark: !isForLight(place.page.ink) }));
  if (!places.some((place) => place.dark)) return [];
  return places.flatMap(({ selectors, dark }) => selectors.flatMap((entry) => {
    const [media, selector] = Array.isArray(entry) ? entry : [null, entry];
    const rule = `:where(${selector}) { --okjt-shadow: ${dark ? '#000000' : 'initial'}; }`;
    return [media ? `${media} { ${rule} }` : rule];
  })).concat('');
}

/**
 * The theme as a Tailwind 4 `@theme` block. The app imports the file it is
 * written to straight after `tailwindcss`; every token becomes a CSS variable
 * and the matching utilities (`bg-accent`, `text-tone-500`, `font-display`).
 */
export function compileTheme(config) {
  const { theme, colorMode } = defineConfig(config);
  const lines = ['/* Generated by @okjt/ui from okjt.config.js. Do not edit: change the config and run okjt-theme. */', '@theme {'];

  lines.push(...colorLines(theme.colors));
  for (const [name, value] of Object.entries(theme.fonts ?? {})) {
    if (!(name in FONT_TOKENS)) throw new Error(`okjt config: theme.fonts has unknown ${name} (known: ${Object.keys(FONT_TOKENS).join(', ')})`);
    lines.push(`  --font-${kebab(name)}: ${value};`);
  }

  lines.push('}', '');

  // theme.type.minText: the smallest text the kit may draw. The kit's small
  // labels (9–11px) are max(<size>, --okjt-min-text), so '12px' lifts them
  // all to 12px; left out, every label keeps its size.
  const minText = theme.type?.minText;
  if (minText != null) {
    if (!/^\d+(\.\d+)?(px|rem)$/.test(String(minText))) throw new Error(`okjt config: theme.type.minText must be a size in px or rem, like '12px' (got ${minText})`);
    lines.push(':root {', `  --okjt-min-text: ${minText};`, '}', '');
  }

  // theme.controls: 'pill' gives every kit button, toolbar control and badge one
  // of two designs, filled or outlined, at one height. Left out, buttons keep
  // the look they have always had.
  // theme.dashboard.controls does the same for the dashboard alone.
  checkControls(theme.controls, 'theme.controls');
  if (theme.controls === 'pill') lines.push(PILL_CONTROLS, '');
  else if (theme.dashboard?.controls === 'pill') lines.push(DASHBOARD_PILL_CONTROLS, '');

  // The dashboard's cards are lifted off the page; theme.cards: 'flat' leaves
  // them flat, with a hairline. Each set of colours below says how.
  if (theme.cards != null && !CARDS.includes(theme.cards)) throw new Error(`okjt config: theme.cards must be one of ${CARDS.map((c) => `'${c}'`).join(', ')} (got ${theme.cards})`);
  const lifted = theme.cards !== 'flat';
  const soft = lifted ? (own) => softCardLines({ ...theme.colors, ...own }) : () => [];
  if (lifted) lines.push(':root {', ...soft(), '}', '', SOFT_CARDS, '');

  // A drawing on side panels and dialogs; theme.drawings: false leaves them plain.
  if (theme.drawings !== false) lines.push(drawings(), '');

  // theme.colorScheme with no second mode: the page's scheme, as set.
  if (theme.colorScheme && !colorMode) lines.push(':root {', `  color-scheme: ${theme.colorScheme};`, '}', '');

  // The second colour mode. Each mode says `only <mode>`, so the browser
  // shows the project's colours and never darkens or lightens them itself.
  // --okjt-color-mode tells ThemeToggle which mode is showing.
  if (colorMode) {
    const { base, other, followSystem, colors } = colorMode;
    const sel = (mode) => `:root[${COLOR_MODE_ATTRIBUTE}="${mode}"]`;
    const scheme = (mode) => [`  color-scheme: only ${mode};`, `  --okjt-color-mode: ${mode};`];
    lines.push(':root {', ...scheme(base), '}', '');
    if (followSystem) {
      lines.push(`@media (prefers-color-scheme: ${other}) {`, `  :root:not([${COLOR_MODE_ATTRIBUTE}="${base}"]) {`, ...[...colorLines(colors), ...soft(colors), ...scheme(other)].map((l) => `  ${l}`), '  }', '}', '');
    }
    lines.push(`${sel(other)} {`, ...colorLines(colors), ...soft(colors), ...scheme(other), '}', '');
    lines.push(`${sel(base)} {`, ...scheme(base), '}', '');
  }

  // The dashboard's own colours: DashboardShell puts `admin-theme` on <html>
  // while it is open, so its portalled menus and dialogs take them too.
  if (theme.dashboard) {
    lines.push(':root.admin-theme {', ...colorLines(theme.dashboard.colors), ...(theme.dashboard.colors.ink ? soft(theme.dashboard.colors) : []));
    if (theme.dashboard.colorScheme) lines.push(`  color-scheme: ${theme.dashboard.colorScheme};`);
    lines.push('}', '');
    if (theme.dashboard.otherMode) {
      const { mode, colors } = theme.dashboard.otherMode;
      // Without followSystem, or with a choice made, the mode is on <html>.
      lines.push(`:root.admin-theme[${COLOR_MODE_ATTRIBUTE}="${mode}"] {`, ...colorLines(colors), ...soft({ ...colorMode.colors, ...colors }), `  color-scheme: only ${mode};`, '}', '');
      if (colorMode?.followSystem) {
        lines.push(`@media (prefers-color-scheme: ${mode}) {`, `  :root.admin-theme:not([${COLOR_MODE_ATTRIBUTE}="${colorMode.base}"]) {`, ...[...colorLines(colors), ...soft({ ...colorMode.colors, ...colors }), `  color-scheme: only ${mode};`].map((l) => `  ${l}`), '  }', '}', '');
      }
    }
  }
  lines.push(...shadowLines(config), ...dialogLines(config), ...contrastLines(config));
  return lines.join('\n');
}
