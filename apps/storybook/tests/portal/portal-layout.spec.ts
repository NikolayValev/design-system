import { expect, test } from '@playwright/test';

/*
 * No portal page may be wider than the screen. Wide content such as code and
 * tables has to scroll inside its own box. The pages once scrolled sideways on
 * a phone because a code block pushed its step past the edge, and the body's
 * overflow-x: clip would hide that from a scrollWidth check, so this looks at
 * every element's right edge instead.
 */
const PAGES = ['/', '/engineers', '/docs', '/catalog', '/floor', '/tokens', '/recruiters'];
const WIDTHS = [375, 768, 1280];

for (const width of WIDTHS) {
  for (const path of PAGES) {
    test(`${path} fits a ${width}px screen`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);

      const overflowing = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const scrolls = (el: Element) => {
          const { overflowX } = getComputedStyle(el);
          return overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'hidden';
        };
        const insideScroller = (el: Element) => {
          for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
            if (scrolls(node)) return true;
          }
          return false;
        };
        return [...document.body.querySelectorAll('*')]
          .filter(el => {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return false;
            return rect.right > viewport + 1 && !insideScroller(el);
          })
          .slice(0, 5)
          .map(el => `${el.tagName.toLowerCase()}.${el.className} right=${Math.round(el.getBoundingClientRect().right)}`);
      });

      await page.screenshot({
        path: testInfo.outputPath(`${path === '/' ? 'home' : path.slice(1)}-${width}.png`),
        fullPage: true,
      });

      expect(overflowing, `elements past the ${width}px edge`).toEqual([]);
    });
  }
}
