// Wygoda na smartfonie: rozmiar pola dotyku, menu, filtry i popup.
import { test, expect } from '@playwright/test';
import { STRONY, TELEFON, EMAIL } from './wspolne.mjs';

const EKRANY = {
  'mały 320x568': { width: 320, height: 568 },
  'zwykły 360x740': { width: 360, height: 740 },
  'duży 430x932': { width: 430, height: 932 },
  'poziomo 740x360': { width: 740, height: 360 },
};

test.beforeEach(({ isMobile }) => { test.skip(!isMobile, 'testy tylko dla telefonu'); });

for (const adres of STRONY) {
  test(`/${adres}: każdy link, przycisk i pole da się trafić palcem (min. 44 px)`, async ({ page }) => {
    for (const ekran of Object.values(EKRANY)) {
      await page.setViewportSize(ekran);
      await page.goto(adres);
      const zaMale = await page.evaluate(() => [...document.querySelectorAll('a:not(.skok), button, input, select, textarea')]
        .map((e) => ({ e, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.width < 44 || r.height < 44))
        .map(({ e, r }) => `${e.textContent.trim() || e.id} ${Math.round(r.width)}x${Math.round(r.height)}`));
      expect(zaMale, `${ekran.width}x${ekran.height}`).toEqual([]);
    }
  });
}

test('pola formularzy mają min. 16 px, więc iPhone nie powiększa strony przy pisaniu', async ({ page }) => {
  for (const adres of ['kontakt/', 'sklep/', 'szkolenia/']) {
    await page.goto(adres);
    const rozmiary = await page.locator('input, select, textarea').evaluateAll((p) => p.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(Math.min(...rozmiary)).toBeGreaterThanOrEqual(16);
  }
});

test('menu otwiera się nad treścią, nie przesuwa jej i zamyka po dotknięciu obok', async ({ page }) => {
  await page.setViewportSize(EKRANY['zwykły 360x740']);
  await page.goto('oferta/');
  const naglowek = page.locator('h1');
  const przed = await naglowek.boundingBox();
  await page.getByRole('button', { name: 'Menu' }).tap();
  await expect(page.locator('#menu')).toBeVisible();
  expect(await naglowek.boundingBox()).toEqual(przed);
  await page.touchscreen.tap(180, 700);
  await expect(page.locator('#menu')).toBeHidden();
});

test('w poziomie do każdej pozycji menu da się dotrzeć', async ({ page }) => {
  await page.setViewportSize(EKRANY['poziomo 740x360']);
  await page.goto('');
  await page.getByRole('button', { name: 'Menu' }).tap();
  await page.locator('#menu').getByRole('link', { name: 'Kontakt' }).tap();
  await expect(page.locator('h1')).toHaveText('Kontakt');
});

for (const adres of ['sklep/', 'szkolenia/']) {
  test.describe(`/${adres}`, () => {
    test('pierwsza pozycja jest widoczna od razu po wejściu', async ({ page }) => {
      await page.setViewportSize(EKRANY['zwykły 360x740']);
      await page.goto(adres);
      expect((await page.locator('.pozycja').first().boundingBox()).y).toBeLessThan(600);
    });

    test('dodatkowe filtry są zwinięte, a przycisk pokazuje, ile jest włączonych', async ({ page }) => {
      await page.goto(adres);
      const przycisk = page.getByRole('button', { name: 'Filtry i sortowanie' });
      const cena = page.getByLabel('Cena', { exact: true });
      await expect(cena).toBeHidden();
      await przycisk.tap();
      await expect(przycisk).toHaveAttribute('aria-expanded', 'true');
      await cena.selectOption({ index: 1 });
      await expect(przycisk).toHaveText('Filtry i sortowanie (1)');
      await przycisk.tap();
      await expect(cena).toBeHidden();
      await page.getByRole('button', { name: 'Wyczyść filtry' }).tap();
      await expect(przycisk).toHaveText('Filtry i sortowanie');
      await expect(page.locator('.pozycja')).toHaveCount(3);
    });

    for (const [nazwa, ekran] of Object.entries(EKRANY)) {
      test(`popup, ekran ${nazwa}: telefon, e-mail i zamknięcie widać bez przewijania`, async ({ page }) => {
        await page.setViewportSize(ekran);
        await page.goto(adres);
        await page.locator('.pozycja').last().getByRole('button').tap();
        const okno = page.getByRole('dialog');
        await expect(okno).toBeVisible();
        expect(await okno.boundingBox()).toEqual({ x: 0, y: 0, ...ekran });
        for (const e of [okno.locator(`a[href="${TELEFON}"]`), okno.locator(`a[href^="mailto:${EMAIL}"]`), okno.getByRole('button', { name: 'Zamknij' })]) {
          await expect(e).toBeInViewport({ ratio: 1 });
          expect((await e.boundingBox()).height).toBeGreaterThanOrEqual(44);
        }
        // Treść przewija się do końca i nie chowa się pod paskiem z kontaktem.
        const ostatni = okno.locator('.okno li').last();
        await ostatni.scrollIntoViewIfNeeded();
        await expect(ostatni).toBeInViewport({ ratio: 1 });
        const { y, height } = await ostatni.boundingBox();
        expect(y + height).toBeLessThanOrEqual((await okno.locator('.okno-kontakt').boundingBox()).y);
      });
    }

    test('przycisk Wstecz zamyka popup i zostawia na stronie', async ({ page }) => {
      await page.goto('');
      await page.goto(adres);
      const otworz = page.locator('.pozycja').first().getByRole('button');
      const okno = page.getByRole('dialog');
      await otworz.tap();
      await expect(okno).toBeVisible();
      await page.goBack();
      await expect(okno).toBeHidden();
      expect(page.url()).toContain(adres);

      // Zamknięcie przyciskiem nie zostawia pustego kroku w historii.
      await otworz.tap();
      await okno.getByRole('button', { name: 'Zamknij' }).tap();
      await expect(okno).toBeHidden();
      await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
      await page.goBack();
      await expect(page.locator('h1')).toHaveText(/Serwis urządzeń medycznych/);
    });

    test('szybkie otwarcie kolejnej pozycji po zamknięciu działa', async ({ page }) => {
      await page.goto(adres);
      await page.evaluate(() => {
        const p = document.querySelectorAll('.pozycja button');
        p[0].click();
        document.querySelector('.zamknij').click();
        p[1].click();
      });
      await page.waitForTimeout(500);
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.goBack();
      await expect(page.getByRole('dialog')).toBeHidden();
      expect(page.url()).toContain(adres);
    });
  });
}

test('przycisk menu to trzy niebieskie kreski na białym tle, bez napisu', async ({ page }) => {
  await page.goto('');
  const przycisk = page.getByRole('button', { name: 'Menu' });
  await expect(przycisk).toHaveText('');
  await expect(przycisk.locator('svg')).toBeVisible();
  await expect(przycisk).toHaveCSS('color', 'rgb(10, 129, 209)');
  await expect(przycisk).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
