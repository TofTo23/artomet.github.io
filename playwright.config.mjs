import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/artomet.github.io/',
    // Testy korzystają z zainstalowanego Chrome, bez pobierania osobnej przeglądarki.
    channel: 'chrome',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'komputer', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'telefon', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'node tests/serwer.mjs',
    url: 'http://127.0.0.1:4173/artomet.github.io/',
    reuseExistingServer: true,
  },
});
