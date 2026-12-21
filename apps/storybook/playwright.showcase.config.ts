import { defineConfig } from '@playwright/test';

/*
 * Not a test suite: it renders the reference screen in every vision and saves
 * the images the portal's device showcase shows. Run by the "Update Visual
 * Baselines" workflow inside the pinned Playwright image.
 */
const baseURL = 'http://127.0.0.1:6006';

export default defineConfig({
  testDir: './tests/showcase',
  fullyParallel: false,
  reporter: 'list',
  outputDir: './test-results/showcase',
  use: { baseURL, colorScheme: 'light', locale: 'en-US' },
  webServer: {
    command: 'pnpm run build && pnpm run serve:storybook',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 300000,
  },
});
