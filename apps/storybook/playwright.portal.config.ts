import { defineConfig } from '@playwright/test';

/*
 * Layout checks for the portal at designsystem.nikolayvalev.com, served
 * locally by packages/mcp-server/scripts/serve-portal.ts. Kept apart from the
 * visual config so the Storybook build is not needed to run them.
 */
const baseURL = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './tests/portal',
  fullyParallel: false,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  outputDir: './test-results/portal',
  use: {
    baseURL,
    colorScheme: 'light',
    locale: 'en-US',
  },
  webServer: {
    command: 'pnpm --filter @nikolayvalev/design-system-mcp serve:portal',
    url: `${baseURL}/healthz`,
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
