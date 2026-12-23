import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('the studio pieces take their colours from the theme, not one project’s', async () => {
  for (const f of ['StudioMotion.jsx', 'StudioHero.jsx', 'StudioCards.jsx', 'studioStyle.js']) {
    assert.doesNotMatch(await read(`../src/${f}`), /#070504|rgba\(7,\s*5,\s*4|buni/i, f);
  }
});

test('no capitals in the studio look', async () => {
  for (const f of ['StudioMotion.jsx', 'StudioHero.jsx', 'StudioCards.jsx', 'studioStyle.js', 'studio.css']) {
    assert.doesNotMatch(await read(`../src/${f}`), /uppercase/, f);
  }
});

test('people who ask for less motion get none from the stylesheet', async () => {
  const css = await read('../dist/studio.css');
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation:none/);
});

test('package.json exports the entry and its stylesheet', async () => {
  const { exports } = JSON.parse(await read('../package.json'));
  for (const key of ['./studio', './studio.css']) await read(`../${exports[key]}`);
});
