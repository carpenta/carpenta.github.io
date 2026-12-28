import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

// The same e2e tests on WebKit with an iPhone profile (touch, mobile viewport), for iPhone Safari and the home-screen
// web app. Own port (4187; fairway-note's WebKit run takes 4185, range-note's 4186), results and report folders, so it
// never reuses or overwrites the Chromium run. The checks only a real phone can make: docs/WEBKIT-QA.md.
const PORT = 4187;

export default defineConfig({
  ...base,
  outputDir: 'test-results/webkit',
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/webkit' }]],
  use: {
    ...base.use,
    baseURL: `http://127.0.0.1:${PORT}`,
    // WebKit applies the page's CSP (style-src 'self') to the <style> Playwright adds to a screenshot and logs an error
    // the suite counts as an app error (Fairway Note's WebKit finding). The trace covers failures instead.
    screenshot: 'off',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'webkit-iphone', use: { ...devices['iPhone 13'], browserName: 'webkit' } },
  ],
  webServer: {
    command: `bun run build && bun run preview --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
