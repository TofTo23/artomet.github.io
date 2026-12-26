import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { TELEFON, EMAIL, roznokolorowePrzyciski } from './wspolne.mjs';

const ZAKLADKI = [
  { adres: 'sklep/', filtr: 'Stan', wartosc: 'Używany, po przeglądzie', zostaje: 1 },
  { adres: 'szkolenia/', filtr: 'Forma', wartosc: 'Online', zostaje: 1 },
];
const cenaJakoLiczba = (t) => Number(t.replace(/[^\d]/g, ''));

for (const { adres, filtr, wartosc, zostaje } of ZAKLADKI) {
  test.describe(`/${adres}`, () => {
    test.beforeEach(async ({ page, isMobile }) => {
      await page.goto(adres);
      // Na telefonie dodatkowe filtry są zwinięte.
      if (isMobile) await page.getByRole('button', { name: 'Filtry i sortowanie' }).click();
    });

    test('pokazuje 3 pozycje ze zdjęciem, tytułem i ceną', async ({ page }) => {
      const pozycje = page.locator('.pozycja');
      await expect(pozycje).toHaveCount(3);
      for (const p of await pozycje.all()) {
        await p.scrollIntoViewIfNeeded();
        const img = p.locator('img');
        await expect(img).toHaveAttribute('alt', /.{10,}/);
        await expect.poll(() => img.evaluate((i) => i.naturalWidth)).toBeGreaterThan(300);
        await expect(p.getByRole('heading')).not.toBeEmpty();
        await expect(p.locator('.cena')).toHaveText(/^test$|\d.*zł/);
      }
      await expect(page.getByRole('status')).toHaveText('3 pozycje');
    });

    test('wybranie kategorii nie przesuwa przycisków', async ({ page }) => {
      const uklad = () => page.locator('.wybory button').evaluateAll((p) => p.map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth]));
      const przed = await uklad();
      for (const p of await page.locator('.wybory button').all()) {
        await p.click();
        expect(await uklad()).toEqual(przed);
      }
    });

    test('filtruje po kategorii', async ({ page }) => {
      for (const k of ['Stomatologia', 'Fizjoterapia', 'AED i ratownictwo']) {
        const przycisk = page.getByRole('button', { name: k, exact: true });
        await przycisk.click();
        await expect(przycisk).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('.pozycja')).toHaveCount(1);
        await expect(page.locator('.pozycja .kategoria')).toHaveText(k);
        await expect(page.getByRole('status')).toHaveText('1 pozycja');
      }
      await page.getByRole('button', { name: 'Wszystkie', exact: true }).click();
      await expect(page.locator('.pozycja')).toHaveCount(3);
    });

    test(`filtruje po polu „${filtr}”`, async ({ page }) => {
      await page.getByLabel(filtr).selectOption({ label: wartosc });
      await expect(page.locator('.pozycja')).toHaveCount(zostaje);
      await expect(page.locator('.pozycja').first()).toContainText(wartosc);
    });

    test('filtruje po cenie i sortuje', async ({ page }) => {
      const ceny = async () => (await page.locator('.pozycja .cena').allTextContents()).map(cenaJakoLiczba);
      test.skip((await page.locator('.pozycja .cena').first().textContent()) === 'test', 'pozycje nie mają jeszcze prawdziwych cen');
      const wszystkie = await ceny();

      await page.getByLabel('Sortowanie').selectOption({ label: 'Cena rosnąco' });
      expect(await ceny()).toEqual([...wszystkie].sort((a, b) => a - b));
      await page.getByLabel('Sortowanie').selectOption({ label: 'Cena malejąco' });
      expect(await ceny()).toEqual([...wszystkie].sort((a, b) => b - a));

      const zakres = page.getByLabel('Cena', { exact: true });
      const opcje = (await zakres.locator('option').evaluateAll((o) => o.map((x) => x.value))).filter(Boolean);
      let razem = 0;
      for (const o of opcje) {
        await zakres.selectOption(o);
        const [od, doo] = o.split('-').map(Number);
        const widoczne = await ceny();
        for (const c of widoczne) { expect(c).toBeGreaterThanOrEqual(od); if (doo) expect(c).toBeLessThan(doo); }
        razem += widoczne.length;
      }
      expect(razem).toBe(3);
    });

    test('przy braku wyników proponuje wyczyszczenie filtrów', async ({ page }) => {
      const wyczysc = page.getByRole('button', { name: 'Wyczyść filtry' });
      await expect(wyczysc).toBeHidden();
      const kategorie = ['Stomatologia', 'Fizjoterapia', 'AED i ratownictwo'];
      await page.getByLabel(filtr).selectOption({ label: wartosc });
      for (const k of kategorie) {
        await page.getByRole('button', { name: k, exact: true }).click();
        if (await page.locator('.pozycja').count() === 0) break;
      }
      await expect(page.getByText('Brak pozycji dla wybranych filtrów')).toBeVisible();
      await expect(page.getByRole('status')).toHaveText('0 pozycji');
      await wyczysc.click();
      await expect(page.locator('.pozycja')).toHaveCount(3);
      await expect(page.getByLabel(filtr)).toHaveValue('');
      await expect(page.getByRole('button', { name: 'Wszystkie', exact: true })).toHaveAttribute('aria-pressed', 'true');
    });

    test('popup pokazuje szerszy opis, telefon i e-mail', async ({ page }) => {
      for (const p of await page.locator('.pozycja').all()) {
        const tytul = (await p.getByRole('heading').textContent()).replace(/\s+/g, ' ');
        const cena = await p.locator('.cena').textContent();
        const skrot = await p.locator('.skrot').textContent();
        await p.getByRole('button').click();

        const okno = page.getByRole('dialog', { name: tytul });
        await expect(okno).toBeVisible();
        await expect(okno.locator('.cena')).toHaveText(cena);
        expect(await roznokolorowePrzyciski(page)).toEqual([]);
        expect((await okno.locator('.opis').textContent()).length).toBeGreaterThan(skrot.length);
        await expect(okno.locator(`a[href="${TELEFON}"]`)).toContainText('605 885 921');
        const mail = okno.locator(`a[href^="mailto:${EMAIL}"]`);
        await expect(mail).toContainText(EMAIL);
        expect(new URL(await mail.getAttribute('href')).searchParams.get('subject')).toContain(tytul);

        await okno.getByRole('button', { name: 'Zamknij' }).click();
        await expect(okno).toBeHidden();
        await expect(p.getByRole('button')).toBeFocused();
      }
    });

    test('popup zamyka się klawiszem Escape i kliknięciem w tło', async ({ page, isMobile }) => {
      const okno = page.getByRole('dialog');
      const otworz = page.locator('.pozycja').first().getByRole('button');
      await otworz.click();
      await expect(okno).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(okno).toBeHidden();

      if (isMobile) return; // na telefonie popup zajmuje cały ekran, nie ma tła
      await otworz.click();
      await okno.locator('h2').click();
      await expect(okno).toBeVisible();
      await page.mouse.click(3, 3);
      await expect(okno).toBeHidden();
    });

    test('kliknięcie w zdjęcie też otwiera popup', async ({ page }) => {
      const p = page.locator('.pozycja').first();
      await p.scrollIntoViewIfNeeded();
      const r = await p.locator('img').boundingBox();
      await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('popup mieści się na ekranie i przechodzi audyt dostępności', async ({ page }) => {
      await page.locator('.pozycja').first().getByRole('button').click();
      const okno = page.getByRole('dialog');
      await expect(okno).toBeVisible();
      const r = await okno.boundingBox();
      const { width, height } = page.viewportSize();
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(width);
      expect(r.y + r.height).toBeLessThanOrEqual(height);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  });
}
