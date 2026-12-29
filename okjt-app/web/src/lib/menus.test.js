import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serviceColumns, studioColumns, workColumns } from './menuColumns.js';

test('services sit under their approach pillar, or their category without one', () => {
  const pillar = { id: 1, title: 'Build', slug: 'build' };
  const columns = serviceColumns([{ slug: 'a', title: 'A', pillar }, { slug: 'b', title: 'B', category: 'Design' }, { slug: 'c', title: 'C', pillar }]);
  assert.deepEqual(columns.map((c) => [c.title, c.to, c.items.map((i) => i.to)]), [
    ['Build', '/our-approach/build', ['/services/a', '/services/c']],
    ['Design', '/services', ['/services/b']],
  ]);
});

test('work: each sector opens its tab, each product its own page; an empty column is left out', () => {
  const columns = workColumns([{ id: 'health', label: 'Health', projects: [{}, {}] }, { id: 'legal', label: 'Legal & policy', projects: [{}] }], [{ slug: 'naoa', title: 'Naoa: weddings' }, { slug: 'naoa-old', title: 'Naoa' }]);
  assert.deepEqual(columns[0].items.map((i) => [i.to, i.note]), [['/projects#sector-health', '2 projects'], ['/projects#sector-legal', '1 project']]);
  assert.deepEqual(columns[1].items, [{ to: '/projects/naoa', label: 'Naoa' }]);
  assert.deepEqual(workColumns([], []), []);
});

test('studio: every page that left the bar is in the menu, and booking only once a link is set', () => {
  const all = (booking) => studioColumns([{ slug: 'plan', title: 'Plan' }], booking).flatMap((c) => [c.to, ...c.items.map((i) => i.to)]).filter(Boolean);
  for (const page of ['/about', '/how-we-work', '/integrations', '/kit', '/our-approach', '/our-approach/plan', '/contact']) assert.ok(all(false).includes(page), page);
  assert.ok(!all(false).includes('/book'));
  assert.ok(all(true).includes('/book'));
});
