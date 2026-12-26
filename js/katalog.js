// Lista pozycji z filtrami i popupem. Wspólna dla zakładek Sklep i Szkolenia.
(() => {
  const { kontakt, kategorie, ...dzialy } = window.ARTOMET;
  const jezyk = document.documentElement.lang;
  const { slowa, ...napisy } = {
    pl: {
      slowa: { one: 'pozycja', few: 'pozycje', many: 'pozycji', other: 'pozycji' },
      wszystkie: 'Wszystkie', szczegoly: 'Zobacz szczegóły', foto: 'Fot.', kadr: 'kadrowane',
      zapytanie: 'Zapytanie', filtry: 'Filtry i sortowanie',
    },
    uk: {
      slowa: { one: 'позиція', few: 'позиції', many: 'позицій', other: 'позиції' },
      wszystkie: 'Усі', szczegoly: 'Докладніше', foto: 'Фото:', kadr: 'кадровано',
      zapytanie: 'Запит', filtry: 'Фільтри та сортування',
    },
  }[jezyk];
  const odmiana = new Intl.PluralRules(jezyk);
  const obrazy = new URL('../img/', document.currentScript.src);
  const katalog = document.querySelector('[data-dzial]');
  const pozycje = dzialy[katalog.dataset.dzial];

  const filtry = katalog.querySelector('.filtry');
  const wybory = katalog.querySelector('.wybory');
  const siatka = katalog.querySelector('.siatka');
  const licznik = katalog.querySelector('[role="status"]');
  const wyczysc = katalog.querySelector('.wyczysc');
  const brak = katalog.querySelector('.brak');
  const okno = document.querySelector('dialog');
  const przyciskFiltrow = katalog.querySelector('.filtry-przycisk');
  const listy = katalog.querySelector('.listy-wyboru');

  const kwota = new Intl.NumberFormat(jezyk, { style: 'currency', currency: 'PLN', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0, useGrouping: 'always' });
  const cena = (p) => typeof p.cena === 'string' ? p.cena : kwota.format(p.cena) + (p.jednostka ? ` / ${p.jednostka}` : '');

  // Twarda spacja po jednoliterowych słowach, żeby nie zostawały na końcu wiersza.
  const bezSierot = (t) => t.replace(/(^|\s)([aiouwzіувзйая]) /gi, '$1$2\u00a0');

  let kategoria = '';

  function el(znacznik, atrybuty = {}, ...dzieci) {
    const e = document.createElement(znacznik);
    for (const [k, v] of Object.entries(atrybuty)) e.setAttribute(k, v);
    e.append(...dzieci);
    return e;
  }
  const zdjecie = (p, reszta) => el('img', { src: new URL(p.zdjecie, obrazy).href, alt: p.alt, width: 800, height: 600, ...reszta });
  const meta = (p) => el('p', { class: 'meta' },
    el('span', { class: 'kategoria' }, kategorie[p.kategoria]), el('span', {}, p.cecha));

  function karta(p) {
    const szczegoly = el('button', { type: 'button', class: 'przycisk', 'aria-haspopup': 'dialog', 'aria-label': `${napisy.szczegoly}: ${p.tytul}` }, napisy.szczegoly);
    szczegoly.addEventListener('click', () => pokaz(p));
    return el('article', { class: 'pozycja' },
      zdjecie(p, { loading: 'lazy' }), meta(p), el('h2', {}, bezSierot(p.tytul)),
      el('p', { class: 'skrot' }, bezSierot(p.skrot)), el('p', { class: 'cena' }, cena(p)), szczegoly);
  }

  function pokaz(p) {
    const grafika = el('div', {}, zdjecie(p));
    if (p.autor) {
      grafika.append(el('p', { class: 'autor' }, `${napisy.foto} `,
        el('a', { href: p.autor.zrodlo }, p.autor.nazwa), `, ${p.autor.licencja}, ${napisy.kadr}`));
    }
    okno.querySelector('.okno').replaceChildren(grafika, el('div', {},
      meta(p),
      el('h2', { id: 'okno-tytul' }, bezSierot(p.tytul)),
      el('p', { class: 'cena' }, cena(p)),
      el('p', { class: 'opis' }, bezSierot(p.opis)),
      el('ul', { class: 'lista' }, ...p.punkty.map((t) => el('li', {}, t)))));
    okno.querySelector('.przyciski').replaceChildren(
      el('a', { class: 'przycisk', href: `tel:${kontakt.telefon.replaceAll(' ', '')}` }, kontakt.telefon),
      el('a', { class: 'przycisk', href: `mailto:${kontakt.email}?subject=${encodeURIComponent(`${napisy.zapytanie}: ${p.tytul}`)}` }, kontakt.email));
    okno.showModal();
    okno.querySelector('.okno').scrollTop = 0;
    if (!history.state?.okno) history.pushState({ okno: true }, '');
  }

  // Popup ma własny krok w historii, żeby „Wstecz” w telefonie go zamykało, a nie opuszczało strony.
  let cofanie = false;
  okno.addEventListener('close', () => {
    if (okno.open || cofanie || !history.state?.okno) return;
    cofanie = true;
    history.back();
  });
  window.addEventListener('popstate', () => {
    if (!cofanie) { okno.close(); return; }
    cofanie = false;
    // W międzyczasie otwarto kolejną pozycję, więc odtwórz jej krok.
    if (okno.open) history.pushState({ okno: true }, '');
  });

  function odswiez() {
    const { cecha, zakres, kolejnosc } = Object.fromEntries(new FormData(filtry));
    const [od, doo] = zakres.split('-').map(Number);
    const wynik = pozycje.filter((p) =>
      (!kategoria || p.kategoria === kategoria) &&
      (!cecha || p.cecha === cecha) &&
      (!zakres || typeof p.cena === 'string' || (p.cena >= od && (!doo || p.cena < doo))));
    if (kolejnosc) wynik.sort((a, b) => (kolejnosc === 'rosnaco' ? a.cena - b.cena : b.cena - a.cena));

    siatka.replaceChildren(...wynik.map(karta));
    licznik.textContent = `${wynik.length} ${slowa[odmiana.select(wynik.length)]}`;
    brak.hidden = wynik.length > 0;
    wyczysc.hidden = !(kategoria || cecha || zakres);
    const wlaczone = [cecha, zakres, kolejnosc].filter(Boolean).length;
    przyciskFiltrow.textContent = `${napisy.filtry}${wlaczone ? ` (${wlaczone})` : ''}`;
    for (const w of wybory.children) w.setAttribute('aria-pressed', w.value === kategoria);
  }

  for (const [klucz, nazwa] of [['', napisy.wszystkie], ...Object.entries(kategorie)]) {
    const w = el('button', { type: 'button', class: 'wybor', value: klucz }, nazwa);
    w.addEventListener('click', () => { kategoria = klucz; odswiez(); });
    wybory.append(w);
  }
  przyciskFiltrow.addEventListener('click', () => {
    przyciskFiltrow.setAttribute('aria-expanded', listy.classList.toggle('otwarte'));
  });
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
