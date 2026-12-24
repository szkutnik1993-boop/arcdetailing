// Treść strony ARC Detailing (arcdetailing.pl). Teksty przeniesione z poprzedniej wersji strony, ceny „od” zaktualizowane.

export const SITE = 'https://arcdetailing.pl';

export const BIZ = {
  name: 'ARC Detailing',
  city: 'Płońsk',
  area: 'Płońsk / Arcelin',
  phone: '691 192 432',
  phoneIntl: '+48691192432',
  email: 'arccardetailing@gmail.com',
  instagram: 'https://www.instagram.com/arcdetailing.plonsk',
  instagramHandle: '@arcdetailing.plonsk',
  whatsapp: 'https://wa.me/48691192432?text=' + encodeURIComponent('Cześć ARC Detailing, chcę porozmawiać o moim aucie.'),
  geo: { lat: 52.6547, lon: 20.3153 }, // Arcelin (środek miejscowości)
  radiusKm: 50,
  locality: 'Arcelin',
  postalCode: '09-100',
  region: 'mazowieckie',
  // link do opinii w Google (wizytówka Google / Profil Firmy) – pusty = przycisk „Zobacz opinie w Google” ukryty
  googleReviewsUrl: '',
};

// Rezerwacje: strona studia ARC w DetailDesk (slug w bazie: arc-detailing)
export const BOOKING_URL = 'https://detaildesk.pl/arc-detailing';
export const bookingLink = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return BOOKING_URL + (q.toString() ? `?${q}` : '');
};

// Cennik – identyfikatory i ceny bazowe jak w DetailDesk (studio ARC), mnożniki wielkości auta i zaokrąglenie do 10 zł
export const SIZES = [
  { id: 'small', name: 'Małe auto', ex: 'np. Yaris, Polo, Fabia', mult: 1 },
  { id: 'sedan', name: 'Sedan / kombi', ex: 'np. Octavia, Passat, Superb', mult: 1.15 },
  { id: 'suv', name: 'SUV / duże auto', ex: 'np. Kodiaq, XC90, van', mult: 1.3 },
];
export const SERVICES = [
  { id: 'pakiet-basic', cat: 'Pakiety', name: 'Pakiet Basic', price: 450, sizePrices: { small: 450, sedan: 550, suv: 650 }, desc: 'Mycie zewnętrzne, czyszczenie felg, zabezpieczenie sealantem lub woskiem.', group: 'pakiet' },
  { id: 'pakiet-standard', cat: 'Pakiety', name: 'Pakiet Standard', price: 1300, sizePrices: { small: 1300, sedan: 1500, suv: 1800 }, desc: 'Mycie zewnętrzne i wnętrza, korekta One Step, zabezpieczenie sealantem lub woskiem.', group: 'pakiet' },
  { id: 'pakiet-premium', cat: 'Pakiety', name: 'Pakiet Premium – Powłoka Start (CarPro CQuartz)', price: 2100, sizePrices: { small: 2100, sedan: 2400, suv: 2900 }, desc: 'Mycie zewnętrzne i wnętrza, One Step, Powłoka Start (do 2 lat), niewidzialna wycieraczka, felgi z grafenem. Powłokę możesz zmienić poniżej.', group: 'pakiet' },
  { id: 'upgrade-gyeon', cat: 'Pakiety', name: 'Premium z Powłoką Pro (Gyeon Q² Syncro EVO)', joined: 'Pakiet Premium – Powłoka Pro (Gyeon Q² Syncro EVO)', price: 300, sizePrices: { small: 300, sedan: 300, suv: 300 }, desc: 'Zamiast Powłoki Start – maksymalny połysk, auto dłużej czyste. Deklarowana trwałość do 50 miesięcy / 50 000 km.', group: 'upgrade', requires: 'pakiet-premium' },
  { id: 'upgrade-gtechniq', cat: 'Pakiety', name: 'Premium z Powłoką ARC Signature (Gtechniq Crystal Serum Light + EXO v5)', joined: 'Pakiet Premium – Powłoka ARC Signature (Gtechniq Crystal Serum Light + EXO v5)', price: 600, sizePrices: { small: 600, sedan: 600, suv: 600 }, desc: 'Zamiast Powłoki Start – najdłuższa ochrona, najwyższa odporność na rysy. Deklarowana trwałość do 5 lat.', group: 'upgrade', requires: 'pakiet-premium' },
  { id: 'mycie', cat: 'Mycie', name: 'Mycie zewnętrzne', price: 150, desc: 'Ręcznie, metodą dwóch wiader, z felgami i osuszaniem.', group: 'mycie' },
  { id: 'mycie-wosk', cat: 'Mycie', name: 'Mycie + wosk', price: 250, desc: 'Mycie i zabezpieczenie lakieru woskiem.', group: 'mycie' },
  { id: 'mycie-sealant', cat: 'Mycie', name: 'Mycie + sealant', price: 350, desc: 'Mycie i trwalsze zabezpieczenie sealantem.', group: 'mycie' },
  { id: 'wnetrze', cat: 'Wnętrze', name: 'Odświeżenie wnętrza', price: 300, desc: 'Odkurzanie oraz czyszczenie plastików, szyb i dywaników.' },
  { id: 'tapicerka', cat: 'Wnętrze', name: 'Pranie tapicerki', price: 600, desc: 'Kompleksowe czyszczenie wnętrza z praniem tapicerki.' },
  { id: 'one-step', cat: 'Lakier', name: 'Korekta One Step', price: 1200, desc: 'Odświeżenie połysku i redukcja dużej części drobnych rys.', group: 'korekta' },
  { id: 'two-step', cat: 'Lakier', name: 'Korekta Two Step', price: 1800, desc: 'Mocniejsza, dwuetapowa korekta dla bardziej wymagającego lakieru.', group: 'korekta' },
  { id: 'ceramika', cat: 'Ochrona', name: 'Powłoka Start (CarPro CQuartz)', price: 800, desc: 'Deklarowana trwałość do 2 lat. Wymaga przygotowanego lakieru.', group: 'powloka' },
  { id: 'ceramika-premium', cat: 'Ochrona', name: 'Powłoka Pro (Gyeon Q² Syncro EVO)', price: 1500, desc: 'Dwuwarstwowa, deklarowana trwałość do 50 miesięcy / 50 000 km.', group: 'powloka' },
  { id: 'ceramika-signature', cat: 'Ochrona', name: 'Powłoka ARC Signature (Gtechniq Crystal Serum Light + EXO v5)', price: 2500, desc: 'Z hydrofobową warstwą EXO, deklarowana trwałość do 5 lat.', group: 'powloka' },
];
// Dodatki spoza cennika DetailDesk – trafiają do rezerwacji jako uwagi
export const ADDONS = [
  { id: 'lights', name: 'Renowacja reflektorów', price: 299, desc: 'Przywrócenie przejrzystości kloszy. Cena za komplet.', group: 'lights' },
  { id: 'lights-ppf', name: 'Renowacja reflektorów + folia PPF', price: 449, desc: 'Przejrzyste reflektory zabezpieczone folią przed kamieniami.', group: 'lights' },
  { id: 'glass-front', name: 'Niewidzialna wycieraczka · przód', price: 129, desc: 'Zabezpieczenie przedniej szyby.', group: 'glass' },
  { id: 'glass-all', name: 'Niewidzialna wycieraczka · wszystkie szyby', price: 249, desc: 'Zabezpieczenie wszystkich szyb.', group: 'glass' },
];
export const FINAL_NOTE = 'Ostateczna cena po oględzinach';
// jedyne zdanie o potwierdzeniu ceny – pod konfiguratorem
export const PRICE_PROMISE = 'Cenę potwierdzam po oględzinach, przed rozpoczęciem pracy – bez dopłat w trakcie i niespodzianek przy odbiorze.';
// format ceny w tekstach: 1 200 zł (twarde spacje)
export const zlt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0zł';

// Ceny „od” pokazywane na stronie (małe auto)
export const FROM = { wnetrze: 300, tapicerka: 600, oneStep: 1200, twoStep: 1800, ceramika: 800 };

// Powłoki ceramiczne – trzy poziomy (te same ceny co w konfiguratorze)
export const COATINGS = [
  { id: 'ceramika', tier: 'Powłoka Start', product: 'CarPro CQuartz', durability: 'do 2 lat', desc: 'Sprawdzona powłoka ceramiczna: połysk, łatwiejsze mycie i odpychanie wody.', from: 800 },
  { id: 'ceramika-premium', tier: 'Powłoka Pro', product: 'Gyeon Q² Syncro EVO', durability: 'do 50 miesięcy / 50 000 km', desc: 'Dwuwarstwowa powłoka: twarda baza i hydrofobowa warstwa wierzchnia.', from: 1500, featured: true },
  { id: 'ceramika-signature', tier: 'Powłoka ARC Signature', product: 'Gtechniq Crystal Serum Light + EXO v5', durability: 'do 5 lat', desc: 'Powłoka ceramiczna z hydrofobową warstwą EXO – nasz najwyższy poziom ochrony.', from: 2500 },
];
export const COATING_NOTE = 'Trwałość deklarowana przez producenta, przy regularnej pielęgnacji i corocznym przeglądzie powłoki w ARC.';

// Gotowe pakiety (cena „od” = suma cen usług dla małego auta)
// Ceny „od” na kartach = sedan / kombi; dokładne ceny dla każdego rozmiaru są w SERVICES (sizePrices)
export const PACKAGES = [
  { id: 'pakiet-basic', name: 'Basic', price: 550, tagline: 'Czyste, zabezpieczone auto z zewnątrz.', items: ['Mycie zewnętrzne', 'Czyszczenie felg', 'Zabezpieczenie sealantem lub woskiem'] },
  { id: 'pakiet-standard', name: 'Standard', price: 1500, tagline: 'Odświeżony lakier i czyste wnętrze.', items: ['Mycie zewnętrzne i wnętrza', 'Korekta lakieru One Step', 'Zabezpieczenie sealantem lub woskiem'] },
  {
    id: 'pakiet-premium', name: 'Premium', price: 2400, featured: true, tagline: 'Korekta i ochrona ceramiczna na lata.',
    items: ['Mycie zewnętrzne i wnętrza', 'Korekta lakieru One Step', 'Powłoka ceramiczna – do wyboru', 'Niewidzialna wycieraczka na szyby', 'Zabezpieczenie felg grafenem (do 6 miesięcy)'],
    coatings: [
      { book: 'pakiet-premium', name: 'Powłoka Start (CarPro CQuartz)', note: 'do 2 lat', price: 2400 },
      { book: 'pakiet-premium,upgrade-gyeon', name: 'Powłoka Pro (Gyeon Q² Syncro EVO)', note: 'do 50 mies. / 50 000 km · maksymalny połysk, auto dłużej czyste', price: 2700 },
      { book: 'pakiet-premium,upgrade-gtechniq', name: 'Powłoka ARC Signature (Gtechniq Crystal Serum Light + EXO v5)', note: 'do 5 lat · najdłuższa ochrona, najwyższa odporność na rysy', price: 3000 },
    ],
  },
];

// Chemia, na której pracujemy (nazwy marek – bez logotypów producentów)
export const CHEMIA = ['ADBL', 'Koch-Chemie', 'CarPro', 'Gyeon', 'Gtechniq', 'Labocosmetica'];

export const REALIZACJE = [
  { id: 'korekta-czarnego-lakieru', file: 'korekta-czarnego-lakieru', title: 'Czarny lakier', service: 'Korekta lakieru', text: 'Rysy, swirle i utrata głębi lakieru. Zobacz efekt korekty wykonanej przez ARC w świetle inspekcyjnym.', alt: ['Czarny lakier z widocznymi rysami przed korektą ARC', 'Czarny lakier po korekcie wykonanej przez ARC'] },
  { id: 'granatowy-lakier', file: 'granatowy-lakier', title: 'Granatowy lakier', service: 'Korekta lakieru', text: 'Widoczne zmatowienia i ślady użytkowania. Korekta przywróciła klarowność, głębię koloru i równy połysk.', alt: ['Granatowy lakier ze zmatowieniami przed korektą ARC', 'Granatowy lakier z głębokim połyskiem po korekcie ARC'] },
  { id: 'miejscowa-korekta-rysy', file: 'miejscowa-rysa', title: 'Miejscowa korekta rysy', service: 'Korekta lakieru', text: 'Wyraźne zarysowanie tylnej klapy zostało bezpiecznie zredukowane, bez obiecywania efektu niemożliwego do osiągnięcia.', alt: ['Widoczna rysa na tylnej klapie przed miejscową korektą', 'Tylna klapa po miejscowej korekcie rysy ARC'] },
  { id: 'renowacja-reflektora-czerwonego-auta', file: 'reflektor-czerwonego-auta', title: 'Czerwone auto', service: 'Renowacja reflektorów', text: 'Zmatowiały klosz odzyskał przejrzystość i estetyczny wygląd. Efekt zabezpieczony po zakończeniu renowacji.', alt: ['Zmatowiały reflektor czerwonego auta przed renowacją', 'Reflektor czerwonego auta po renowacji ARC'] },
  { id: 'otarcie-czerwonego-lakieru', file: 'otarcie-czerwonego-lakieru', title: 'Czerwony lakier', service: 'Usuwanie otarć', text: 'Ślady obcego lakieru i powierzchniowe otarcia zostały usunięte, a panel odzyskał jednolity połysk.', alt: ['Otarcia i ślady obcego lakieru na czerwonym lakierze', 'Czerwony lakier po usunięciu otarć przez ARC'] },
  { id: 'renowacja-reflektora-volvo', file: 'reflektor-volvo', title: 'Reflektor Volvo', service: 'Renowacja reflektorów', text: 'Zużyty i zmatowiały klosz został odnowiony, aby poprawić przejrzystość oraz wygląd przedniej części auta.', alt: ['Zmatowiały reflektor Volvo przed renowacją', 'Reflektor Volvo po renowacji wykonanej przez ARC'] },
  { id: 'czerwony-lakier-w-swietle-inspekcyjnym', file: 'czerwony-lakier-lampa', title: 'Czerwony lakier w świetle lampy', service: 'Korekta lakieru', text: 'Światło inspekcyjne ujawniło drobne rysy i zmatowienia. Po korekcie powierzchnia jest wyraźnie czystsza i bardziej klarowna.', alt: ['Czerwony lakier z drobnymi rysami w świetle inspekcyjnym', 'Czerwony lakier po korekcie w świetle inspekcyjnym'] },
];

// Opinie z Google – wklej tutaj prawdziwe opinie (za zgodą autorów). Pusta lista = sekcja ukryta.
// { autor: 'Jan K.', ocena: 5, tekst: '...', data: '2026-11' }
export const OPINIE = [];

// Odbiór i dostawa auta (ta sama usługa włączona w ustawieniach ARC w DetailDesk)
export const PICKUP = {
  options: [
    ['Odbierzemy auto', 'Przyjedziemy po auto pod dom lub pracę, a po usłudze odwieziemy je z powrotem.'],
    ['Podwieziemy Cię', 'Zostawiasz auto w Arcelinie, a my podwozimy Cię do domu – i odbieramy, gdy auto jest gotowe.'],
  ],
  zones: [
    ['Płońsk', 'gratis przy usługach od 800 zł'],
    ['do 30 km', '50 zł'],
    ['dalej', 'do ustalenia'],
  ],
};

export const HOME_FAQ = [
  ['Czy można przesłać zdjęcia samochodu do wstępnej wyceny?', 'Tak. Wyślij je na WhatsApp albo dołącz informację w rezerwacji. Zdjęcia pomogą dobrać wstępny zakres, ale ostateczną cenę potwierdzimy po ocenie auta.'],
  ['Czy cena z konfiguratora jest ostateczna?', 'To cena dla typowego stanu auta tej wielkości i wybranego zakresu. Jeśli lakier albo wnętrze będą wymagały więcej pracy, powiem o tym przy oględzinach – zanim zaczniemy, nie po.'],
  ['Jak przygotować auto przed oddaniem?', 'Usuń dokumenty i wartościowe przedmioty. Jeśli usługa obejmuje wnętrze, zabierz również rzeczy z bagażnika i schowków, które nie mają być czyszczone.'],
  ['Czy możecie odebrać auto?', 'Tak. Odbierzemy auto spod domu lub pracy i odwieziemy je po usłudze albo podwieziemy Cię do domu po zostawieniu auta. W Płońsku gratis przy usługach od 800\u00a0zł, do 30 km – 50\u00a0zł, dalej cena do ustalenia. Zaznacz „Potrzebuję odbioru auta” lub „Potrzebuję podwiezienia” w rezerwacji i podaj adres.'],
  ['Czy ARC obsługuje klientów spoza Płońska?', 'Tak. ARC działa w Arcelinie koło Płońska i obsługuje klientów z Płońska oraz okolic do około 50 km. Pracujemy po wcześniejszym umówieniu.'],
];

export const SERVICE_PAGES = [
  {
    slug: 'korekta-lakieru-plonsk',
    nav: 'Korekta lakieru',
    title: 'Korekta lakieru Płońsk | Polerowanie auta – ARC',
    description: 'Korekta i polerowanie lakieru w ARC Detailing Płońsk / Arcelin. One Step od 1 200 zł, Two Step od 1 800 zł. Redukcja rys i orientacyjna wycena online.',
    kicker: 'Korekta lakieru · Płońsk / Arcelin',
    h1: 'Korekta lakieru w Płońsku',
    lead: 'Przywracamy połysk i głębię koloru, redukując drobne rysy, swirle oraz zmatowienia. Zakres dobieramy do stanu lakieru i efektu, którego oczekujesz.',
    book: ['one-step'],
    cta: 'Wyceń korektę lakieru',
    real: 'korekta-czarnego-lakieru',
    realNote: 'Rysy i swirle widoczne pod lampą inspekcyjną oraz efekt po korekcie lakieru.',
    whenH: 'Kiedy korekta lakieru ma sens?',
    when: ['Lakier stracił połysk i wygląda na zmęczony', 'W słońcu widać koliste rysy po myciu', 'Na karoserii są miejscowe otarcia lub zarysowania', 'Chcesz przygotować lakier pod trwałe zabezpieczenie'],
    getH: 'Czego możesz oczekiwać?',
    get: ['Wyraźnie czystszego i głębszego odbicia', 'Redukcji defektów w bezpiecznym zakresie', 'Doboru One Step albo Two Step po ocenie lakieru', 'Uczciwej informacji, których rys nie należy dalej ciąć'],
    steps: [['Oględziny i pomiar', 'Oceniamy stan lakieru, jego historię i bezpieczny zakres pracy.'], ['Mycie i dekontaminacja', 'Usuwamy osady, smołę i zanieczyszczenia przed polerowaniem.'], ['Próba i korekta', 'Dobieramy pastę, pad oraz liczbę etapów do konkretnego lakieru.'], ['Kontrola i zabezpieczenie', 'Sprawdzamy efekt w świetle inspekcyjnym i zabezpieczamy powierzchnię.']],
    prices: [{ name: 'One Step', text: 'Odświeżenie połysku i redukcja dużej części drobnych rys.', from: FROM.oneStep, book: 'one-step' }, { name: 'Two Step', text: 'Mocniejsza, dwuetapowa korekta dla bardziej wymagającego lakieru.', from: FROM.twoStep, book: 'two-step' }],
    faq: [
      ['Ile kosztuje korekta lakieru?', `One Step kosztuje od ${zlt(FROM.oneStep)}, a Two Step od ${zlt(FROM.twoStep)}. Cena zależy od wielkości auta, twardości lakieru i liczby defektów. Ostateczną cenę podajemy po oględzinach.`],
      ['Ile trwa korekta lakieru?', 'Najczęściej od jednego do kilku dni. Dokładny czas potwierdzamy po ustaleniu zakresu i zabezpieczenia.'],
      ['Czym różni się One Step od Two Step?', 'One Step odświeża lakier w jednym etapie. Two Step łączy mocniejsze cięcie z osobnym etapem wykończeniowym i pozwala poprawić bardziej zniszczony lakier.'],
      ['Czy każdą rysę można usunąć?', 'Nie. Głębokie rysy mogą wymagać zaprawki lub naprawy lakierniczej. Nie usuwamy defektu kosztem niebezpiecznego ścieńczenia lakieru.'],
      ['Czy mogę wysłać zdjęcia do wyceny?', 'Tak, najprościej na WhatsApp. Ostateczny zakres potwierdzimy po oględzinach auta.'],
    ],
  },
  {
    slug: 'zabezpieczenie-lakieru-plonsk',
    nav: 'Zabezpieczenie lakieru',
    title: 'Zabezpieczenie lakieru Płońsk | Ceramika – ARC',
    description: 'Zabezpieczenie lakieru i powłoka ceramiczna od 800 zł w ARC Detailing Płońsk / Arcelin. Przygotowanie powierzchni i wycena dopasowana do auta.',
    kicker: 'Zabezpieczenie lakieru · Płońsk / Arcelin',
    h1: 'Zabezpieczenie lakieru w Płońsku',
    lead: 'Dobieramy zabezpieczenie do stanu auta i sposobu użytkowania. Powłoka ceramiczna ułatwia bieżące mycie, podkreśla połysk i ogranicza przywieranie zabrudzeń.',
    book: ['ceramika'],
    cta: 'Wyceń zabezpieczenie',
    real: 'granatowy-lakier',
    realNote: 'Przygotowanie powierzchni jest kluczowe – powłoka nie ukrywa rys i zmatowień.',
    whenH: 'Dla kogo jest ta usługa?',
    when: ['Chcesz łatwiej utrzymać auto w czystości', 'Zależy Ci na mocniejszej hydrofobowości', 'Lakier jest po korekcie i wymaga ochrony', 'Nowe auto ma zostać przygotowane i zabezpieczone'],
    getH: 'Co obejmuje dobry zakres?',
    get: ['Ocenę lakieru przed aplikacją', 'Mycie i pełne przygotowanie powierzchni', 'Korektę, jeśli stan lakieru tego wymaga', 'Aplikację oraz kontrolę powłoki zgodnie z jej wymaganiami'],
    steps: [['Ocena auta', 'Sprawdzamy stan lakieru i ustalamy, czy potrzebna jest korekta.'], ['Oczyszczanie', 'Mycie, dekontaminacja i odtłuszczenie przygotowują powierzchnię.'], ['Przygotowanie lakieru', 'Nowy lub wcześniej korygowany lakier może wymagać mniejszego zakresu. Pozostałe auta zwykle wymagają polerowania.'], ['Aplikacja i utwardzanie', 'Nakładamy dobrane zabezpieczenie i zapewniamy mu właściwe warunki po aplikacji.']],
    tiers: true, // karty powłok Start / Premium / ARC Signature
    prices: [{ name: 'Powłoka Start', text: 'CarPro CQuartz', from: 800, book: 'ceramika' }, { name: 'Powłoka Pro', text: 'Gyeon Q² Syncro EVO', from: 1500, book: 'ceramika-premium' }, { name: 'Powłoka ARC Signature', text: 'Gtechniq Crystal Serum Light + EXO v5', from: 2500, book: 'ceramika-signature' }],
    faq: [
      ['Ile kosztuje powłoka ceramiczna?', 'Powłoka Start (CarPro CQuartz) od 800\u00a0zł, Powłoka Pro (Gyeon Q² Syncro EVO) od 1\u00a0500\u00a0zł, Powłoka ARC Signature (Gtechniq Crystal Serum Light + EXO v5) od 2\u00a0500\u00a0zł. Do tego dochodzi przygotowanie lakieru, którego zakres ustalamy po oględzinach.'],
      ['Jak długo utrzymuje się zabezpieczenie lakieru?', 'Zależy od produktu, przygotowania powierzchni, przebiegu i sposobu mycia. Producenci deklarują: Powłoka Start do 2 lat, Powłoka Pro do 50 miesięcy / 50 000 km, Powłoka ARC Signature do 5 lat – przy regularnej pielęgnacji i corocznym przeglądzie powłoki w ARC.'],
      ['Czy przed ceramiką trzeba polerować samochód?', 'Najczęściej tak, ponieważ powłoka utrwala aktualny wygląd lakieru. W nowym lub niedawno korygowanym aucie wystarczający zakres potwierdzamy po oględzinach.'],
      ['Czy ceramika chroni przed rysami?', 'Ogranicza drobne ślady i ułatwia pielęgnację, ale nie zabezpiecza przed każdym zarysowaniem, uderzeniem kamienia ani niewłaściwym myciem.'],
      ['Kiedy można odebrać auto?', 'Termin odbioru zależy od przygotowania i czasu potrzebnego na wstępne utwardzenie powłoki. Podajemy go przed rozpoczęciem prac.'],
    ],
  },
  {
    slug: 'detailing-wnetrza-plonsk',
    nav: 'Detailing wnętrza',
    title: 'Detailing wnętrza Płońsk | Pranie tapicerki – ARC',
    description: 'Detailing wnętrza od 300 zł i pranie tapicerki od 600 zł w ARC Detailing Płońsk / Arcelin. Odkurzanie, plastiki, szyby i wycena online.',
    kicker: 'Detailing wnętrza · Płońsk / Arcelin',
    h1: 'Detailing wnętrza w Płońsku',
    lead: 'Od codziennego odświeżenia po kompleksowe czyszczenie i pranie tapicerki. Zakres dobieramy do materiałów, zabrudzeń i oczekiwanego efektu.',
    book: ['wnetrze'],
    cta: 'Wyceń wnętrze',
    real: null,
    whenH: 'Kiedy warto oddać wnętrze do ARC?',
    when: ['Tapicerka ma plamy lub wyczuwalny zapach', 'W szczelinach i na dywanikach zebrał się brud', 'Plastiki i szyby wymagają dokładnego czyszczenia', 'Chcesz kompleksowo przygotować auto do dalszego użytkowania lub sprzedaży'],
    getH: 'Co dobieramy do auta?',
    get: ['Dokładne odkurzanie kabiny', 'Czyszczenie plastików, szyb i dywaników', 'Pranie tapicerki, gdy jest potrzebne', 'Bezpieczną chemię dopasowaną do czyszczonych materiałów'],
    steps: [['Ocena wnętrza', 'Sprawdzamy materiały, zabrudzenia i miejsca wymagające większej uwagi.'], ['Odkurzanie', 'Usuwamy luźny brud z foteli, podłogi, bagażnika i szczelin.'], ['Czyszczenie lub pranie', 'Dobieramy zakres do tapicerki, plastików, szyb oraz stopnia zabrudzenia.'], ['Kontrola i dosuszenie', 'Sprawdzamy efekt i przekazujemy informację o dalszym schnięciu, jeśli było wykonywane pranie.']],
    prices: [{ name: 'Odświeżenie wnętrza', text: 'Odkurzanie oraz czyszczenie plastików, szyb i dywaników.', from: FROM.wnetrze, book: 'wnetrze' }, { name: 'Pranie tapicerki', text: 'Kompleksowe czyszczenie wnętrza z praniem tapicerki.', from: FROM.tapicerka, book: 'tapicerka' }],
    faq: [
      ['Ile kosztuje detailing wnętrza?', `Odświeżenie wnętrza kosztuje od ${zlt(FROM.wnetrze)}, a pranie tapicerki od ${zlt(FROM.tapicerka)}. Ostateczną cenę podajemy po oględzinach.`],
      ['Ile trwa detailing wnętrza?', 'Od kilku godzin do pełnego dnia lub dłużej przy kompleksowym praniu. Czas zależy od wielkości auta, materiałów i stopnia zabrudzenia.'],
      ['Czy po praniu auto jest od razu suche?', 'Nie zawsze. Czas schnięcia zależy od pogody, materiału i wentylacji. Przed odbiorem podajemy realny stan i zalecenia.'],
      ['Czy usuniecie każdy zapach i każdą plamę?', 'Większość plam i zapachów usuwam całkowicie. Jeśli coś trwale wniknęło w materiał, powiem o tym przy oględzinach – zanim zaczniemy, nie po.'],
      ['Jak przygotować auto?', 'Zabierz dokumenty, wartościowe przedmioty oraz foteliki, jeśli mają nie być czyszczone. Resztę ustalimy przed realizacją.'],
    ],
  },
];
