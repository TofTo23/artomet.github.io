import { defineConfig, devices } from '@playwright/test';

// Domyślnie testy sprawdzają wersję lokalną. Inny adres można podać w zmiennej ADRES,
// na przykład https://tofto23.github.io/artomet.github.io/
const LOKALNY = 'http://127.0.0.1:4173/artomet.github.io/';
const baseURL = process.env.ADRES ?? LOKALNY;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    // Testy zaczynają po potwierdzeniu okna dla specjalistów; samo okno sprawdza profesjonalista.spec.mjs.
    storageState: {
      cookies: [],
      origins: [{ origin: new URL(baseURL).origin, localStorage: [{ name: 'artomet-profesjonalista', value: 'tak' }] }],
    },
  },
  // Testy korzystają z zainstalowanego Chrome, bez pobierania osobnej przeglądarki.
  projects: [
    { name: 'komputer', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'telefon', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: baseURL === LOKALNY
    ? { command: 'node tests/serwer.mjs', url: LOKALNY, reuseExistingServer: true }
    : undefined,
});
