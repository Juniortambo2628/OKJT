import test from 'node:test';
import assert from 'node:assert/strict';
import { compileTheme, COLOR_TOKENS } from '../src/theme.js';
import { contourPaths } from '../src/contours.js';

const colors = { ...Object.fromEntries(Object.keys(COLOR_TOKENS).map((name) => [name, '#886644'])), ink: '#221100', paper: '#ffffff' };

test('side panels and dialogs get a drawing in the accent, unless theme.drawings is false', () => {
  const css = compileTheme({ theme: { colors } });
  assert.match(css, /:is\(aside\[data-side-panel\], \.okjt-dialog\)::before \{[^}]*pointer-events: none;[^}]*var\(--color-accent\)/);
  assert.match(css, /@media print \{\n {2}:is\(aside\[data-side-panel\], \.okjt-dialog\)::before \{ display: none; \}/);
  assert.doesNotMatch(compileTheme({ theme: { colors, drawings: false } }), /data-side-panel|--okjt-drawing/);
});

test("a dialog's own position wins, and a native dialog is left alone", () => {
  assert.match(compileTheme({ theme: { colors } }), /@layer base \{\n {2}\.okjt-dialog:not\(dialog\) \{ position: relative; \}\n\}/);
});

test('the lines are closed paths, every fourth one stronger', () => {
  const paths = contourPaths();
  assert.equal(paths.length, 12);
  assert.ok(paths.every(({ d }) => /^M[-\d. ]+(Q[-\d. ]+)+Z$/.test(d)));
  assert.deepEqual(paths.flatMap(({ major }, i) => (major ? [i + 1] : [])), [4, 8, 12]);
});
