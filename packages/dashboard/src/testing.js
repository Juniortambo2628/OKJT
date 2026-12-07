/**
 * Browser-test helpers for pages built with the kit. No test runner is imported:
 * pass a Playwright (or Puppeteer) page.
 *
 *   import { expectFitsViewport } from '@okjt/dashboard/testing';
 *   await page.setViewportSize({ width: 1440, height: 900 });
 *   await page.goto('/mentor');
 *   await expectFitsViewport(page);
 */

/**
 * Throws unless the document does not scroll: the check for pages that fit the
 * viewport (AdminPageLayout with `fill`, `panel` or `sections`) on a laptop. It
 * also reports what pushes the page down, to show where to look.
 */
export async function expectFitsViewport(page, { tolerance = 2 } = {}) {
  const result = await page.evaluate((tol) => {
    const doc = document.documentElement;
    const over = doc.scrollHeight - window.innerHeight;
    if (over <= tol) return null;
    const culprits = [...document.querySelectorAll('[data-layout] *')]
      .filter((el) => el.getBoundingClientRect().bottom + window.scrollY > window.innerHeight + tol)
      // Inside a scroll region only absolutely placed content (sr-only labels) can push the page.
      .filter((el) => !el.parentElement?.closest('[data-scroll-region]') || getComputedStyle(el).position === 'absolute')
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' ? `.${el.className.split(/\s+/).slice(0, 3).join('.')}` : ''}`);
    return { over, height: doc.scrollHeight, viewport: window.innerHeight, culprits };
  }, tolerance);
  if (result) {
    throw new Error(`The page is ${result.over}px taller than the window (${result.height} vs ${result.viewport}). It should fit. First elements below the fold: ${result.culprits.join(', ') || 'none found'}. If the page layout itself is too tall, set --okjt-chrome-h to your shell's header height plus the content area's top and bottom padding.`);
  }
}
