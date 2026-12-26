import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { STRONY, roznokolorowePrzyciski } from './wspolne.mjs';

test.use({ storageState: { cookies: [], origins: [] } });

const okno = (page) => page.getByRole('dialog', { name: 'Strona przeznaczona dla lekarzy i specjalistów w dziedzinie medycyny' });
const potwierdz = (page) => page.getByRole('button', { name: 'Przejdź do strony' });

for (const adres of STRONY) {
  test(`/${adres}: pierwsze wejście pokazuje okno dla specjalistów`, async ({ page }) => {
    await page.goto(adres);
    await expect(okno(page)).toBeVisible();
    await expect(okno(page)).toContainText('Jeśli nie jesteś specjalistą, opuść stronę');
  });
}

test('po potwierdzeniu okno znika i nie wraca na innych podstronach', async ({ page }) => {
  await page.goto('');
  await potwierdz(page).click();
  await expect(okno(page)).toBeHidden();
  for (const adres of ['', 'sklep/', 'kontakt/']) {
    await page.goto(adres);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  }
});

test('okna nie da się pominąć klawiszem Escape ani kliknięciem w tło', async ({ page }) => {
  await page.goto('oferta/');
  for (let i = 0; i < 4; i++) await page.keyboard.press('Escape');
  await page.mouse.click(3, 3);
  await page.waitForTimeout(200);
  await expect(okno(page)).toBeVisible();
  await page.reload();
  await expect(okno(page)).toBeVisible();
});

test('„Opuść stronę” wyprowadza poza witrynę, a powrót znów pokazuje okno', async ({ page }) => {
  await page.route('https://www.google.com/**', (r) => r.fulfill({ contentType: 'text/html', body: 'poza strona' }));
  await page.goto('sklep/');
  await page.getByRole('button', { name: 'Opuść stronę' }).click();
  await expect(page).toHaveURL('https://www.google.com/');
  await page.goto('sklep/');
  await expect(okno(page)).toBeVisible();
});

test('po potwierdzeniu w Sklepie popup produktu działa normalnie', async ({ page }) => {
  await page.goto('sklep/');
  await potwierdz(page).click();
  await page.locator('.pozycja').first().getByRole('button').click();
  await expect(page.getByRole('dialog', { name: 'TEST Unit stomatologiczny z fotelem' })).toBeVisible();
});

test('okno mieści się na ekranie, ma jednakowe przyciski i przechodzi audyt dostępności', async ({ page, isMobile }) => {
  const ekrany = isMobile ? [[320, 568], [360, 740], [740, 360]] : [[1280, 800]];
  for (const [width, height] of ekrany) {
    await page.setViewportSize({ width, height });
    await page.goto('');
    for (const p of await okno(page).getByRole('button').all()) await expect(p).toBeInViewport({ ratio: 1 });
    expect(await roznokolorowePrzyciski(page)).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  }
});
