import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileTheme, defineConfig, themeHead, COLOR_TOKENS } from '../src/theme.js';
import { checkContrast } from '../src/contrast.js';
import { RAMPS } from '../src/ramps.js';

const colors = Object.fromEntries(Object.keys(COLOR_TOKENS).map((name, i) => [name, `#00000${i % 10}`]));

test('every colour token becomes a --color variable, in kebab case', () => {
  const css = compileTheme({ theme: { colors: { ...colors, accentStrong: '#A06A47' } } });
  assert.match(css, /^@theme \{$/m);
  assert.match(css, /--color-accent-strong: #A06A47;/);
  assert.match(css, /--color-ink-deep: /);
});

test('tone defaults to Tailwind stone, step for step', () => {
  const css = compileTheme({ theme: { colors } });
  assert.match(css, new RegExp(`--color-tone-200: ${RAMPS.stone[200].replace(/[().%]/g, '\\$&')};`));
  assert.match(css, /--color-tone-950: /);
});

test('tone can name another ramp or be written out', () => {
  assert.match(compileTheme({ theme: { colors: { ...colors, tone: 'slate' } } }), new RegExp(RAMPS.slate[500].replace(/[().%]/g, '\\$&')));
  const own = Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((s) => [s, `#${String(s).padStart(6, '0')}`]));
  assert.match(compileTheme({ theme: { colors: { ...colors, tone: own } } }), /--color-tone-500: #000500;/);
});

test('fonts become --font variables', () => {
  const css = compileTheme({ theme: { colors, fonts: { display: "'Manrope Variable', sans-serif" } } });
  assert.match(css, /--font-display: 'Manrope Variable', sans-serif;/);
});

test('a missing, unknown or misspelt token fails the build, naming it', () => {
  const { ink, ...noInk } = colors;
  assert.throws(() => defineConfig({ theme: { colors: noInk } }), /missing ink/);
  assert.throws(() => defineConfig({ theme: { colors: { ...colors, brand: '#fff' } } }), /unknown brand/);
  assert.throws(() => defineConfig({ theme: { colors: { ...colors, tone: 'beige' } } }), /tone 'beige'/);
  assert.throws(() => defineConfig({ theme: { colors: { ...colors, tone: { 50: '#fff' } } } }), /missing steps 100/);
  assert.throws(() => compileTheme({ theme: { colors, fonts: { serif: 'x' } } }), /unknown serif/);
  assert.throws(() => defineConfig({}), /theme.colors is required/);
});

test('surface and contrast default to white and black, and can be set', () => {
  const css = compileTheme({ theme: { colors } });
  assert.match(css, /--color-surface: #ffffff;/);
  assert.match(css, /--color-contrast: #000000;/);
  assert.match(css, /--color-action: var\(--color-accent\);/);
  assert.match(compileTheme({ theme: { colors: { ...colors, surface: '#fafafa' } } }), /--color-surface: #fafafa;/);
});

test('onInk and panel keep light-page looks unless set, for dark public pages', () => {
  const css = compileTheme({ theme: { colors } });
  assert.match(css, /--color-on-ink: #ffffff;/);
  assert.match(css, /--color-panel: var\(--color-ink\);/);
  assert.match(css, /--color-fill: var\(--color-ink\);/);
  assert.match(css, /--color-fill-hover: var\(--color-body\);/);
  const dark = compileTheme({ theme: { colors: { ...colors, onInk: '#14110b', panel: '#0d0b07' } } });
  assert.match(dark, /--color-on-ink: #14110b;/);
  assert.match(dark, /--color-panel: #0d0b07;/);
});

test('theme.dashboard overrides colours on the dashboard only', () => {
  const css = compileTheme({ theme: { colors, dashboard: { colorScheme: 'dark', colors: { paper: '#0b0c0d', surface: '#141517', contrast: '#ffffff', tone: 'zinc' } } } });
  const [base, dashboard] = css.split(':root.admin-theme {');
  assert.match(base, /--color-paper: #000003;/);
  assert.match(dashboard, /--color-paper: #0b0c0d;/);
  assert.match(dashboard, /--color-surface: #141517;/);
  assert.match(dashboard, /--color-tone-500: /);
  assert.match(dashboard, /color-scheme: dark;/);
  assert.doesNotMatch(dashboard.split('}')[0], /--color-ink:/, 'tokens it leaves out stay as they are');
  assert.throws(() => defineConfig({ theme: { colors, dashboard: { colors: { brand: '#000' } } } }), /theme.dashboard.colors has unknown brand/);
});

test('type.minText sets the smallest text the kit draws; left out, nothing is written', () => {
  assert.doesNotMatch(compileTheme({ theme: { colors } }), /--okjt-min-text/);
  assert.match(compileTheme({ theme: { colors, type: { minText: '12px' } } }), /:root \{\n  --okjt-min-text: 12px;\n\}/);
  assert.throws(() => compileTheme({ theme: { colors, type: { minText: 'big' } } }), /minText/);
});

test('without colorScheme, dark or light, nothing about colour modes is written', () => {
  // A contrast card's own scheme is not the page's.
  const css = compileTheme({ theme: { colors } }).replace(/:where\(:root\) \.okjt-contrast \{[^}]*\}/, '');
  assert.doesNotMatch(css, /color-scheme|data-theme|prefers-color-scheme|--okjt-color-mode/);
  assert.equal(themeHead({ theme: { colors } }), '');
});

test('colorScheme alone is written on :root, and as the head meta tag', () => {
  assert.match(compileTheme({ theme: { colors, colorScheme: 'only light' } }), /:root \{\n  color-scheme: only light;\n\}/);
  assert.equal(themeHead({ theme: { colors, colorScheme: 'dark' } }), '<meta name="color-scheme" content="dark">\n');
  assert.throws(() => defineConfig({ theme: { colors, colorScheme: 'auto' } }), /colorScheme must be one of/);
});

test('theme.dark follows the device, and a visitor choice (data-theme) wins either way', () => {
  const css = compileTheme({ theme: { colors, cards: 'flat', dark: { colors: { paper: '#0b0b0b', tone: 'zinc' } } } });
  const [, root] = css.split('}\n\n:root {');
  assert.match(root, /^\n  color-scheme: only light;\n  --okjt-color-mode: light;\n\}/, 'the light colours say only light, so the browser keeps them');
  const system = /@media \(prefers-color-scheme: dark\) \{\n {2}:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/.exec(css);
  assert.ok(system, 'dark on dark devices, unless the visitor chose light');
  assert.match(system[1], /--color-paper: #0b0b0b;/);
  assert.match(system[1], /--color-tone-500: /);
  assert.match(system[1], /color-scheme: only dark;/);
  assert.doesNotMatch(system[1], /--color-ink:/, 'tokens it leaves out keep their light value');
  const chosen = /:root\[data-theme="dark"\] \{([^}]*)\}/.exec(css)[1];
  assert.match(chosen, /--color-paper: #0b0b0b;[\s\S]*color-scheme: only dark;\n {2}--okjt-color-mode: dark;/);
  assert.match(css, /:root\[data-theme="light"\] \{\n {2}color-scheme: only light;/);
});

test('theme.light is the other mode of dark colours; followSystem: false waits for the visitor', () => {
  const css = compileTheme({ theme: { colors, colorScheme: 'dark', followSystem: false, light: { colors: { paper: '#faf5e8' } } } });
  assert.doesNotMatch(css, /prefers-color-scheme/);
  assert.match(css, /:root \{\n {2}color-scheme: only dark;\n {2}--okjt-color-mode: dark;\n\}/);
  assert.match(css, /:root\[data-theme="light"\] \{\n {2}--color-paper: #faf5e8;/);
  assert.match(themeHead({ theme: { colors, light: { colors: { paper: '#fff' } }, followSystem: false } }), /content="only dark"/);
});

test('the modes come before the dashboard, so the dashboard keeps its own colours', () => {
  const css = compileTheme({ theme: { colors, dark: { colors: { paper: '#000000' } }, dashboard: { colors: { paper: '#222222' } } } });
  assert.ok(css.indexOf(':root.admin-theme') > css.indexOf(':root[data-theme="light"]'));
});

test('the head script applies a saved choice before the first paint', () => {
  const head = themeHead({ theme: { colors, dark: { colors: { paper: '#000' } } } });
  assert.match(head, /^<meta name="color-scheme" content="light dark">\n<script>/);
  const script = /<script>(.*)<\/script>/.exec(head)[1];
  const attrs = {};
  const run = (saved) => new Function('localStorage', 'document', script)(
    { getItem: () => saved },
    { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } } },
  );
  run('dark');
  assert.equal(attrs['data-theme'], 'dark');
  delete attrs['data-theme'];
  run('purple');
  assert.equal(attrs['data-theme'], undefined, 'anything else is ignored');
  assert.doesNotThrow(() => new Function('localStorage', 'document', script)({ getItem: () => { throw new Error('blocked'); } }, {}), 'storage that is switched off is not an error');
});

test('a mode that contradicts colorScheme, both modes, or an unknown token fail the build', () => {
  assert.throws(() => defineConfig({ theme: { colors, colorScheme: 'dark', dark: { colors: { paper: '#000' } } } }), /other mode of light colours/);
  assert.throws(() => defineConfig({ theme: { colors, dark: { colors: {} }, light: { colors: {} } } }), /not both/);
  assert.throws(() => defineConfig({ theme: { colors, dark: {} } }), /theme.dark needs colors/);
  assert.throws(() => defineConfig({ theme: { colors, dark: { colors: { brand: '#000' } } } }), /theme.dark.colors has unknown brand/);
  assert.throws(() => defineConfig({ theme: { colors, followSystem: false } }), /followSystem needs theme.dark or theme.light/);
});

test('onAccent is white unless set, and a mode can set its own', () => {
  assert.match(compileTheme({ theme: { colors } }), /--color-on-accent: #ffffff;/);
  const css = compileTheme({ theme: { colors, dark: { colors: { accent: '#ffd300', onAccent: '#0e0e0e' } } } });
  assert.match(css, /:root\[data-theme="dark"\] \{[^}]*--color-on-accent: #0e0e0e;/);
});

test('theme.dashboard.controls styles the dashboard\'s buttons only', () => {
  const css = compileTheme({ theme: { colors, dashboard: { colors: { paper: '#222222' }, controls: 'pill' } } });
  const rules = css.split('\n').filter((l) => /\{/.test(l) && /okjt-btn|toolbar/.test(l));
  assert.ok(rules.length > 5);
  for (const rule of rules) for (const sel of rule.split('{')[0].split(',')) assert.match(sel.trim(), /^\.admin-theme \./);
  // Every rule of the site-wide option is there.
  const all = compileTheme({ theme: { colors, controls: 'pill' } });
  assert.equal(css.match(/\.admin-theme \./g).length, all.match(/(^|, )\.(okjt-btn|admin-)/gm).length);
  assert.doesNotMatch(compileTheme({ theme: { colors, dashboard: { colors: { paper: '#222222' } } } }), /okjt-btn/);
  assert.throws(() => defineConfig({ theme: { colors, dashboard: { colors: {}, controls: 'round' } } }), /theme.dashboard.controls must be one of/);
});

test('theme.dashboard.dark gives the dashboard its own dark colours', () => {
  const theme = { colors, followSystem: false, dark: { colors: { paper: '#000000', accent: '#dda77b' } }, dashboard: { colors: { accent: '#2b221c', paper: '#ffffff' }, dark: { colors: { paper: '#111111' } } } };
  const css = compileTheme({ theme });
  const dark = css.split(':root.admin-theme[data-theme="dark"] {')[1];
  assert.match(dark, /--color-paper: #111111;/);
  assert.match(dark, /--color-accent: #dda77b;/, 'a colour the dashboard only set for light goes back to the dark mode\'s');
  assert.match(dark, /color-scheme: only dark;/);
  assert.doesNotMatch(css, /@media \(prefers-color-scheme/);
  assert.match(compileTheme({ theme: { ...theme, followSystem: true } }), /:root\.admin-theme:not\(\[data-theme="light"\]\)/);
  assert.match(compileTheme({ theme: { ...theme, dashboard: { ...theme.dashboard, dark: true } } }).split('admin-theme[data-theme="dark"]')[1], /--color-paper: #000000;/);
  assert.throws(() => defineConfig({ theme: { colors, dashboard: { colors: {}, dark: true } } }), /needs theme.dark/);
  assert.throws(() => defineConfig({ theme: { ...theme, dashboard: { colors: {}, dark: { colors: { brand: '#000' } } } } }), /theme.dashboard.dark.colors has unknown brand/);
});

test('accentOnFill is accentSoft until a project sets it, in either mode', () => {
  const block = (css) => css.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)[1];
  assert.match(compileTheme({ theme: { colors } }), /--color-accent-on-fill: var\(--color-accent-soft\);/);
  assert.doesNotMatch(block(compileTheme({ theme: { colors, dark: { colors } } })), /accent-on-fill/);
  assert.match(block(compileTheme({ theme: { colors, dark: { colors: { ...colors, accentOnFill: '#6E0A1E' } } } })), /--color-accent-on-fill: #6E0A1E;/);
});

/* Dialogs are white with dark words on every page (Kevin, 29 December 2026). */
const dark = { ...colors, ink: '#ffffff', body: '#eeeeee', surface: '#111111', accent: '#66aaff', accentSoft: '#335577' };
const block = (css, selector) => css.split(`${selector} {`)[1]?.split('}')[0] ?? '';

test('a light theme writes nothing for dialogs: they are light already', () => {
  assert.doesNotMatch(compileTheme({ theme: { colors, cards: 'flat', drawings: false } }), /okjt-dialog/);
});

test('a dark theme gives its dialogs light colours, its own accent darkened until it reads', () => {
  const css = compileTheme({ theme: { colors: dark } });
  const dialog = block(css, ':where(:root) .okjt-dialog');
  assert.match(dialog, /--color-surface: #ffffff;/);
  assert.match(dialog, /color-scheme: light;/);
  assert.match(dialog, /--okjt-control-fill: initial;/);
  assert.doesNotMatch(dialog, /--color-accent: #66aaff;/);
  assert.match(block(css, ':where(:root) .okjt-dialog .okjt-page-colors'), /--color-surface: #111111;[\s\S]*color-scheme: dark;/);
  assert.ok(checkContrast({ theme: { colors: dark } }).filter((r) => r.where === 'dialog').every((r) => r.ok));
});

test('with a dark mode, dialogs keep the light colours in it', () => {
  const css = compileTheme({ theme: { colors: { ...colors, accent: '#8c6142' }, dark: { colors: dark } } });
  assert.match(block(css, ':where(:root[data-theme="dark"]) .okjt-dialog'), /--color-accent: #8c6142;/);
  assert.match(block(css, ':where(:root:not([data-theme="light"])) .okjt-dialog'), /--color-accent: #8c6142;/);
  assert.equal(block(css, ':where(:root) .okjt-dialog'), '');
});

test('a dark dashboard beside a light site takes the site\'s light colours, in both of its modes', () => {
  const theme = { colors, dashboard: { colors: { ink: '#ffffff', surface: '#141516' } } };
  assert.match(block(compileTheme({ theme }), ':where(:root.admin-theme) .okjt-dialog'), /--color-surface: #ffffff;/);
  const both = compileTheme({ theme: { ...theme, dark: { colors: dark } } });
  assert.match(block(both, ':where(:root.admin-theme[data-theme]) .okjt-dialog'), /--color-ink: #000000;/);
});

test('a dashboard\'s own light accent stays in its dark dialogs', () => {
  const css = compileTheme({ theme: { colors, dark: { colors: dark }, dashboard: { colors: { accent: '#2b221c' }, dark: { colors: { accent: '#d6a684' } } } } });
  assert.match(block(css, ':where(:root.admin-theme[data-theme="dark"]) .okjt-dialog'), /--color-accent: #2b221c;/);
});

test('theme.dialog.colors changes them, on light pages too', () => {
  const css = compileTheme({ theme: { colors, dialog: { colors: { accent: '#123456' } } } });
  assert.match(block(css, ':where(:root) .okjt-dialog'), /--color-accent: #123456;/);
  assert.throws(() => defineConfig({ theme: { colors, dialog: {} } }), /theme.dialog needs colors/);
  assert.throws(() => defineConfig({ theme: { colors, dialog: { colors: { brand: '#fff' } } } }), /theme.dialog.colors has unknown brand/);
});
