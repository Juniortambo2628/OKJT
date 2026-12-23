import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figuresOf, inStudioOrder, leadWork, picturesOf, statsOf } from './studio.js';

test('an impact line becomes figures, and words without a number none', () => {
  assert.deepEqual(figuresOf('200+ patients, 7 staff roles'), [{ value: '200+', label: 'patients' }, { value: '7', label: 'staff roles' }]);
  assert.deepEqual(figuresOf('250 guests, KSh 300,000+ in gifts')[1], { value: 'KSh 300,000+', label: 'in gifts' });
  assert.deepEqual(figuresOf('Trusted by many'), []);
  assert.deepEqual(figuresOf(null), []);
});

test('products come in the studio’s order, new ones last, without the site itself', () => {
  assert.deepEqual(inStudioOrder([{ slug: 'new' }, { slug: 'okjtech-portfolio' }, { slug: 'naoa' }, { slug: 'tibu' }]).map((p) => p.slug), ['tibu', 'naoa', 'new']);
});

test('the Work page opens with the chosen projects that have pictures, then featured ones, each once', () => {
  const shot = ['/a.webp'];
  const clients = [{ slug: 'x', gallery: shot, is_featured: true }, { slug: 'nyalife-hms', gallery: shot, is_featured: true }, { slug: 'south-ring-autos', gallery: [] }, { slug: 'y', gallery: shot }];
  assert.deepEqual(leadWork(clients).map((p) => p.slug), ['nyalife-hms', 'x', 'y']);
});

test('the site’s own screenshots come before uploaded ones, each once', () => {
  const own = '/assets/images/work/a/01.webp';
  assert.deepEqual(picturesOf({ gallery: ['/storage/uploads/b.webp', own, own, null] }), [own, '/storage/uploads/b.webp']);
  assert.deepEqual(picturesOf({}), []);
});

test('stats become three short figures, a year without its "since"', () => {
  const stats = [{ value: 'Since 2021', label: 'Years building' }, { value: 'Laravel + Next.js', label: 'Stack' }, { value: '20+', label: 'projects' }];
  assert.deepEqual(statsOf(stats), [{ value: '2021', label: 'the year it started' }, { value: '20+', label: 'projects' }]);
});
