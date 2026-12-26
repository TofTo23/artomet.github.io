import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { STRONY, STRONY_UK, MENU, MENU_UK, TELEFON, EMAIL, roznokolorowePrzyciski } from './wspolne.mjs';

const PALETA = ['12,14,136', '0,0,0', '125,132,145', '255,255,255', '10,129,209'];

for (const adres of [...STRONY, ...STRONY_UK, 'nie-ma-takiej-strony/']) {
  test.describe(`/${adres}`, () => {
    test('wczytuje się bez błędów i brakujących plików', async ({ page }) => {
      const problemy = [];
      page.on('pageerror', (e) => problemy.push(e.message));
      page.on('response', (r) => {
        if (r.status() >= 400 && r.request().resourceType() !== 'document') problemy.push(r.url());
      });
      const odp = await page.goto(adres, { waitUntil: 'networkidle' });
      expect(odp.status()).toBe(adres.startsWith('nie-ma') ? 404 : 200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Artomet/);
      expect(problemy).toEqual([]);
    });

    test('ma wszystkie zakładki w menu', async ({ page }) => {
      await page.goto(adres);
      await expect(page.locator('#menu a')).toHaveText(adres.startsWith('uk/') ? MENU_UK : MENU);
    });

    test('używa wyłącznie kolorów z palety', async ({ page }) => {
      await page.goto(adres);
      const obce = await page.evaluate((paleta) => {
        const wlasciwosci = ['color', 'background-color', 'border-top-color', 'border-right-color',
          'border-bottom-color', 'border-left-color', 'outline-color', 'text-decoration-color', 'fill', 'stroke'];
        const wynik = new Set();
        for (const el of document.querySelectorAll('html, body, body *')) {
          for (const pseudo of [null, '::before', '::after', '::marker']) {
            const styl = getComputedStyle(el, pseudo);
            for (const w of wlasciwosci) {
              const m = styl.getPropertyValue(w).match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
              if (!m) { if (/^(#|color|lab|oklab|hsl)/.test(styl.getPropertyValue(w))) wynik.add(`${el.tagName} ${w} ${styl.getPropertyValue(w)}`); continue; }
              if (m[4] === '0') continue;
              if (m[4] || !paleta.includes(`${m[1]},${m[2]},${m[3]}`)) wynik.add(`${el.tagName}.${el.className} ${w} ${m[0]}`);
            }
            if (/gradient/.test(styl.backgroundImage)) wynik.add(`${el.tagName} gradient`);
          }
        }
        return [...wynik];
      }, PALETA);
      expect(obce).toEqual([]);
    });

    test('przechodzi audyt dostępności (kontrast, etykiety, struktura)', async ({ page }) => {
      await page.goto(adres);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });

    test('przyciski obok siebie mają ten sam kolor', async ({ page }) => {
      await page.goto(adres);
      expect(await roznokolorowePrzyciski(page)).toEqual([]);
    });

    test('stopka podaje telefon i e-mail, a nagłówek nie', async ({ page }) => {
      await page.goto(adres);
      const stopka = page.locator('footer');
      await expect(stopka.locator(`a[href="${TELEFON}"]`)).toHaveText('+48 605 885 921');
      await expect(stopka.locator(`a[href="mailto:${EMAIL}"]`)).toHaveText(EMAIL);
      await expect(page.locator('header').locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
    });

    test('nie przewija się w poziomie', async ({ page }) => {
      for (const width of [320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(adres);
        const szerokosc = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(szerokosc, `szerokość ${width}px`).toBeLessThanOrEqual(width);
      }
    });

    test('podświetla po najechaniu tylko linki i przyciski', async ({ page }) => {
      await page.goto(adres);
      const zle = await page.evaluate(() => {
        const wynik = [];
        const sprawdz = (reguly) => {
          for (const r of reguly) {
            if (r.cssRules?.length) sprawdz(r.cssRules);
            if (!r.selectorText?.includes(':hover')) continue;
            for (const sel of r.selectorText.split(/,(?![^(]*\))/)) {
              if (!sel.includes(':hover')) continue;
              // Element, na którym stoi :hover, musi być klikalny.
              const cel = sel.slice(0, sel.indexOf(':hover')).trim();
              for (const el of document.querySelectorAll(cel)) {
                if (!el.matches('a[href], button')) wynik.push(`${sel} -> ${el.tagName}`);
              }
            }
          }
        };
        for (const arkusz of document.styleSheets) sprawdz(arkusz.cssRules);
        return wynik;
      });
      expect(zle).toEqual([]);
    });
  });
}

test('pliki graficzne logo używają tylko kolorów z palety', async ({ request }) => {
  for (const plik of ['logo_name.svg', 'favicon.svg']) {
    const svg = await (await request.get(plik)).text();
    const kolory = [...new Set(svg.match(/#[0-9a-f]{3,8}\b/gi).map((k) => k.toUpperCase()))];
    for (const k of kolory) expect(['#0C0E88', '#000000', '#7D8491', '#FFFFFF', '#0A81D1']).toContain(k);
  }
});

test('każda zakładka prowadzi do swojej strony i jest oznaczona jako bieżąca', async ({ page, isMobile }) => {
  for (const nazwa of MENU) {
    await page.goto('');
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#menu').getByRole('link', { name: nazwa, exact: true }).click();
    await expect(page.locator('h1')).not.toHaveText(/Serwis urządzeń medycznych/);
    await expect(page.locator('#menu a[aria-current="page"]')).toHaveText([nazwa]);
  }
});

test('menu na telefonie otwiera się i zamyka', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'na komputerze menu jest zawsze widoczne');
  await page.goto('');
  const przycisk = page.getByRole('button', { name: 'Menu' });
  await expect(page.locator('#menu')).toBeHidden();
  const przed = await page.locator('.logo').boundingBox();
  await przycisk.click();
  await expect(przycisk).toHaveAttribute('aria-expanded', 'true');
  expect(await page.locator('.logo').boundingBox()).toEqual(przed);
  await expect(page.locator('#menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeHidden();
  await expect(przycisk).toBeFocused();
});

test('oferta pokazuje usługi jako listę punktowaną, bez kafelków', async ({ page }) => {
  await page.goto('oferta/');
  const lista = page.locator('section', { has: page.getByRole('heading', { name: 'Obsługa techniczna urządzeń' }) }).locator('ul');
  await expect(lista.locator('> li')).toHaveCount(6);
  await expect(lista).toContainText('Przeglądy okresowe i konserwacja');
  await expect(lista).toContainText('Doradztwo techniczne');
  for (const li of await lista.locator('> li').all()) {
    const s = await li.evaluate((el) => {
      const c = getComputedStyle(el);
      return { znak: c.listStyleType, ramka: c.borderTopWidth, tlo: c.backgroundColor, widok: c.display };
    });
    expect(s).toEqual({ znak: 'square', ramka: '0px', tlo: 'rgba(0, 0, 0, 0)', widok: 'list-item' });
  }
});

test('punkt listy nie zmienia wyglądu po najechaniu, a przycisk tak', async ({ page, isMobile }) => {
  test.skip(isMobile, 'telefon nie ma kursora');
  await page.goto('oferta/');
  const wyglad = (l) => l.evaluate((el) => {
    const c = getComputedStyle(el);
    return [c.color, c.backgroundColor, c.boxShadow, c.borderColor, c.transform].join('|');
  });
  const punkt = page.locator('main ul > li').first();
  const przed = await wyglad(punkt);
  await punkt.hover();
  expect(await wyglad(punkt)).toBe(przed);

  const przycisk = page.locator('main .przycisk').first();
  await przycisk.scrollIntoViewIfNeeded();
  const przedPrzycisk = await wyglad(przycisk);
  await przycisk.hover();
  await expect.poll(() => wyglad(przycisk)).not.toBe(przedPrzycisk);
});

test('kontakt podaje telefon i e-mail jako działające linki', async ({ page }) => {
  await page.goto('kontakt/');
  await expect(page.locator(`main a[href="${TELEFON}"]`)).toBeVisible();
  await expect(page.locator(`main a[href="mailto:${EMAIL}"]`)).toBeVisible();
});

test('formularz wskazuje brakujące pola, a wypełniony przygotowuje wiadomość', async ({ page }) => {
  await page.goto('kontakt/');
  const wyslij = page.getByRole('button', { name: 'Wyślij wiadomość' });
  await wyslij.click();
  await expect(page.getByLabel('Imię')).toBeFocused();
  await expect(page.getByText('Podaj imię.')).toBeVisible();
  await expect(page.getByLabel('Imię')).toHaveAttribute('aria-invalid', 'true');

  await page.getByLabel('Imię').fill('Anna');
  await expect(page.getByText('Podaj imię.')).toBeHidden();
  await page.getByLabel('E-mail').fill('to nie jest adres');
  await page.getByLabel('Wiadomość').fill('Proszę o przegląd autoklawu & AED');
  await wyslij.click();
  await expect(page.getByText('Podaj poprawny adres e-mail')).toBeVisible();

  await page.getByLabel('E-mail').fill('anna@example.com');
  await wyslij.click();
  const link = page.getByRole('status').getByRole('link');
  await expect(link).toBeVisible();
  const url = new URL(await link.getAttribute('href'));
  expect(url.protocol + url.pathname).toBe(`mailto:${EMAIL}`);
  expect(url.searchParams.get('body')).toContain('Proszę o przegląd autoklawu & AED');
  expect(url.searchParams.get('body')).toContain('anna@example.com');
});

test('kontakt zawiera tylko dane firmy i formularz', async ({ page }) => {
  await page.goto('kontakt/');
  await expect(page.locator('main address')).toContainText('NIP: 8411285310');
  await expect(page.locator('main h2')).toHaveCount(0);
  await expect(page.locator('main p:visible')).toHaveCount(0);
  await expect(page.locator('main a')).toHaveCount(2);
  await expect(page.locator('main form')).toHaveCount(1);
});

test('współpraca nie ma sekcji „Od zgłoszenia do realizacji”', async ({ page }) => {
  await page.goto('wspolpraca/');
  await expect(page.getByText('Od zgłoszenia do realizacji')).toHaveCount(0);
});

test('strona główna nie ma sekcji „Porozmawiajmy o Twoim urządzeniu”', async ({ page }) => {
  await page.goto('');
  await expect(page.getByText('Porozmawiajmy')).toHaveCount(0);
  await expect(page.getByText('Podaj model urządzenia')).toHaveCount(0);
});

test('góra strony głównej ma jasne tło i nie ma przycisków', async ({ page }) => {
  await page.goto('');
  const gora = page.locator('.start');
  await expect(gora).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(gora.locator('h1')).toHaveCSS('color', 'rgb(12, 14, 136)');
  await expect(gora.locator('p')).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(gora.locator('a, button')).toHaveCount(0);
});
