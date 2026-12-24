import { test } from 'node:test';
import assert from 'node:assert/strict';
import { itemsOf } from './searchItems.js';

test('the search lists what is live, each on its own page, with its words as plain text', () => {
  const items = itemsOf({
    services: [{ slug: 'shops', title: 'Online shops', description: 'Sell online', content: '<p>With <b>M-Pesa</b></p>' }, { slug: 'old', title: 'Old', is_active: false }],
    projects: [{ slug: 'example', title: 'Example House', technologies: ['Laravel'], outcome: '<p>Fewer calls</p>' }],
    insights: [{ slug: 'draft', title: 'Draft', is_published: false }],
    integrations: [{ id: 'sms', title: 'SMS', intro: 'Texts', steps: [{ title: 'Logged', text: 'Every one' }] }],
  });
  assert.deepEqual(items.map((i) => i.to), ['/services/shops', '/projects/example', '/integrations#sms']);
  assert.equal(items[0].keywords, 'With M-Pesa');
  assert.equal(items[1].keywords, 'Laravel Fewer calls');
  assert.equal(items[2].keywords, 'Logged Every one');
});
