import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearBackground } from './logoBackground.js';

/** A width × height logo filled with `bg`, with `ink` at the given pixels. */
function logo(width, height, bg, ink = {}) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p += 1) data.set(ink[p] ?? bg, p * 4);
  return data;
}
const alpha = (data, p) => data[p * 4 + 3];
const WHITE = [255, 255, 255, 255];
const TEAL = [14, 118, 110, 255];

test('a logo on a solid white background keeps only its letters', () => {
  const data = logo(3, 3, WHITE, { 4: TEAL, 5: [250, 250, 250, 255], 7: [200, 200, 200, 255] });
  assert.equal(clearBackground(data, 3, 3), true);
  assert.equal(alpha(data, 0), 0);
  assert.equal(alpha(data, 5), 0, 'near-white is background too');
  assert.equal(alpha(data, 4), 255, 'the letters stay');
  assert.ok(alpha(data, 7) > 0 && alpha(data, 7) < 255, 'an edge pixel is softened, not cut');
});

test('a coloured background goes the same way', () => {
  const data = logo(3, 3, TEAL, { 4: WHITE });
  assert.equal(clearBackground(data, 3, 3), true);
  assert.equal(alpha(data, 0), 0);
  assert.equal(alpha(data, 4), 255);
});

test('a logo that already has transparency is left alone', () => {
  const data = logo(3, 3, [0, 0, 0, 0], { 4: TEAL });
  assert.equal(clearBackground(data, 3, 3), false);
  assert.equal(alpha(data, 4), 255);
});

test('a picture whose corners differ is left alone', () => {
  const data = logo(3, 3, WHITE, { 8: TEAL });
  assert.equal(clearBackground(data, 3, 3), false);
  assert.equal(alpha(data, 0), 255);
});
