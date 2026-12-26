// Lista pozycji z filtrami i popupem. Wspólna dla zakładek Sklep i Szkolenia.
(() => {
  const { kontakt, kategorie, ...dzialy } = window.ARTOMET;
  const katalog = document.querySelector('[data-dzial]');
  const pozycje = dzialy[katalog.dataset.dzial];

  const filtry = katalog.querySelector('.filtry');
  const wybory = katalog.querySelector('.wybory');
  const siatka = katalog.querySelector('.siatka');
  const licznik = katalog.querySelector('[role="status"]');
  const wyczysc = katalog.querySelector('.wyczysc');
  const brak = katalog.querySelector('.brak');
  const okno = document.querySelector('dialog');

  const odmiana = new Intl.PluralRules('pl');
  const slowa = { one: 'pozycja', few: 'pozycje', many: 'pozycji', other: 'pozycji' };
  const kwota = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0, useGrouping: 'always' });
  const cena = (p) => kwota.format(p.cena) + (p.jednostka ? ` / ${p.jednostka}` : '');

  // Twarda spacja po jednoliterowych słowach, żeby nie zostawały na końcu wiersza.
  const bezSierot = (t) => t.replace(/(^|\s)([aiouwz]) /gi, '$1$2\u00a0');

  let kategoria = '';

  function el(znacznik, atrybuty = {}, ...dzieci) {
    const e = document.createElement(znacznik);
    for (const [k, v] of Object.entries(atrybuty)) e.setAttribute(k, v);
    e.append(...dzieci);
    return e;
  }
  const zdjecie = (p, reszta) => el('img', { src: `../img/${p.zdjecie}`, alt: p.alt, width: 800, height: 600, ...reszta });
  const meta = (p) => el('p', { class: 'meta' },
    el('span', { class: 'kategoria' }, kategorie[p.kategoria]), el('span', {}, p.cecha));

  function karta(p) {
    const szczegoly = el('button', { type: 'button', class: 'przycisk', 'aria-haspopup': 'dialog', 'aria-label': `Zobacz szczegóły: ${p.tytul}` }, 'Zobacz szczegóły');
    szczegoly.addEventListener('click', () => pokaz(p));
    return el('article', { class: 'pozycja' },
      zdjecie(p, { loading: 'lazy' }), meta(p), el('h2', {}, bezSierot(p.tytul)),
      el('p', { class: 'skrot' }, bezSierot(p.skrot)), el('p', { class: 'cena' }, cena(p)), szczegoly);
  }

  function pokaz(p) {
    const grafika = el('div', {}, zdjecie(p));
    if (p.autor) {
      grafika.append(el('p', { class: 'autor' }, 'Fot. ',
        el('a', { href: p.autor.zrodlo }, p.autor.nazwa), `, ${p.autor.licencja}, kadrowane`));
    }
    okno.querySelector('.okno').replaceChildren(grafika, el('div', {},
      meta(p),
      el('h2', { id: 'okno-tytul' }, bezSierot(p.tytul)),
      el('p', { class: 'cena' }, cena(p)),
      el('p', { class: 'opis' }, bezSierot(p.opis)),
      el('ul', { class: 'lista' }, ...p.punkty.map((t) => el('li', {}, t))),
      el('div', { class: 'okno-kontakt' },
        el('p', {}, 'Zadzwoń lub napisz, aby zamówić albo zapytać o szczegóły.'),
        el('div', { class: 'przyciski' },
          el('a', { class: 'przycisk', href: `tel:${kontakt.telefon.replaceAll(' ', '')}` }, kontakt.telefon),
          el('a', { class: 'przycisk jasny', href: `mailto:${kontakt.email}?subject=${encodeURIComponent(`Zapytanie: ${p.tytul}`)}` }, kontakt.email)))));
    okno.showModal();
    okno.scrollTop = 0;
  }

  function odswiez() {
    const { cecha, zakres, kolejnosc } = Object.fromEntries(new FormData(filtry));
    const [od, doo] = zakres.split('-').map(Number);
    const wynik = pozycje.filter((p) =>
      (!kategoria || p.kategoria === kategoria) &&
      (!cecha || p.cecha === cecha) &&
      (!zakres || (p.cena >= od && (!doo || p.cena < doo))));
    if (kolejnosc) wynik.sort((a, b) => (kolejnosc === 'rosnaco' ? a.cena - b.cena : b.cena - a.cena));

    siatka.replaceChildren(...wynik.map(karta));
    licznik.textContent = `${wynik.length} ${slowa[odmiana.select(wynik.length)]}`;
    brak.hidden = wynik.length > 0;
    wyczysc.hidden = !(kategoria || cecha || zakres);
    for (const w of wybory.children) w.setAttribute('aria-pressed', w.value === kategoria);
  }

  for (const [klucz, nazwa] of [['', 'Wszystkie'], ...Object.entries(kategorie)]) {
    const w = el('button', { type: 'button', class: 'wybor', value: klucz }, nazwa);
    w.addEventListener('click', () => { kategoria = klucz; odswiez(); });
    wybory.append(w);
  }
  filtry.addEventListener('change', odswiez);
  filtry.addEventListener('submit', (e) => e.preventDefault());
  wyczysc.addEventListener('click', () => {
    filtry.reset();
    kategoria = '';
    odswiez();
    wybory.firstElementChild.focus();
  });

  okno.querySelector('.zamknij').addEventListener('click', () => okno.close());
  okno.addEventListener('click', (e) => {
    if (e.target !== okno) return;
    const r = okno.getBoundingClientRect();
    const wSrodku = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!wSrodku) okno.close();
  });

  odswiez();
})();
