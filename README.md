# arcdetailing.pl

Strona ARC Detailing Płońsk – statyczna, bez bibliotek, publikowana na GitHub Pages.
Rezerwacje obsługuje [DetailDesk](https://detaildesk.pl/) (studio `arc-detailing`).

- `src/content.mjs` – wszystkie teksty, ceny „od”, realizacje, FAQ, **opinie z Google** (`OPINIE`, pusta lista = sekcja ukryta)
- `src/pricing.mjs` – wycena w konfiguratorze (te same zasady co w DetailDesk) i link do rezerwacji z pakietem
- `src/style.css`, `src/app.js`, `src/configurator.js` – wygląd i interakcje (wstawiane do stron przy budowie)
- `public/` – zdjęcia (WebP), logo, ikony; `scripts/images.mjs` – przygotowanie zdjęć przed/po
- `npm run build` → `dist/`, `npm test` – testy (ceny, konfigurator, SEO, mapa witryny)
