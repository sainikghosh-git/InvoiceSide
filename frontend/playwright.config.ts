import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  webServer: [
    {
      command: 'npm run build && npm run start -- --hostname 127.0.0.1 --port 3102',
      url: 'http://127.0.0.1:3102',
      env: {
        API_ORIGIN: 'http://127.0.0.1:5102',
        APP_ORIGIN: 'http://127.0.0.1:3102',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      timeout: 120000,
    },
  ],
  testMatch: '*.spec.ts',
  workers: 1,
  timeout: 120000,
  use: {
    actionTimeout: 12000,
    baseURL: 'http://127.0.0.1:3102',
    channel: process.env.CHROME_CHANNEL || undefined,
    launchOptions: { chromiumSandbox: true },
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  reporter: 'line',
});
