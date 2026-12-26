export const STRONY = ['', 'o-firmie/', 'oferta/', 'sklep/', 'szkolenia/', 'wspolpraca/', 'kontakt/'];
export const MENU = ['O firmie', 'Oferta', 'Sklep', 'Szkolenia', 'Współpraca', 'Kontakt'];
export const STRONY_UK = STRONY.map((s) => `uk/${s}`);
export const MENU_UK = ['Про компанію', 'Послуги', 'Магазин', 'Навчання', 'Співпраця', 'Контакти'];
export const TELEFON = 'tel:+48605885921';
export const EMAIL = 'artomet.slupsk@op.pl';

// Grupy widocznych przycisków o wspólnym rodzicu, które różnią się kolorem.
export const roznokolorowePrzyciski = (page) => page.evaluate(() => {
  const grupy = new Map();
  for (const e of document.querySelectorAll('.przycisk, button')) {
    if (!e.getClientRects().length) continue;
    const c = getComputedStyle(e);
    grupy.set(e.parentElement, [...(grupy.get(e.parentElement) ?? []), { nazwa: e.textContent.trim(), kolor: [c.color, c.backgroundColor, c.borderTopColor].join(' ') }]);
  }
  return [...grupy.values()].filter((g) => new Set(g.map((p) => p.kolor)).size > 1);
});
