// Strona nie ma serwera, więc formularz przygotowuje wiadomość w programie pocztowym.
(() => {
  const ADRES = 'artomet.slupsk@op.pl';
  const formularz = document.querySelector('.formularz');
  const status = formularz.querySelector('[role="status"]');
  const pola = [...formularz.querySelectorAll('input, textarea')];

  function sprawdz(pole) {
    const ok = pole.value.trim() !== '' && pole.validity.valid;
    const blad = document.getElementById(`${pole.id}-blad`);
    blad.hidden = ok;
    if (ok) pole.removeAttribute('aria-invalid');
    else pole.setAttribute('aria-invalid', 'true');
    return ok;
  }

  for (const pole of pola) {
    pole.addEventListener('input', () => { if (pole.hasAttribute('aria-invalid')) sprawdz(pole); });
  }

  formularz.addEventListener('submit', (e) => {
    e.preventDefault();
    status.replaceChildren();
    const bledne = pola.filter((p) => !sprawdz(p));
    if (bledne.length) { bledne[0].focus(); return; }

    const { imie, email, wiadomosc } = Object.fromEntries(new FormData(formularz));
    const tresc = `${wiadomosc}\r\n\r\n${imie}\r\n${email}`;
    const link = document.createElement('a');
    link.href = `mailto:${ADRES}?subject=${encodeURIComponent(`Zapytanie ze strony: ${imie}`)}&body=${encodeURIComponent(tresc)}`;
    link.textContent = 'Otwórz ją ponownie';
    status.append('Wiadomość czeka w Twoim programie pocztowym. Wyślij ją stamtąd. Nic się nie otworzyło? ', link, ` albo napisz na ${ADRES}.`);
    location.href = link.href;
  });
})();
