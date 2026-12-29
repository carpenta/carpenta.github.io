import { defineConfig, devices } from '@playwright/test';

// Chromium with a phone-sized window by default: the app is used on a phone, morning and evening. Each test that needs
// another size sets its own viewport. Port 4182 (site 4321, tools 4173–4181, assembled 4400).
export default defineConfig({
  testDir: './tests',
  testMatch: '**/e2e.spec.ts',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4182',
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } }],
  webServer: {
    command: 'bun run build && bun run preview --port 4182 --strictPort',
    url: 'http://127.0.0.1:4182',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
