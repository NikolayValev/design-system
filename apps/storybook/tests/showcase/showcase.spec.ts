import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from '@playwright/test';
import { getVisionThemeIds } from '@nikolayvalev/design-system';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../../packages/mcp-server/showcase');
const STORY = 'showcase-reference-screen--default';

const DEVICES = [
  { name: 'laptop', width: 1280, height: 800, scale: 1 },
  { name: 'phone', width: 390, height: 844, scale: 2 },
] as const;

mkdirSync(OUT_DIR, { recursive: true });

for (const vision of getVisionThemeIds()) {
  for (const device of DEVICES) {
    test(`${vision} on a ${device.name}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.scale,
      });
      const page = await context.newPage();
      await page.goto(`/iframe.html?id=${STORY}&viewMode=story&globals=vision:${vision};mode:light`, {
        waitUntil: 'networkidle',
      });
      await page.waitForSelector('#storybook-root > *');
      await page.addStyleTag({
        content: '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }',
      });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.screenshot({
        path: join(OUT_DIR, `${vision}-${device.name}.jpg`),
        type: 'jpeg',
        quality: 80,
      });
      await context.close();
    });
  }
}
