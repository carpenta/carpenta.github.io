import { defineConfig, devices } from '@playwright/test';

// A phone-sized window by default: the panel is mostly looked at on a phone. Tests that need another size set their own.
// Port 4179 (site 4321, folio 4173, tabula 4174, fairway-note 4175, range-note 4176, quiet-note 4177, math-note 4178,
// assembled 4400).
export default defineConfig({
  testDir: './tests',
  testMatch: '**/e2e.spec.ts',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4179', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } }],
  webServer: {
    command: 'bun run build && bun run preview --port 4179 --strictPort',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
