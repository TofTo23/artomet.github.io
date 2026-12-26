// Okno przy pierwszym wejściu: strona jest przeznaczona dla lekarzy i specjalistów w dziedzinie medycyny.
// Potwierdzenie zapamiętuje przeglądarka, więc na kolejnych podstronach okno już się nie pokazuje.
(() => {
  const KLUCZ = 'artomet-profesjonalista';
  const POZA_STRONA = 'https://www.google.com/';
  if (localStorage.getItem(KLUCZ)) return;

  const napisy = {
    pl: {
      tytul: 'Strona przeznaczona dla lekarzy i&nbsp;specjalistów w&nbsp;dziedzinie medycyny',
      opis: 'Zawiera informacje o&nbsp;wyrobach medycznych i&nbsp;ich serwisie. Jeśli nie jesteś specjalistą, opuść stronę.',
      dalej: 'Przejdź do strony', opusc: 'Opuść stronę',
    },
    uk: {
      tytul: 'Сайт призначений для лікарів і&nbsp;фахівців у&nbsp;галузі медицини',
      opis: 'Містить інформацію про медичні вироби та їх сервіс. Якщо ви не є фахівцем, залиште сайт.',
      dalej: 'Перейти на сайт', opusc: 'Залишити сайт',
    },
  }[document.documentElement.lang];

  const okno = document.createElement('dialog');
  okno.className = 'bramka';
  okno.setAttribute('aria-labelledby', 'bramka-tytul');
  okno.setAttribute('aria-describedby', 'bramka-opis');
  okno.innerHTML = `
    <h2 id="bramka-tytul">${napisy.tytul}</h2>
    <p id="bramka-opis">${napisy.opis}</p>
    <div class="przyciski">
      <button type="button" class="przycisk">${napisy.dalej}</button>
      <button type="button" class="przycisk">${napisy.opusc}</button>
    </div>`;
  const [potwierdz, opusc] = okno.querySelectorAll('button');

  let potwierdzono = false;
  potwierdz.addEventListener('click', () => {
    potwierdzono = true;
    localStorage.setItem(KLUCZ, 'tak');
    okno.close();
  });
  opusc.addEventListener('click', () => location.assign(POZA_STRONA));

  // Escape i „Wstecz” w telefonie nie zastępują odpowiedzi.
  okno.addEventListener('cancel', (e) => e.preventDefault());
  okno.addEventListener('close', () => {
    if (potwierdzono) okno.remove();
    else okno.showModal();
  });

  document.body.append(okno);
  okno.showModal();
})();
