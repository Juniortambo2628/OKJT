import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rowsOf, sizeFor } from './logoGrid.js';

const lengths = (n) => rowsOf(Array.from({ length: n }, (_, i) => i)).map((r) => r.length);

test('logos fill three even rows, the longer ones in the middle', () => {
  assert.deepEqual(lengths(7), [2, 3, 2]);
  assert.deepEqual(lengths(6), [2, 2, 2]);
  assert.deepEqual(lengths(9), [3, 3, 3]);
  assert.deepEqual(lengths(2), [1, 1]);
  for (let n = 1; n <= 14; n += 1) {
    assert.deepEqual(rowsOf(Array.from({ length: n }, (_, i) => i)).flat().length, n);
    assert.ok(Math.max(...lengths(n)) <= 3);
  }
});

test('a solid logo is drawn smaller than a light one, and none outgrows its place', () => {
  assert.ok(sizeFor(2, 0.7).width < sizeFor(2, 0.25).width);
  for (const ratio of [0.5, 1, 2.6, 7, 20]) {
    const { width, height } = sizeFor(ratio, 0.2);
    assert.ok(width <= 136 && height <= 72);
  }
});
