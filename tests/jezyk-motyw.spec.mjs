import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { STRONY, STRONY_UK, roznokolorowePrzyciski } from './wspolne.mjs';

const jezyk = (page) => page.locator('.jezyk summary');
const motyw = (page) => page.locator('.motyw');

test('lista języków pokazuje polski, potem ukraiński, i otwiera tę samą zakładkę', async ({ page }) => {
  await page.goto('oferta/');
  const lista = page.locator('.jezyk li');
  await expect(lista.first()).toBeHidden();
  await jezyk(page).click();
  await expect(lista).toHaveText(['Polski', 'Українська']);
  await lista.nth(1).getByRole('link').click();
  await expect(page).toHaveURL(/\/uk\/oferta\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
  await expect(page.locator('h1')).toHaveText('Сервісні послуги');
  await jezyk(page).click();
  await lista.first().getByRole('link').click();
  await expect(page.locator('h1')).toHaveText('Oferta serwisowa');
});

test('lista języków zamyka się klawiszem Escape i kliknięciem obok', async ({ page }) => {
  await page.goto('');
  await jezyk(page).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.jezyk')).not.toHaveAttribute('open');
  await jezyk(page).click();
  await page.locator('footer strong').click();
  await expect(page.locator('.jezyk')).not.toHaveAttribute('open');
});

test('ukraiński sklep filtruje i pokazuje szczegóły po ukraińsku', async ({ page }) => {
  await page.goto('uk/sklep/');
  await expect(page.locator('.pozycja')).toHaveCount(3);
  await page.locator('#cecha').evaluate((s) => { s.value = 'Нове'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(page.locator('.pozycja')).toHaveCount(2);
  await page.locator('.pozycja .przycisk').first().click();
  await expect(page.locator('dialog[open] h2')).toHaveText(/^ТЕСТ/);
});

test('motyw jest domyślnie jasny, a wybrany ciemny zostaje na innych stronach', async ({ page }) => {
  await page.goto('');
  const tlo = page.locator('html');
  await expect(tlo).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await motyw(page).click();
  await expect(tlo).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(motyw(page)).toHaveAttribute('aria-pressed', 'true');
  await page.goto('uk/kontakt/');
  await expect(tlo).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await motyw(page).click();
  await expect(tlo).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

for (const adres of [...STRONY, ...STRONY_UK]) {
  test(`ciemny motyw na /${adres} ma dobry kontrast i jednakowe przyciski`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('artomet-motyw', 'ciemny'));
    await page.goto(adres);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(await roznokolorowePrzyciski(page)).toEqual([]);
  });
}
