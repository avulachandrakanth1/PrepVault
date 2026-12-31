import { defineConfig, devices } from '@playwright/test';

/**
 * Tests run against the production build, served by Cloudflare's own local server together with
 * the real proxy function and the three real services.
 */
const SITE_URL = 'http://localhost:8788';
const isCI = !!process.env['CI'];

const service = (name: string, port: number) => ({
  command: `node --env-file=apps/${name}/.env dist/apps/${name}/main.mjs`,
  cwd: '../..',
  url: `http://localhost:${port}/health`,
  reuseExistingServer: !isCI,
});

const screen = (width: number, height: number) => ({
  ...devices['Desktop Chrome'],
  viewport: { width, height },
});

export default defineConfig({
  testDir: 'src',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 3,
  outputDir: '../../test-results',
  reporter: isCI
    ? [['github'], ['html', { open: 'never', outputFolder: '../../playwright-report' }]]
    : 'list',
  use: { baseURL: SITE_URL, trace: 'retain-on-failure' },
  projects: [
    { name: 'mobile-360', use: screen(360, 740) },
    { name: 'tablet-768', use: screen(768, 1024) },
    { name: 'desktop-1280', use: screen(1280, 800) },
  ],
  webServer: [
    service('gateway', 3000),
    service('notes-service', 3001),
    service('practice-service', 3002),
    {
      command: 'wrangler pages dev dist/site --port 8788 --compatibility-date 2026-12-01',
      cwd: '../..',
      url: SITE_URL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
  ],
});
