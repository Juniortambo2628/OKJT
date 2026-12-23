import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { labelCase } from '../dist/labelCase.js';
import { compileTheme, COLOR_TOKENS } from '../src/theme.js';

test('labelCase puts labels in Title Case', () => {
  assert.equal(labelCase('who has seen it'), 'Who Has Seen It');
  assert.equal(labelCase('Terms and conditions'), 'Terms and Conditions');
  assert.equal(labelCase('the plan'), 'The Plan');
  assert.equal(labelCase('Sign in'), 'Sign In');
  assert.equal(labelCase('Example: a shoot day'), 'Example: A Shoot Day');
  assert.equal(labelCase('“ask first”'), '“Ask First”');
});

test('labelCase counts a number as a word', () => {
  assert.equal(labelCase('1 of 4 signed'), '1 of 4 Signed');
  assert.equal(labelCase('up to 5'), 'Up to 5');
  assert.equal(labelCase('01 the plan'), '01 The Plan');
  assert.equal(labelCase('3pm on set'), '3pm on Set');
});

test('labelCase leaves names, codes and anything but a string alone', () => {
  assert.equal(labelCase('your M-Pesa and iTax details'), 'Your M-Pesa and iTax Details');
  assert.equal(labelCase('from 3pm'), 'From 3pm');
  const node = { type: 'b' };
  assert.equal(labelCase(node), node);
  assert.equal(labelCase(undefined), undefined);
});

// The kit's rule (CLAUDE.md): labels are never set in capitals.
test('no package draws a label in capitals', async () => {
  const found = [];
  for (const pkg of ['ui', 'site', 'dashboard', 'companion', 'inertia']) {
    const dir = new URL(`../../${pkg}/src/`, import.meta.url);
    for (const file of (await readdir(dir)).filter((f) => /\.(jsx?|css)$/.test(f))) {
      const source = await readFile(new URL(file, dir), 'utf8');
      if (/["'`\s:]uppercase["'`\s]|text-transform:\s*uppercase/.test(source)) found.push(`${pkg}/src/${file}`);
    }
  }
  assert.deepEqual(found, []);
});

test('@okjt/site keeps the same labelCase', async () => {
  const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
  assert.equal(await read('../../site/src/labelCase.js'), await read('../src/labelCase.js'));
});

test("theme.controls: 'pill' styles the buttons; without it nothing is added", () => {
  const theme = { colors: Object.fromEntries(Object.keys(COLOR_TOKENS).map((name) => [name, '#123456'])) };
  assert.doesNotMatch(compileTheme({ theme }), /okjt-btn/);
  assert.match(compileTheme({ theme: { ...theme, controls: 'pill' } }), /\.okjt-btn-outline \{/);
  assert.match(compileTheme({ theme: { ...theme, controls: 'pill' } }), /\.admin-bold-toolbar \{ border-radius/);
  assert.throws(() => compileTheme({ theme: { ...theme, controls: 'round' } }), /theme\.controls must be one of/);
});
