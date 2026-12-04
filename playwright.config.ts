import { defineConfig, devices } from '@playwright/test';

/**
 * Uses the system Chrome (`channel: 'chrome'`) because Playwright's bundled
 * Chromium no longer ships for this macOS version. No browser download needed.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5199',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: (process.env.PLAYWRIGHT_BROWSERS ?? 'chrome').split(',').map((browser) => {
    if (browser === 'firefox') {
      return { name: 'firefox', use: { ...devices['Desktop Firefox'] } };
    }
    if (browser === 'webkit') {
      return { name: 'webkit', use: { ...devices['Desktop Safari'] } };
    }
    return { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } };
  }),
  webServer: {
    // Production preview: no Vite dependency-optimizer reload mid-test.
    command: 'pnpm build && pnpm preview --port 5199 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:5199',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
