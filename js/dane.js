// Produkty i szkolenia. Żeby dodać pozycję, skopiuj cały blok { ... } i zmień treść.
//
// kategoria   klucz z listy "kategorie" poniżej (nową kategorię dopisz tam)
// cecha       w sklepie stan, w szkoleniach forma; musi być taka sama jak opcja filtra na stronie
// cena        sama liczba, w złotych, albo tekst w cudzysłowie, np. 'test' (wtedy filtr ceny pozycji nie ukrywa)
// zdjecie     plik z folderu img, najlepiej 800 x 600 px
// autor       podpis zdjęcia; pomiń przy własnych zdjęciach
//
// Wersja ukraińska tych samych pozycji jest w pliku dane-uk.js.
//
// UWAGA: poniższe pozycje, opisy i ceny są przykładowe.
window.ARTOMET = {
  kontakt: { telefon: '+48 605 885 921', email: 'artomet.slupsk@op.pl' },

  kategorie: {
    stomatologia: 'Stomatologia',
    fizjoterapia: 'Fizjoterapia',
    ratownictwo: 'AED i ratownictwo',
  },

  sklep: [
    {
      tytul: 'TEST Unit stomatologiczny z fotelem',
      kategoria: 'stomatologia',
      cecha: 'Używany, po przeglądzie',
      cena: 'test',
      zdjecie: 'unit.jpg',
      alt: 'Fotel stomatologiczny z lampą i konsoletą w jasnym gabinecie',
      skrot: 'Fotel pacjenta, lampa zabiegowa i konsoleta lekarza w komplecie.',
      opis: 'Kompletne stanowisko do gabinetu stomatologicznego. Przed sprzedażą unit przechodzi przegląd techniczny i pomiary bezpieczeństwa elektrycznego, a wynik wpisujemy do paszportu technicznego. Przed zakupem sprawdzimy z Tobą, czy przyłącza w gabinecie pasują do urządzenia.',
      punkty: ['Regulowany fotel pacjenta.', 'Konsoleta z rękawami na końcówki.', 'Paszport techniczny z wpisem z przeglądu.', 'Dostawa i uruchomienie do uzgodnienia.'],
      autor: { nazwa: 'Daniel Frank', licencja: 'CC0', zrodlo: 'https://commons.wikimedia.org/wiki/File:Dentist_(Unsplash).jpg' },
    },
    {
      tytul: 'TEST Zestaw do elektroterapii pleców',
      kategoria: 'fizjoterapia',
      cecha: 'Nowy',
      cena: 'test',
      zdjecie: 'elektro.jpg',
      alt: 'Mata z elektrodami do elektroterapii, poduszka i sterownik',
      skrot: 'Mata z elektrodami, sterownik i poduszka pod głowę.',
      opis: 'Zestaw do zabiegów elektrostymulacji mięśni grzbietu w gabinecie fizjoterapii. Pacjent leży na macie, a terapeuta ustawia program i natężenie na sterowniku. Przy odbiorze pokazujemy obsługę i omawiamy terminy przeglądów.',
      punkty: ['Mata z wieloma polami elektrod.', 'Sterownik z ekranem.', 'Pilot dla pacjenta.', 'Instruktaż przy odbiorze.'],
      autor: { nazwa: 'Wisser68', licencja: 'CC BY-SA 3.0', zrodlo: 'https://commons.wikimedia.org/wiki/File:StimaWELL_Electrotherapy_device.jpg' },
    },
    {
      tytul: 'TEST Defibrylator AED z szafką ścienną',
      kategoria: 'ratownictwo',
      cecha: 'Nowy',
      cena: 'test',
      zdjecie: 'aed.jpg',
      alt: 'Defibrylator AED w pomarańczowej szafce zawieszonej na ścianie',
      skrot: 'Automatyczny defibrylator w widocznej szafce z okienkiem.',
      opis: 'Zestaw dla przychodni, firmy lub instytucji. Defibrylator prowadzi ratującego krok po kroku, a szafka chroni urządzenie i ułatwia jego szybkie odnalezienie. Doradzimy miejsce montażu i przypomnimy o wymianie elektrod oraz baterii.',
      punkty: ['Defibrylator z elektrodami i baterią.', 'Szafka do montażu na ścianie.', 'Pomoc w wyborze miejsca montażu.', 'Możliwość stałej obsługi serwisowej.'],
      autor: { nazwa: 'Tanja-Denise Schantz', licencja: 'CC0', zrodlo: 'https://commons.wikimedia.org/wiki/File:Defibrillator-809447_1920.jpg' },
    },
  ],

  szkolenia: [
    {
      tytul: 'TEST Pierwsza pomoc i obsługa AED',
      kategoria: 'ratownictwo',
      cecha: 'U klienta',
      cena: 'test',
      jednostka: 'osoba',
      zdjecie: 'fantomy.jpg',
      alt: 'Fantomy do nauki resuscytacji w torbie szkoleniowej',
      skrot: 'Resuscytacja na fantomach i ćwiczenia z defibrylatorem.',
      opis: 'Praktyczne szkolenie dla personelu przychodni, firm i instytucji, które mają defibrylator lub planują zakup. Uczestnicy ćwiczą na fantomach osoby dorosłej, dziecka i niemowlęcia oraz uczą się codziennej kontroli AED.',
      punkty: ['Czas: 4 godziny.', 'Grupa: do 12 osób.', 'Fantomy i sprzęt po naszej stronie.', 'Zaświadczenie o udziale.'],
      autor: { nazwa: 'Minja Klarić', licencja: 'CC BY-SA 4.0', zrodlo: 'https://commons.wikimedia.org/wiki/File:Laerdal_Little_Family_QCPR_training_manikins_in_carrying_bag,_Bosnia_and_Herzegovina_(2026)-bs.jpg' },
    },
    {
      tytul: 'TEST Sterylizacja narzędzi w gabinecie',
      kategoria: 'stomatologia',
      cecha: 'U klienta',
      cena: 'test',
      jednostka: 'osoba',
      zdjecie: 'narzedzia.jpg',
      alt: 'Narzędzia stomatologiczne ułożone w metalowej kasecie',
      skrot: 'Obsługa autoklawu i przygotowanie narzędzi krok po kroku.',
      opis: 'Szkolenie dla asysty i higienistek pracujących z autoklawem. Przechodzimy przez mycie, pakietowanie, dobór programu i kontrolę procesu, a potem przez codzienną konserwację urządzenia. Pracujemy na sprzęcie, który masz w gabinecie.',
      punkty: ['Czas: 5 godzin.', 'Grupa: do 8 osób.', 'Ćwiczenia na Twoim autoklawie.', 'Lista kontrolna do gabinetu.'],
      autor: { nazwa: 'Neva79', licencja: 'CC0', zrodlo: 'https://commons.wikimedia.org/wiki/File:Dentist_tool_-_dental_equipment_01.jpg' },
    },
    {
      tytul: 'TEST Bezpieczna praca z aparatem do elektroterapii',
      kategoria: 'fizjoterapia',
      cecha: 'Online',
      cena: 'test',
      jednostka: 'osoba',
      zdjecie: 'kolano.jpg',
      alt: 'Elektrody do elektroterapii założone na kolano pacjenta',
      skrot: 'Kontrola aparatu, przewodów i elektrod przed zabiegiem.',
      opis: 'Szkolenie na żywo przez internet dla fizjoterapeutów i techników. Pokazujemy, jak sprawdzić aparat przed zabiegiem, rozpoznać zużyte elektrody i uszkodzone przewody oraz kiedy zgłosić urządzenie do serwisu.',
      punkty: ['Czas: 3 godziny.', 'Spotkanie na żywo z pytaniami.', 'Materiały po szkoleniu.', 'Zaświadczenie o udziale.'],
      autor: { nazwa: 'Shixart1985', licencja: 'CC BY 2.0', zrodlo: 'https://commons.wikimedia.org/wiki/File:Electrotherapy_of_the_patient_s_injured_knee.jpg' },
    },
  ],
};
