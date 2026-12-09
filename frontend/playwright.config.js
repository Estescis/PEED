import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    ...devices['Desktop Chrome'],

    baseURL: 'http://localhost:5173',

    // La página ocupará toda la resolución del video.
    viewport: {
      width: 1920,
      height: 1080,
    },

    // Resolución de la grabación.
    video: {
      mode: 'on',
      size: {
        width: 1920,
        height: 1080,
      },
    },

    trace: 'on',
    screenshot: 'only-on-failure',
  },

  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});