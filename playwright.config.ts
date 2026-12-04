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
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Production preview: no Vite dependency-optimizer reload mid-test.
    command: 'pnpm build && pnpm preview --port 5199 --strictPort',
    url: 'http://127.0.0.1:5199',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
