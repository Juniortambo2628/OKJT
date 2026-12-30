import test from 'node:test';
import assert from 'node:assert/strict';
import { compileTheme, contrastColors, COLOR_TOKENS } from '../src/theme.js';
import { contrastRatio } from '../src/colors.js';

const colors = {
  ...Object.fromEntries(Object.keys(COLOR_TOKENS).map((name) => [name, '#886644'])),
  ink: '#221100', body: '#443322', paper: '#ffffff', surface: '#ffffff',
};
const night = { ink: '#ffeedd', body: '#ddccbb', paper: '#000000', surface: '#111111' };
const at = (theme) => Object.fromEntries(contrastColors({ theme }).map((p) => [p.where, p.colors]));

test('with two modes, a contrast card takes the other mode’s colours', () => {
  const places = at({ colors, dark: { colors: night } });
  assert.equal(places.dialog.surface, '#111111');
  assert.equal(places.dialog.ink, '#ffeedd');
  assert.equal(places['dialog dark'].surface, '#ffffff');
  assert.equal(places['dialog dark'].ink, '#221100');
  // Not the value the page's own mode gave them.
  assert.equal(places.dialog.fill, 'var(--color-ink)');
});

test('a theme with only light colours gets dark ones made from its own, and they read', () => {
  for (const ink of ['#221100', '#1e3a5f', '#4a4a4a']) {
    const made = at({ colors: { ...colors, ink, accentDark: '#663311', accent: '#1a2b80' } }).dialog;
    for (const name of ['ink', 'body', 'soft', 'muted', 'accent', 'accentStrong', 'accentDark', 'positive', 'positiveDark']) {
      assert.ok(contrastRatio(made[name], made.surface) >= 4.5, `${name} ${made[name]} on ${made.surface}`);
    }
    assert.ok(contrastRatio(made.onAccent, made.accent) >= 4.5);
  }
});

test('a theme with only dark colours gets light ones that read', () => {
  const made = at({ colors: { ...colors, ...night } }).dialog;
  assert.equal(made.surface, '#ffffff');
  for (const name of ['ink', 'body', 'soft', 'muted', 'accent']) assert.ok(contrastRatio(made[name], made.surface) >= 4.5, name);
});

test('a dark dashboard beside light pages gets light cards, the pages dark ones', () => {
  const places = at({ colors, dashboard: { colors: night } });
  assert.equal(places['dialog dashboard'].surface, '#ffffff');
  assert.ok(contrastRatio(places.dialog.surface, '#ffffff') >= 12);
});

test('the theme writes them for .okjt-contrast, words, glass and scheme included, in every mode', () => {
  const css = compileTheme({ theme: { colors, dark: { colors: night } } });
  const block = (selector) => css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  const light = block(':where(:root) .okjt-contrast');
  assert.match(light, /--color-surface: #111111;/);
  assert.match(light, /--okjt-glass: #111111;/);
  assert.match(light, /\n {2}color: var\(--color-body\);/);
  assert.match(light, /color-scheme: dark;/);
  const dark = block(':where(:root[data-theme="dark"]) .okjt-contrast');
  assert.match(dark, /--color-surface: #ffffff;/);
  assert.match(dark, /color-scheme: light;/);
  assert.match(css, /prefers-color-scheme: dark\) \{\n {2}:where\(:root:not\(\[data-theme="light"\]\)\) \.okjt-contrast/);
});

test('with soft cards, a contrast card keeps its own surface', () => {
  const block = (theme) => compileTheme({ theme }).split(':where(:root) .okjt-contrast {')[1].split('}')[0];
  assert.match(block({ colors, dark: { colors: night }, cards: 'soft' }), /--okjt-card-surface: #111111;/);
  assert.doesNotMatch(block({ colors, cards: 'flat', dark: { colors: night } }), /okjt-card/);
});
