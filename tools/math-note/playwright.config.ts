import { defineConfig, devices } from '@playwright/test';

// Chromium with a phone-sized window by default: the chapters are read and the notes written on a phone. Each test that needs
// another size sets its own viewport. Port 4178 (site 4321, folio 4173, tabula 4174, fairway-note 4175, range-note 4176,
// quiet-note 4177, assembled 4400).
export default defineConfig({
  testDir: './tests',
  testMatch: '**/e2e.spec.ts',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4178',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: 'bun run build && bun run preview --port 4178 --strictPort',
    url: 'http://127.0.0.1:4178',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
