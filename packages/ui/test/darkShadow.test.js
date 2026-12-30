import test from 'node:test';
import assert from 'node:assert/strict';
import { compileTheme, COLOR_TOKENS } from '../src/theme.js';

const colors = { ...Object.fromEntries(Object.keys(COLOR_TOKENS).map((name) => [name, '#886644'])), ink: '#221100', paper: '#ffffff', surface: '#ffffff' };
const night = { ink: '#ffeedd', paper: '#000000', surface: '#111111' };
const shadows = (theme) => compileTheme({ theme }).split('\n').filter((l) => /^(@media[^{]*\{ )?:where\([^{]*\{ --okjt-shadow/.test(l));

test('a theme with only light colours says nothing about shadows', () => {
  assert.deepEqual(shadows({ colors, dashboard: { colors: { paper: '#eeeeee' } } }), []);
});

test('dark colours get black shadows in place of a pale glow, wherever they apply', () => {
  assert.deepEqual(shadows({ colors, dark: { colors: night } }), [
    ':where(:root) { --okjt-shadow: initial; }',
    ':where(:root[data-theme="dark"]) { --okjt-shadow: #000000; }',
    '@media (prefers-color-scheme: dark) { :where(:root:not([data-theme="light"])) { --okjt-shadow: #000000; } }',
  ]);
  assert.deepEqual(shadows({ colors: { ...colors, ...night }, followSystem: false, light: { colors: { ink: '#221100', paper: '#ffffff' } } }), [
    ':where(:root) { --okjt-shadow: #000000; }',
    ':where(:root[data-theme="light"]) { --okjt-shadow: initial; }',
  ], 'the light mode of a dark theme goes back to its ink');
  assert.deepEqual(shadows({ colors: { ...colors, ...night } }), [':where(:root) { --okjt-shadow: #000000; }']);
});

test('a dark dashboard beside light pages gets its own', () => {
  assert.deepEqual(shadows({ colors, dashboard: { colors: night } }), [
    ':where(:root) { --okjt-shadow: initial; }',
    ':where(:root.admin-theme) { --okjt-shadow: #000000; }',
  ]);
});
