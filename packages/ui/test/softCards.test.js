import test from 'node:test';
import assert from 'node:assert/strict';
import { compileTheme, COLOR_TOKENS } from '../src/theme.js';

const colors = { ...Object.fromEntries(Object.keys(COLOR_TOKENS).map((name) => [name, '#886644'])), ink: '#221100', paper: '#ffffff' };
const night = { ink: '#ffeedd', paper: '#000000' };
const block = (css, selector) => css.split(`${selector} {\n`)[1].split('}')[0];

test("cards are soft unless theme.cards is 'flat', which adds nothing", () => {
  const css = compileTheme({ theme: { colors, cards: 'flat', dark: { colors: night }, dashboard: { colors: { ink: '#111111' } } } });
  assert.doesNotMatch(css, /okjt-card|okjt-panel/);
  assert.match(compileTheme({ theme: { colors } }), /\.okjt-panel \{/);
  assert.equal(compileTheme({ theme: { colors, cards: 'soft' } }), compileTheme({ theme: { colors } }));
  assert.throws(() => compileTheme({ theme: { colors, cards: 'deep' } }), /theme\.cards must be one of 'flat', 'soft' \(got deep\)/);
});

test('a light theme gets a shadow in its own colours, never black', () => {
  const css = compileTheme({ theme: { colors, cards: 'soft' } });
  const shadow = /--okjt-card-shadow: (.*);/.exec(css.split(':root {')[1])[1];
  assert.match(css, /--okjt-card-tint: color-mix\(in srgb, var\(--color-ink\) 45%, var\(--color-accent\)\)/);
  assert.match(shadow, /var\(--okjt-card-tint\)/);
  assert.doesNotMatch(shadow, /#000[^0]|rgb\(0|black/);
});

test('dark colours get a lighter card and a thin line, in every place they are set', () => {
  const css = compileTheme({ theme: { colors, cards: 'soft', dark: { colors: night } } });
  for (const at of [':root[data-theme="dark"]', ':root:not([data-theme="light"])']) {
    assert.match(block(css, at), /--okjt-card-line: color-mix\(in srgb, var\(--color-surface\) 86%/);
    assert.match(block(css, at), /--okjt-card-surface: color-mix\(in srgb, var\(--color-surface\) 95%, var\(--color-ink\)\)/);
  }
});

test('a dashboard with colours of its own gets the look they call for', () => {
  const theme = { colors, cards: 'soft', dark: { colors: night } };
  assert.match(block(compileTheme({ theme: { ...theme, dashboard: { colors: night } } }), ':root.admin-theme'), /okjt-card-line: color-mix/);
  assert.doesNotMatch(block(compileTheme({ theme: { ...theme, dashboard: { colors: { paper: '#eeeeee' } } } }), ':root.admin-theme'), /okjt-card/, 'it follows the page when its ink does');
  const both = compileTheme({ theme: { ...theme, dashboard: { colors: { ink: '#111111' }, dark: true } } });
  assert.match(block(both, ':root.admin-theme'), /okjt-card-tint/);
  assert.match(block(both, ':root.admin-theme[data-theme="dark"]'), /okjt-card-line: color-mix/);
});
