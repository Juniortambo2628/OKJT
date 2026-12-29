import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/*
 * What axe finds against WCAG A and AA, on a phone and a laptop: names for
 * screen readers, labels, contrast, zoom, structure. Automatic checks find
 * only some problems, so still try a page with the keyboard.
 */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SIZES = { phone: { width: 390, height: 844 }, laptop: { width: 1280, height: 800 } };

const PUBLIC = {
  'the main pages': ['/', '/about', '/services', '/projects', '/projects/flagship', '/our-approach', '/insights', '/client-impact', '/contact', '/book'],
  'the other pages': ['/how-we-work', '/integrations', '/kit', '/tools/site-check', '/tools/estimate', '/tools/launch-checklist', '/privacy', '/terms', '/cookies', '/no-such-page', '/admin/login', '/admin/password-reset'],
};
// One of each kind of page that opens from a list.
const LISTS = { '/services': '/api/services', '/projects': '/api/projects', '/insights': '/api/insights', '/our-approach': '/api/pillars' };
const DASHBOARD = ['', 'projects', 'services', 'pillars', 'insights', 'testimonials', 'clients', 'team', 'values', 'stats', 'requests', 'subscribers', 'rsvps', 'media', 'settings', 'estimator', 'users'].map((page) => `/admin/${page}`);
// UserSeeder's own account, on the throwaway database.
const ADMIN = { email: 'admin@okjtech.com', password: 'admin123' };

async function check(page, path) {
  const errors = [];
  const onError = (error) => errors.push(error.message);
  page.on('pageerror', onError);
  await page.goto(path);
  await expect(page.locator('h1, h2').first(), path).toBeVisible();
  // To the end and back, so everything that appears on scrolling has.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((done) => { setTimeout(done, 40); }); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const findings = violations.flatMap((v) => v.nodes.map((n) => `${v.id}, ${n.target.join(' ')}: ${n.any[0]?.message ?? v.help}`));
  page.off('pageerror', onError);
  expect.soft([...errors, ...findings], path).toEqual([]);
}

for (const [size, viewport] of Object.entries(SIZES)) {
  test.describe(`on a ${size}`, () => {
    test.use({ viewport });

    for (const [name, paths] of Object.entries(PUBLIC)) {
      test(name, async ({ page }) => {
        test.setTimeout(150_000);
        for (const path of paths) await check(page, path);
      });
    }

    test('the bar’s menus, opened from the keyboard', async ({ page }) => {
      await page.goto('/projects');
      const phone = viewport.width < 1024;
      if (phone) await page.getByRole('button', { name: 'Open menu' }).click();
      const bar = page.locator('header');
      for (const name of phone ? ['Services', 'Work', 'Studio'] : [/^Services:/, /^Work:/, /^Studio:/]) {
        const button = bar.getByRole('button', { name });
        await button.focus();
        await page.keyboard.press('Enter');
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        // Past the bar's own fade.
        await page.waitForTimeout(500);
        const { violations } = await new AxeBuilder({ page }).include('header').withTags(WCAG).analyze();
        expect.soft(violations.flatMap((v) => v.nodes.map((n) => `${v.id}, ${n.target.join(' ')}`)), String(name)).toEqual([]);
      }
      // Pages that left the bar are one press away.
      await bar.getByRole('link', { name: 'Integrations' }).click();
      await expect(page).toHaveURL(/\/integrations$/);
    });

    test('the bar’s menus stay under the pointer', async ({ page }) => {
      test.skip(viewport.width < 1024, 'a phone has one menu');
      await page.goto('/projects');
      // Logos as far apart in width as somebody might upload.
      await page.addStyleTag({ content: '.okjt-site-nav-over > div:first-child img { width: 160px } .okjt-site-nav-solid > div:first-child img { width: 45px }' });
      for (const name of [/^Services:/, /^Work:/, /^Studio:/]) {
        await page.mouse.move(viewport.width / 2, viewport.height - 40);
        await page.waitForTimeout(500);
        const button = page.locator('header').getByRole('button', { name });
        const box = await button.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(800); // past the bar's own change
        await expect(button).toHaveAttribute('aria-expanded', 'true');
      }
      // The button at the end reaches the bar's edge, as the menu under it does.
      const edge = async (locator) => { const box = await locator.boundingBox(); return Math.round(box.x + box.width); };
      const bar = page.locator('.okjt-site-nav');
      expect(Math.abs(await edge(bar.getByRole('link', { name: 'Start a Project' }).first()) - await edge(bar.locator('.okjt-mega')))).toBeLessThan(3);
    });

    test('a page from each list', async ({ page, request }) => {
      test.setTimeout(90_000);
      for (const [path, api] of Object.entries(LISTS)) {
        const body = await (await request.get(api)).json();
        await check(page, `${path}/${(body.data ?? body)[0].slug}`);
      }
    });

    test('the dashboard', async ({ page, request }) => {
      test.setTimeout(180_000);
      const { token } = await (await request.post('/api/login', { data: ADMIN })).json();
      await page.addInitScript((value) => localStorage.setItem('auth_token', value), token);
      for (const path of DASHBOARD) await check(page, path);
      expect(page.url()).toContain('/admin/users');
    });
  });
}
