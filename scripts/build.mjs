// Buduje statyczną stronę arcdetailing.pl do dist/ (GitHub Pages). Uruchom: npm run build
import { mkdirSync, rmSync, writeFileSync, readFileSync, cpSync, existsSync } from 'node:fs';
import { SITE, BIZ, BOOKING_URL, bookingLink, SIZES, SERVICES, ADDONS, FINAL_NOTE, FROM, REALIZACJE, OPINIE, HOME_FAQ, SERVICE_PAGES, PICKUP, COATINGS, COATING_NOTE, PACKAGES, CHEMIA } from '../src/content.mjs';

const OUT = 'dist';
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const CSS = read('style.css').replace(/\n\s*/g, '\n').trim();
const APP_JS = read('app.js');
const PRICING_JS = read('pricing.mjs').replace(/^export /gm, '');
const CFG_JS = read('configurator.js');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const zl = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0zł';
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const today = new Date().toISOString().slice(0, 10);
const MAP = `https://www.openstreetmap.org/export/embed.html?bbox=${BIZ.geo.lon - 0.42},${BIZ.geo.lat - 0.2},${BIZ.geo.lon + 0.42},${BIZ.geo.lat + 0.2}&layer=mapnik&marker=${BIZ.geo.lat},${BIZ.geo.lon}`;
const GMAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Arcelin, 09-100 Płońsk');

const svcById = (id) => SERVICES.find((s) => s.id === id);
const packPrice = (p) => p.price;
const ICON_CAR = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h-1.5a1.5 1.5 0 0 1-1.5-1.5v-3.2a2 2 0 0 1 .6-1.4l1.9-1.9L6.2 6A2 2 0 0 1 8 5h8a2 2 0 0 1 1.8 1l1.7 3 1.9 1.9a2 2 0 0 1 .6 1.4v3.2a1.5 1.5 0 0 1-1.5 1.5H19"/><path d="M4.5 9h15"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5"/></svg>';
const ICON_RIDE = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><path d="M12 8.5v6"/><path d="M8.5 11.5 12 9.5l3.5 2"/><path d="M10 21l2-6.5 2 6.5"/><path d="M18.5 15.5h3m0 0-1.4-1.4m1.4 1.4-1.4 1.4"/></svg>';
const ICON_GIFT = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/><path d="M12 8c-1.5-3-5-3.5-5-1.2C7 8 9.5 8 12 8Zm0 0c1.5-3 5-3.5 5-1.2C17 8 14.5 8 12 8Z"/></svg>';
// wideo/zdjęcie w hero: wrzuć public/media/hero.mp4 (+ hero.webp jako kadr startowy) – bez plików jest logo
const HERO_VIDEO = existsSync('public/media/hero.mp4');
const HERO_IMG = existsSync('public/media/hero.webp');
const heroMedia = () => HERO_VIDEO
  ? `<div class="hero-media has-media"><video autoplay muted loop playsinline preload="metadata"${HERO_IMG ? ' poster="/media/hero.webp"' : ''} aria-label="ARC Detailing przy pracy"><source src="/media/hero.mp4" type="video/mp4"></video></div>`
  : HERO_IMG
    ? '<div class="hero-media has-media"><img src="/media/hero.webp" width="1280" height="800" alt="Auto po detailingu w ARC Detailing" fetchpriority="high"></div>'
    : '<div class="hero-media" data-placeholder="hero.mp4 / hero.webp"><span class="em-big"><img src="/img/arc-emblem-520.webp" width="520" height="520" alt="Logo ARC Detailing Płońsk – Clean &amp; Slick" fetchpriority="high"></span><p>PRECYZJA W KAŻDYM DETALU</p></div>';
const coatingCards = () => `<div class="tiers">${COATINGS.map((c, i) => `<div class="tier rv${c.featured ? ' featured' : ''}" style="--d:${i * 0.08}s">${c.featured ? '<span class="badge">Najczęściej wybierana</span>' : ''}<div class="tier-name">${esc(c.tier)}</div><h3>${esc(c.product)}</h3><p class="muted">${esc(c.desc)}</p><div class="dur">Deklarowana trwałość: <b>${esc(c.durability)}</b></div><div class="amt">od ${zl(c.from)}</div><a class="btn ${c.featured ? 'gold' : 'ghost'} sm" href="${bookingLink({ uslugi: c.id })}">Zarezerwuj</a></div>`).join('')}</div><p class="fine rv">${esc(COATING_NOTE)}</p>`;

const LAMP_HTML = () => `<section class="sec-line" id="lampa"><div class="wrap">
  <div class="rv"><p class="kicker">Lampa inspekcyjna</p><h2>Zobacz to, co widzimy <em>pod lampą.</em></h2><p class="lead">W zwykłym świetle rysy łatwo przeoczyć. Przesuń palcem lub kursorem po lakierze, żeby poświecić lampą – a potem przełącz na stan po korekcie. Zdjęcia z naszej realizacji.</p></div>
  <div class="lamp-wrap rv">
    <div class="lamp" data-lamp style="--x:50%;--y:45%">
      <img class="lamp-dark" data-lamp-img src="/img/realizacje/korekta-czarnego-lakieru-przed-900.webp" width="900" height="1200" alt="Czarny lakier przed korektą w świetle lampy inspekcyjnej" loading="lazy" decoding="async">
      <img class="lamp-lit" data-lamp-img src="/img/realizacje/korekta-czarnego-lakieru-przed-900.webp" width="900" height="1200" alt="" loading="lazy" decoding="async">
      <span class="lamp-tag" data-lamp-tag>PRZED KOREKTĄ</span>
    </div>
    <div class="lamp-side">
      <div class="seg" role="group" aria-label="Stan lakieru">
        <button type="button" data-lamp-state="przed" aria-pressed="true">Przed korektą</button>
        <button type="button" data-lamp-state="po" aria-pressed="false">Po korekcie</button>
      </div>
      <p class="muted">Ten sam fragment czarnego lakieru. Przed korektą lampa wyciąga swirle i rysy po myciu, po korekcie odbicie jest czyste i głębokie.</p>
      <a class="btn gold sm" href="${bookingLink({ uslugi: 'one-step' })}">Zarezerwuj korektę</a>
    </div>
  </div>
</div></section>
`;
const DROPS_HTML = () => `<section class="sec-line" id="hydrofobowosc"><div class="wrap">
  <div class="rv"><p class="kicker">Efekt powłoki</p><h2>Woda się perli <em>i spływa.</em></h2><p class="lead">Powłoka ceramiczna sprawia, że woda zbiera się w krople i spływa, zabierając część brudu. Poniżej porównanie deklarowanej trwałości naszych powłok.</p></div>
  <div class="beads rv" data-beads aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 41 + 7) % 93 + 2}%;--y:${(i * 29 + 11) % 62 + 5}%;--s:${8 + ((i * 7) % 14)}px;--d:${((i * 13) % 10) / 10}s;--f:${18 + ((i * 11) % 60)}px"></i>`).join('')}</div>
  <div class="bars" data-bars>
    ${[['CarPro CQuartz UK 3.0', 'do 2 lat', 24], ['Gyeon Q² Syncro EVO', 'do 50 miesięcy / 50 000 km', 50], ['Gtechniq CSL + EXO v5', 'do 5 lat', 60]].map(([n, t, m], i) => `<div class="dbar rv" style="--d:${i * 0.08}s"><div class="bar-head"><span>${esc(n)}</span><b>${esc(t)}</b></div><div class="bar-track"><i style="--w:${Math.round((m / 60) * 100)}%"></i></div></div>`).join('')}
    <p class="fine">${esc(COATING_NOTE)}</p>
  </div>
</div></section>
`;

const BUSINESS_ID = `${SITE}/#arc`;
const business = {
  '@context': 'https://schema.org',
  '@type': 'AutoWash',
  '@id': BUSINESS_ID,
  name: 'ARC Detailing Płońsk',
  description: 'Detailing samochodowy w Arcelinie koło Płońska: korekta i zabezpieczenie lakieru, powłoki ceramiczne (CarPro, Gyeon, Gtechniq), detailing wnętrza, pranie tapicerki, odbiór i dostawa auta. Pracujemy po wcześniejszym umówieniu.',
  url: `${SITE}/`,
  image: `${SITE}/img/arc-emblem-520.webp`,
  logo: `${SITE}/img/arc-emblem-520.webp`,
  telephone: '+48 691 192 432',
  email: BIZ.email,
  priceRange: 'od 150 zł',
  currenciesAccepted: 'PLN',
  address: { '@type': 'PostalAddress', addressLocality: BIZ.locality, postalCode: BIZ.postalCode, addressRegion: BIZ.region, addressCountry: 'PL' },
  geo: { '@type': 'GeoCoordinates', latitude: BIZ.geo.lat, longitude: BIZ.geo.lon },
  areaServed: [
    { '@type': 'City', name: 'Płońsk' },
    { '@type': 'GeoCircle', geoMidpoint: { '@type': 'GeoCoordinates', latitude: BIZ.geo.lat, longitude: BIZ.geo.lon }, geoRadius: BIZ.radiusKm * 1000 },
  ],
  sameAs: [BIZ.instagram],
  makesOffer: [
    ['Detailing wnętrza', FROM.wnetrze], ['Pranie tapicerki', FROM.tapicerka], ['Korekta lakieru One Step', FROM.oneStep],
    ['Korekta lakieru Two Step', FROM.twoStep], ['Powłoka ceramiczna', FROM.ceramika],
    ...COATINGS.slice(1).map((c) => [`Powłoka ceramiczna ${c.tier} – ${c.product}`, c.from]),
    ...PACKAGES.map((p) => [`Pakiet ${p.name}`, packPrice(p)]),
  ].map(([name, price]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name }, priceSpecification: { '@type': 'PriceSpecification', minPrice: price, priceCurrency: 'PLN' } })),
};
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

// ---------- układ ----------
const header = () => `<header class="top"><div class="wrap">
  <a class="logo" href="/"><span class="em"><img src="/img/arc-emblem-96.webp" width="48" height="48" alt=""></span><span><b>ARC <span>DETAILING</span></b><small>PŁOŃSK</small></span></a>
  <nav class="nav" aria-label="Menu"><a href="/realizacje/">Efekty</a><a href="/#wycena">Wycena online</a><a href="/#aplikacja">Jak to działa</a><a href="/#dojazd">Dojazd</a><a href="/#kontakt">Kontakt</a></nav>
  <a class="tel" href="tel:${BIZ.phoneIntl}"><small>KONTAKT</small><b>${BIZ.phone}</b></a>
  <a class="btn gold sm" href="${BOOKING_URL}">Zarezerwuj</a>
</div></header>`;

const footer = () => `<a class="sticky-cta btn gold" href="${BOOKING_URL}" data-sticky>Zarezerwuj termin</a>
<footer><div class="wrap">
  <nav aria-label="Usługi">${SERVICE_PAGES.map((p) => `<a href="/${p.slug}/">${esc(p.nav)}</a>`).join('')}<a href="/realizacje/">Realizacje</a><a href="/#wycena">Wycena online</a><a href="${BOOKING_URL}">Rezerwacja</a></nav>
  <div><b style="color:var(--text)">ARC Detailing Płońsk</b> · Arcelin koło Płońska · <a href="tel:${BIZ.phoneIntl}">${BIZ.phone}</a> · <a href="mailto:${BIZ.email}">${BIZ.email}</a> · <a href="${BIZ.instagram}" rel="noopener">Instagram</a> · <a href="/prywatnosc/">Prywatność</a></div>
  <div class="dd"><a href="https://detaildesk.pl/" rel="noopener" aria-label="DetailDesk"><img src="/img/detaildesk-logo.svg" width="94" height="16" alt="" loading="lazy"></a> Rezerwacje działają w <a href="https://detaildesk.pl/" rel="noopener">DetailDesk</a> – naszej autorskiej aplikacji dla studiów detailingowych.</div>
</div></footer>`;

function page({ path, title, description, body, jsonld = [], scripts = '', noindex = false, preload = '' }) {
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0c0c0c">
<meta name="color-scheme" content="dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pl_PL">
<meta property="og:site_name" content="ARC Detailing Płońsk">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/img/arc-emblem-520.webp">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${preload}${jsonld.map(ld).join('\n')}
<script>document.documentElement.className+=' js'</script>
<style>${CSS}</style>
</head>
<body>
${header()}
<main>
${body}
</main>
${footer()}
<script>${APP_JS}</script>
${scripts}
</body>
</html>
`;
}

// ---------- elementy ----------
const slider = (r, { first = false } = {}) => {
  const src = (k, w) => `/img/realizacje/${r.file}-${k}-${w}.webp`;
  const img = (k, cls, alt) => `<img${cls ? ` class="${cls}"` : ''} src="${src(k, 900)}" srcset="${src(k, 600)} 600w, ${src(k, 900)} 900w" sizes="(max-width: 900px) calc(100vw - 40px), 360px" width="900" height="1200" loading="lazy" decoding="async" alt="${esc(alt)}">`;
  return `<div class="ba" style="--pos:50%">${img('przed', '', r.alt[0])}${img('po', 'after', r.alt[1])}<div class="ba-line" aria-hidden="true"></div><span class="ba-tag l" aria-hidden="true">PRZED</span><span class="ba-tag r" aria-hidden="true">PO</span><input type="range" min="0" max="100" value="50" aria-label="Przeciągnij, żeby porównać przed i po – ${esc(r.title)}"></div>`;
};
const realCard = (r, i, h = 'h3') => `<figure class="real rv" style="--d:${(i % 3) * 0.08}s">${slider(r)}<figcaption><div class="svc">${esc(r.service)}</div><${h} class="rt">${esc(r.title)}</${h}><p>${esc(r.text)}</p></figcaption></figure>`;
const faqHtml = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="ans">${esc(a)}</div></details>`).join('')}</div>`;
const faqLd = (list) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const reviewsHtml = () => {
  const items = OPINIE.filter((o) => o && o.tekst && o.autor);
  const btn = BIZ.googleReviewsUrl ? `<a class="btn ghost" href="${BIZ.googleReviewsUrl}" rel="noopener">Zobacz opinie w Google ↗</a>` : '';
  if (!items.length) return { section: '', btn };
  return {
    btn,
    section: `<section id="opinie" class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">Opinie z Google</p><h2>Co mówią <em>klienci</em></h2></div>
<div class="reviews">${items.map((o, i) => `<figure class="review rv" style="--d:${(i % 3) * 0.08}s">${o.ocena ? `<div class="stars" aria-label="Ocena ${o.ocena} na 5">${'★'.repeat(o.ocena)}${'☆'.repeat(5 - o.ocena)}</div>` : ''}<blockquote>„${esc(o.tekst)}”</blockquote><figcaption class="muted">${esc(o.autor)}${o.data ? ` · ${esc(o.data)}` : ''}</figcaption></figure>`).join('')}</div>
<div class="more rv">${btn}</div></div></section>`,
  };
};
const contactSection = (extra = '') => `<section id="kontakt" class="sec-line"><div class="wrap contact">
  <div class="rv"><p class="kicker">Kontakt</p><h2>Porozmawiajmy o Twoim aucie.</h2>
  <ul class="cinfo"><li><b>ARC Detailing</b> · Arcelin, 09-100 Płońsk</li><li class="muted">Pracujemy po wcześniejszym umówieniu</li><li><a href="tel:${BIZ.phoneIntl}">${BIZ.phone}</a></li><li><a href="mailto:${BIZ.email}">${BIZ.email}</a></li><li><a href="${BIZ.instagram}" rel="noopener">${BIZ.instagramHandle}</a></li></ul></div>
  <div class="cbtns rv" style="--d:.1s"><a class="btn gold" href="${BOOKING_URL}">Ustalmy termin →</a><a class="btn ghost" href="tel:${BIZ.phoneIntl}">Zadzwoń: ${BIZ.phone}</a><a class="btn ghost" href="${BIZ.whatsapp}" rel="noopener">WhatsApp</a>${extra}</div>
</div></section>`;

// ---------- strona główna ----------
function home() {
  const svcBtn = (s) => `<button type="button" class="opt" data-svc="${s.id}" aria-pressed="false"><span class="chk" aria-hidden="true"></span><span class="t"><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></span><span class="p">od ${zl(s.price)}</span></button>`;
  const cats = [...new Set(SERVICES.map((s) => s.cat))];
  const rev = reviewsHtml();
  const body = `
<section class="hero"><div class="wrap">
  <div>
    <p class="kicker">ARC Detailing · Płońsk / Arcelin i okolice</p>
    <h1>Detailing samochodowy w Płońsku. <em>Korekta, ochrona i wnętrze.</em></h1>
    <p class="lead">Korekta i polerowanie lakieru. Powłoki ceramiczne i inne zabezpieczenia. Detailing wnętrza. Dobierz zakres do swojego auta i poznaj orientacyjną cenę.</p>
    <div class="cta-row"><a class="btn gold" href="${BOOKING_URL}">Zarezerwuj termin →</a><a class="btn ghost" href="#wycena">Wyceniam swoje auto ↓</a></div>
    <p class="note">Sprawdź orientacyjny koszt w około minutę. Bez konta i bez zobowiązań. ${FINAL_NOTE}.</p>
    ${`<p class="alt">albo: <a href="tel:${BIZ.phoneIntl}">zadzwoń ${BIZ.phone}</a> · <a href="${BIZ.whatsapp}" rel="noopener">WhatsApp</a></p>`}
  </div>
  ${heroMedia()}
</div>
<div class="wrap"><div class="steps3"><div><b>01</b>Dobierz pielęgnację</div><div><b>02</b>Poznaj wycenę</div><div><b>03</b>Ustalmy termin</div></div></div></section>

<section id="wycena"><div class="wrap">
  <div class="rv"><p class="kicker">Konfigurator ARC</p><h2>Twoje auto. <em>Twój pakiet.</em></h2><p class="lead">Bez zobowiązań. Bez konta. Na końcu od razu wybierzesz termin.</p></div>
  <div class="packs">${PACKAGES.map((p, i) => `<div class="pack rv${p.featured ? ' featured' : ''}" style="--d:${i * 0.08}s">${p.featured ? '<span class="badge">Najczęściej wybierany</span>' : ''}<div class="tier-name">Pakiet</div><h3>${esc(p.name)}</h3><p class="muted">${esc(p.tagline)}</p><ul>${p.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${p.coatings ? `<div class="upg"><b>Wybierz powłokę:</b><ul class="coat-opts">${p.coatings.map((x) => `<li><a href="${bookingLink({ uslugi: x.book })}"><span>${esc(x.name)}<small>${esc(x.note)}</small></span><b>od ${zl(x.price)}</b></a></li>`).join('')}</ul><p class="fine">${esc(COATING_NOTE)}</p></div>` : ''}<div class="amt">od ${zl(packPrice(p))}</div><div class="pack-btns"><a class="btn ${p.featured ? 'gold' : 'ghost'} sm" href="${bookingLink({ uslugi: p.id })}">Zarezerwuj pakiet</a><button type="button" class="link" data-pack="${p.id}">Dopasuj w konfiguratorze ↓</button></div></div>`).join('')}</div>
  <p class="fine rv" style="margin-top:10px">Ceny „od” dla sedana / kombi – dokładną cenę dla Twojego auta pokaże konfigurator. ${FINAL_NOTE}.</p>
  <div class="cfg" data-cfg>
    <div class="cfg-main rv">
      <div class="cfg-head"><span data-stepno>Krok 1 z 4</span><span data-steptitle>Twoje auto</span></div>
      <div class="bar"><i style="width:25%"></i></div>
      <div class="cfg-step on" data-title="Twoje auto">
        <h3>Zacznijmy od Twojego auta.</h3>
        <div class="opts" role="group" aria-label="Wielkość auta">${SIZES.map((s) => `<button type="button" class="opt" data-size="${s.id}" aria-pressed="${s.id === 'sedan'}"><span class="chk" aria-hidden="true"></span><span class="t"><b>${esc(s.name)}</b><small>${esc(s.ex)}</small></span></button>`).join('')}</div>
        <p class="muted" style="font-size:14px;margin:10px 0 0">Przykłady pomagają ocenić rozmiar – nie ograniczają wyboru.</p>
        <div class="fields"><label>Marka (opcjonalnie)<input name="make" maxlength="40" autocomplete="off" placeholder="np. Audi"></label><label>Model (opcjonalnie)<input name="model" maxlength="40" autocomplete="off" placeholder="np. A4"></label></div>
      </div>
      <div class="cfg-step" data-title="Usługi">
        <h3>Czego potrzebuje Twoje auto?</h3>
        ${cats.map((c) => `<div class="cat">${esc(c)}</div><div class="opts">${SERVICES.filter((s) => s.cat === c).map(svcBtn).join('')}</div>`).join('')}
        <p class="muted" style="font-size:14px;margin:12px 0 0">Warianty wykluczające się (np. One Step i Two Step) zastępują się automatycznie.</p>
      </div>
      <div class="cfg-step" data-title="Dodatki">
        <h3>Dodatki (opcjonalnie)</h3>
        <div class="opts">${ADDONS.map((a) => `<button type="button" class="opt" data-addon="${a.id}" aria-pressed="false"><span class="chk" aria-hidden="true"></span><span class="t"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span><span class="p">${zl(a.price)}</span></button>`).join('')}</div>
      </div>
      <div class="cfg-step" data-title="Twój pakiet">
        <h3>Twój pakiet jest gotowy.</h3>
        <p>Wybierz termin w kalendarzu – pakiet i auto przeniesiemy do rezerwacji automatycznie. ${FINAL_NOTE}.</p>
        <div class="pack-actions"><a class="btn gold" data-book href="${BOOKING_URL}">Ustalmy termin →</a><a class="btn ghost" data-wa href="${BIZ.whatsapp}" rel="noopener">Zapytaj o pakiet na WhatsApp</a></div>
      </div>
      <div class="cfg-nav"><button type="button" class="btn ghost" data-back>← Wstecz</button><button type="button" class="btn gold" data-next>Dalej →</button></div>
    </div>
    <aside class="sum rv" style="--d:.1s" aria-live="polite"><small>Twój pakiet ARC</small><svg class="carsvg" data-carsvg viewBox="0 0 300 116" role="img" aria-label="Twoje auto – części objęte wybranymi usługami"><g class="v v-small">  <path class="p-paint" d="M28 92 V74 Q30 64 44 62 L92 58 L118 38 Q124 34 134 34 H200 Q210 34 218 44 L238 62 Q258 64 262 74 V92 Z"/>  <path class="p-glass" d="M100 57 L121 40 H198 Q205 40 210 47 L223 57 Z"/>  <path class="p-int" d="M146 56 V45 Q146 42 149 42 H155 Q158 42 158 45 V56 Z M184 56 V45 Q184 42 187 42 H193 Q196 42 196 45 V56 Z"/>  <circle class="arch" cx="76" cy="92" r="19"/><circle class="p-wheel" cx="76" cy="92" r="15"/><circle class="rim" cx="76" cy="92" r="7"/><circle class="arch" cx="214" cy="92" r="19"/><circle class="p-wheel" cx="214" cy="92" r="15"/><circle class="rim" cx="214" cy="92" r="7"/></g><g class="v v-sedan">  <path class="p-paint" d="M16 92 V74 Q18 64 34 62 L88 58 L114 36 Q120 32 130 32 H252 Q264 32 270 42 L280 62 Q286 66 286 76 V92 Z"/>  <path class="p-glass" d="M96 57 L118 38 H248 Q258 38 262 46 L270 57 Z"/>  <path class="p-int" d="M148 56 V44 Q148 41 151 41 H157 Q160 41 160 44 V56 Z M196 56 V44 Q196 41 199 41 H205 Q208 41 208 44 V56 Z"/>  <circle class="arch" cx="72" cy="92" r="19"/><circle class="p-wheel" cx="72" cy="92" r="15"/><circle class="rim" cx="72" cy="92" r="7"/><circle class="arch" cx="236" cy="92" r="19"/><circle class="p-wheel" cx="236" cy="92" r="15"/><circle class="rim" cx="236" cy="92" r="7"/></g><g class="v v-suv">  <path class="p-paint" d="M18 92 V66 Q20 56 36 54 L82 50 L102 26 Q108 20 120 20 H248 Q260 20 266 30 L278 52 Q286 56 286 68 V92 Z"/>  <path class="p-glass" d="M90 49 L108 28 H244 Q254 28 258 36 L267 49 Z"/>  <path class="p-int" d="M146 48 V34 Q146 31 149 31 H156 Q159 31 159 34 V48 Z M198 48 V34 Q198 31 201 31 H208 Q211 31 211 34 V48 Z"/>  <circle class="arch" cx="74" cy="92" r="21"/><circle class="p-wheel" cx="74" cy="92" r="17"/><circle class="rim" cx="74" cy="92" r="8"/><circle class="arch" cx="234" cy="92" r="21"/><circle class="p-wheel" cx="234" cy="92" r="17"/><circle class="rim" cx="234" cy="92" r="8"/></g></svg><div class="parts" aria-hidden="true"><span data-part="paint">Lakier</span><span data-part="wheel">Felgi</span><span data-part="glass">Szyby</span><span data-part="int">Wnętrze</span></div><div class="muted" data-sum-size style="font-size:14px;margin-top:4px">Sedan / kombi</div><ul data-sum></ul><div class="total"><span>Cena orientacyjna</span><b data-total>–</b></div><p class="final">${FINAL_NOTE}. Najpierw ustalamy zakres, potem dbamy o detale.</p></aside>
  </div>
  <noscript><p class="lead">Konfigurator wymaga JavaScriptu. <a href="${BOOKING_URL}">Przejdź do rezerwacji</a> albo zadzwoń: ${BIZ.phone}.</p></noscript>
</div></section>

<section id="efekty" class="sec-line"><div class="wrap">
  <div class="rv"><p class="kicker">Prawdziwe realizacje ARC</p><h2>Prawdziwe realizacje. <em>Rzeczywiste efekty.</em></h2><p class="hint">‹ Przeciągnij suwak, żeby zobaczyć efekt ›</p></div>
  <div class="gal">${REALIZACJE.slice(0, 3).map((r, i) => realCard(r, i)).join('')}</div>
  <div class="more rv"><a class="btn ghost" href="/realizacje/">Zobacz wszystkie realizacje (${REALIZACJE.length}) →</a></div>
  <div class="chem rv"><p>Pracujemy na profesjonalnej chemii</p><ul>${CHEMIA.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
</div></section>

${rev.section}

<section id="uslugi" class="sec-line"><div class="wrap">
  <div class="rv"><p class="kicker">ARC Detailing · Płońsk / Arcelin</p><h2>Detailing samochodowy dopasowany do stanu auta.</h2><p class="lead">Najpierw ustalamy oczekiwany efekt i realny zakres. Następnie potwierdzamy orientacyjną cenę oraz termin realizacji.</p></div>
  <div class="cards">
    <div class="card rv"><h3>Korekta lakieru</h3><p>One Step, Two Step, polerowanie i bezpieczna redukcja rys po wcześniejszej ocenie lakieru.</p><ul class="from"><li>One Step<b>od ${zl(FROM.oneStep)}</b></li><li>Two Step<b>od ${zl(FROM.twoStep)}</b></li></ul><a class="go" href="/korekta-lakieru-plonsk/">Sprawdź usługę →</a></div>
    <div class="card rv" style="--d:.08s"><h3>Zabezpieczenie lakieru</h3><div class="years sm"><strong><small>do</small> <span class="num" data-count="5">5</span> <small>lat</small></strong><span>ochrony</span></div><p>Powłoka ceramiczna, wosk lub sealant dobrane do przygotowania powierzchni i sposobu użytkowania auta.</p><ul class="from"><li>Powłoka ceramiczna<b>od ${zl(FROM.ceramika)}</b></li></ul><a class="go" href="/zabezpieczenie-lakieru-plonsk/">Sprawdź usługę →</a></div>
    <div class="card rv" style="--d:.16s"><h3>Detailing wnętrza</h3><p>Odświeżenie kabiny, dokładne czyszczenie oraz pranie tapicerki w ustalonym zakresie.</p><ul class="from"><li>Wnętrze<b>od ${zl(FROM.wnetrze)}</b></li><li>Pranie tapicerki<b>od ${zl(FROM.tapicerka)}</b></li></ul><a class="go" href="/detailing-wnetrza-plonsk/">Sprawdź usługę →</a></div>
  </div>
  <p class="finalnote rv">${FINAL_NOTE}.</p>
</div></section>

<section id="aplikacja" class="sec-line"><div class="wrap">
  <div class="rv"><p class="kicker">Jak wygląda wizyta w ARC</p><h2>Od rezerwacji do odbioru – <em>wszystko w telefonie.</em></h2><p class="lead">Umawiasz się online, a my informujemy Cię na każdym etapie. Bez dzwonienia i bez czekania na odpowiedź.</p></div>
  <div class="journey-wrap">
    <div class="pd-col rv"><div class="pd" aria-hidden="true"><div class="pd-screen">
      <div class="pd-push" data-push><i></i><div><b>ARC Detailing</b><span>Twoje auto jest gotowe 🎉</span></div><em>teraz</em></div>
      <div class="pd-scr on"><div class="pd-top">ARC DETAILING</div><div class="pd-ok">✓</div><div class="pd-h">Rezerwacja potwierdzona</div><div class="pd-card"><div><span>Auto</span><b>Audi A4</b></div><div><span>Usługa</span><b>Mycie + wosk</b></div><div><span>Termin</span><b class="g">sob. 10:00</b></div></div><div class="pd-btn">Dodaj do kalendarza</div></div>
      <div class="pd-scr"><div class="pd-top">ARC DETAILING</div><div class="pd-bell">🔔</div><div class="pd-h">Przypomnienie</div><p class="pd-p">Jutro o <b>10:00</b> czekamy na Twoje Audi A4.</p><div class="pd-card"><div><span>Gdzie</span><b>Arcelin, Płońsk</b></div><div><span>Usługa</span><b>Mycie + wosk</b></div></div><div class="pd-btn ghost">Zobacz zlecenie</div></div>
      <div class="pd-scr"><div class="pd-top">ARC DETAILING</div><div class="pd-h">Postęp prac</div><div class="pd-status"><i></i>W trakcie</div><div class="pd-photos"><span style="background-image:url(/img/realizacje/granatowy-lakier-przed-600.webp)"></span><span style="background-image:url(/img/realizacje/granatowy-lakier-po-600.webp)"></span><span style="background-image:url(/img/realizacje/korekta-czarnego-lakieru-po-600.webp)"></span></div><p class="pd-p">Mycie ✓ · Korekta ✓ · Powłoka…</p></div>
      <div class="pd-scr"><div class="pd-top">ARC DETAILING</div><div class="pd-ok big">✓</div><div class="pd-h">Auto gotowe!</div><p class="pd-p">Zapraszamy po odbiór.</p><div class="pd-card"><div><span>Do zapłaty</span><b class="g big">290 zł</b></div></div><div class="pd-btn">Zobacz zdjęcia</div></div>
    </div></div></div>
  <ol class="journey" data-journey>
    <li class="rv on"><b>1</b><h3>Rezerwacja w 1 minutę</h3><p>Wybierasz usługi i proponujesz termin. Potwierdzenie dostajesz e-mailem razem z plikiem do kalendarza.</p></li>
    <li class="rv" style="--d:.06s"><b>2</b><h3>Przypomnienie</h3><p>Dzień przed wizytą przypominamy o terminie – nic nie wypadnie Ci z głowy.</p></li>
    <li class="rv" style="--d:.12s"><b>3</b><h3>Zdjęcia postępu</h3><p>Na stronie swojego zlecenia widzisz status i zdjęcia z kolejnych etapów pracy.</p></li>
    <li class="rv" style="--d:.18s"><b>4</b><h3>„Auto gotowe”</h3><p>E-mail z kwotą i zaproszeniem po odbiór. Protokół przyjęcia auta w PDF.</p></li>
  </ol>
  </div>
  <div class="cta-row rv" style="margin-top:26px"><a class="btn gold" href="${BOOKING_URL}">Zarezerwuj termin →</a></div>
  ${`<p class="alt">albo: <a href="tel:${BIZ.phoneIntl}">zadzwoń ${BIZ.phone}</a> · <a href="${BIZ.whatsapp}" rel="noopener">WhatsApp</a></p>`}
</div></section>

<section id="odbior" class="sec-line"><div class="wrap">
  <div class="rv"><p class="kicker">Odbiór i dostawa auta</p><h2>Nie masz jak dojechać? <em>Odbierzemy auto.</em></h2></div>
  <div class="pick">
    ${PICKUP.options.map(([t, d], i) => `<div class="pick-opt rv" style="--d:${i * 0.08}s"><span class="pick-ico">${i ? ICON_RIDE : ICON_CAR}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('')}
    <div class="pick-zones rv" style="--d:.16s"><h3>Strefy</h3><ul>${PICKUP.zones.map(([z, p]) => `<li><span>${esc(z)}</span><b>${esc(p)}</b></li>`).join('')}</ul></div>
  </div>
  <div class="cta-row rv" style="margin-top:22px"><a class="btn gold" href="${BOOKING_URL}">Zarezerwuj z odbiorem →</a></div>
  <p class="alt">W rezerwacji zaznacz „Potrzebuję odbioru auta” lub „Potrzebuję podwiezienia” i podaj adres. Albo <a href="tel:${BIZ.phoneIntl}">zadzwoń ${BIZ.phone}</a>.</p>
</div></section>

<section id="bony" class="sec-line"><div class="wrap">
  <div class="rv"><p class="kicker">Bony prezentowe</p><h2>Podaruj <em>auto jak nowe.</em></h2><p class="lead">Bon na wybrany pakiet ARC – na urodziny, święta albo na nowe auto. Zamów telefonicznie, przez WhatsApp albo napisz w rezerwacji, a ustalimy szczegóły.</p></div>
  <div class="vouchers">${PACKAGES.map((p, i) => `<div class="voucher rv" style="--d:${i * 0.08}s"><span class="v-ico">${ICON_GIFT}</span><div class="tier-name">Bon na pakiet</div><h3>${esc(p.name)}</h3><div class="amt">od ${zl(packPrice(p))}</div><div class="pack-btns"><a class="btn ghost sm" href="https://wa.me/48691192432?text=${encodeURIComponent(`Cześć ARC Detailing, chcę zamówić bon prezentowy na pakiet ${p.name}.`)}" rel="noopener">Zamów przez WhatsApp</a><a class="link" href="${bookingLink({ uwagi: `Bon prezentowy – pakiet ${p.name}` })}">lub w rezerwacji</a></div></div>`).join('')}</div>
  <p class="alt rv">Wolisz porozmawiać? <a href="tel:${BIZ.phoneIntl}">Zadzwoń ${BIZ.phone}</a>.</p>
</div></section>

<section id="dojazd" class="sec-line"><div class="wrap visit">
  <div class="rv"><p class="kicker">Jak do nas trafić</p><h2>Arcelin koło Płońska.</h2>
    <ul class="facts"><li><b>①</b><span><strong>Pracujemy po wcześniejszym umówieniu</strong> – termin i dokładny adres potwierdzamy przy rezerwacji.</span></li><li><b>②</b><span>Obsługujemy <strong>Płońsk, Arcelin i okolice do ${BIZ.radiusKm} km</strong> – możemy też <a href="#odbior">odebrać auto</a>.</span></li><li><b>③</b><span>Najszybciej: wybierz termin online albo zadzwoń.</span></li></ul>
    <div class="cta-row"><a class="btn gold" href="${BOOKING_URL}">Ustalmy termin</a><a class="btn ghost" href="${GMAPS}" rel="noopener">Otwórz w Mapach Google ↗</a></div>
  </div>
  <div class="map rv" style="--d:.1s" data-map="${MAP}"><div class="pin"><b>Arcelin · Płońsk</b>Mapa wczyta się po przewinięciu</div></div>
</div></section>

<section class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">Krótko i konkretnie</p><h2>Najczęstsze pytania</h2></div><div class="rv">${faqHtml(HOME_FAQ)}</div></div></section>

${contactSection(rev.section ? '' : rev.btn)}
`;
  const data = `<script>window.ARC=${JSON.stringify({ SIZES, SERVICES, ADDONS, BOOKING_URL, WA_BASE: 'https://wa.me/48691192432' })};</script><script>${PRICING_JS}\n${CFG_JS}</script>`;
  return page({
    path: '/',
    title: 'ARC Detailing Płońsk | Korekta i ochrona lakieru',
    description: 'ARC Detailing w Arcelinie koło Płońska. Korekta i zabezpieczenie lakieru, powłoki ceramiczne oraz detailing wnętrza. Ceny od 300 zł – sprawdź wycenę online i umów termin.',
    body,
    jsonld: [business, faqLd(HOME_FAQ)],
    scripts: data,
    preload: '<link rel="preload" href="/img/arc-emblem-520.webp" as="image" media="(min-width: 901px)">\n',
  });
}

// ---------- podstrony usług ----------
function servicePage(p) {
  const real = p.real && REALIZACJE.find((r) => r.id === p.real);
  const others = SERVICE_PAGES.filter((x) => x.slug !== p.slug);
  const book = bookingLink({ uslugi: p.book.join(',') });
  const body = `
<div class="wrap crumbs"><a href="/">ARC Detailing</a> › ${esc(p.nav)}</div>
<section class="svc-hero" style="padding:0"><div class="wrap">
  <div><p class="kicker">${esc(p.kicker)}</p><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.lead)}</p>
  <div class="cta-row"><a class="btn gold" href="${book}">Ustalmy termin →</a><a class="btn ghost" href="/#wycena">${esc(p.cta)}</a></div>
  ${`<p class="alt">albo: <a href="tel:${BIZ.phoneIntl}">zadzwoń ${BIZ.phone}</a> · <a href="${BIZ.whatsapp}" rel="noopener">WhatsApp</a></p>`}
  <p class="note">${p.prices.filter((x) => x.from).map((x) => `${esc(x.name.split(' · ')[0])} od ${zl(x.from)}`).join(' · ')}. ${FINAL_NOTE}.</p></div>
  ${real ? `<figure class="real" style="margin:0">${slider(real)}<figcaption><p class="hint">‹ Przeciągnij, żeby zobaczyć efekt ›</p><p>${esc(p.realNote)}</p></figcaption></figure>` : ''}
</div></section>
${p.slug === 'korekta-lakieru-plonsk' ? LAMP_HTML() : ''}${p.tiers ? DROPS_HTML() : ''}
<section class="sec-line"><div class="wrap two">
  <div class="rv"><p class="kicker">Kiedy warto</p><h2>${esc(p.whenH)}</h2><ul class="ticks">${p.when.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="rv" style="--d:.1s"><p class="kicker">Efekt i zakres</p><h2>${esc(p.getH)}</h2><ul class="ticks">${p.get.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
</div></section>

<section class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">Przebieg realizacji</p><h2>Jak pracujemy w ARC.</h2></div>
  <div class="proc">${p.steps.map(([h, t], i) => `<div class="rv" style="--d:${i * 0.06}s"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>
</div></section>

<section class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">Ceny orientacyjne</p><h2>Zakres dopasowany do stanu auta.</h2><p class="lead">${FINAL_NOTE}. Konfigurator pozwala szybko poznać orientacyjny koszt dla Twojego auta.</p></div>
  ${p.tiers ? `<div class="years rv"><strong><small>do</small> <span class="num" data-count="5">5</span> <small>lat</small></strong><span>ochrony lakieru – deklarowana trwałość powłoki ARC Signature</span></div>` + coatingCards() : ''}<div class="prices"${p.tiers ? ' hidden' : ''}>${p.prices.map((x, i) => `<div class="price rv" style="--d:${i * 0.08}s"><h3>${esc(x.name)}</h3><p class="muted" style="margin:0">${esc(x.text)}</p><div class="amt">${x.from ? `od ${zl(x.from)}` : 'wycena indywidualna'}</div><a class="btn ghost sm" href="${bookingLink({ uslugi: x.book })}">Umów termin</a></div>`).join('')}</div>
  <p class="finalnote">${FINAL_NOTE}.</p>
</div></section>

<section class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">ARC Detailing · lokalnie</p><h2>Detailing dla klientów z Płońska, Arcelina i okolic.</h2><p class="lead">Pracujemy po wcześniejszym umówieniu. Przed realizacją potwierdzamy zakres, cenę i termin. Zdjęcia auta możesz wysłać na WhatsApp – pierwsza ocena jest wtedy szybsza i bardziej konkretna.</p>
  <div class="cta-row"><a class="btn gold" href="${book}">Ustalmy termin →</a><a class="btn ghost" href="tel:${BIZ.phoneIntl}">Zadzwoń</a><a class="btn ghost" href="${BIZ.whatsapp}" rel="noopener">WhatsApp</a></div></div>
</div></section>

<section class="sec-line"><div class="wrap"><div class="rv"><p class="kicker">Najczęstsze pytania</p><h2>FAQ</h2></div><div class="rv">${faqHtml(p.faq)}</div>
  <div class="rv" style="margin-top:34px"><p class="kicker">Pozostałe usługi ARC</p><div class="others">${others.map((o) => `<a class="btn ghost sm" href="/${o.slug}/">${esc(o.nav)}</a>`).join('')}<a class="btn ghost sm" href="/realizacje/">Realizacje</a></div></div>
</div></section>`;
  const svcLd = {
    '@context': 'https://schema.org', '@type': 'Service', name: p.h1, serviceType: p.nav, provider: { '@id': BUSINESS_ID }, areaServed: 'Płońsk i okolice do 50 km',
    offers: p.prices.filter((x) => x.from).map((x) => ({ '@type': 'Offer', name: x.name, priceSpecification: { '@type': 'PriceSpecification', minPrice: x.from, priceCurrency: 'PLN' } })),
  };
  return page({ path: `/${p.slug}/`, title: p.title, description: p.description, body, jsonld: [{ ...business, makesOffer: undefined }, svcLd, faqLd(p.faq), crumbs([['ARC Detailing', '/'], [p.nav, `/${p.slug}/`]])] });
}

// ---------- realizacje ----------
function realizacje() {
  const body = `
<div class="wrap crumbs"><a href="/">ARC Detailing</a> › Realizacje</div>
<section style="padding-top:24px"><div class="wrap">
  <div class="rv"><p class="kicker">Prawdziwe realizacje ARC</p><h1>Realizacje – <em>przed i po</em></h1><p class="lead">Korekta lakieru, usuwanie otarć i renowacja reflektorów w ARC Detailing w Arcelinie koło Płońska. Wszystkie zdjęcia pochodzą z naszych realizacji.</p><p class="hint">‹ Przeciągnij suwak na zdjęciu, żeby zobaczyć efekt ›</p></div>
  <div class="gal">${REALIZACJE.map((r, i) => realCard(r, i, 'h2')).join('')}</div>
  <div class="more rv" style="gap:12px;flex-wrap:wrap"><a class="btn gold" href="${BOOKING_URL}">Ustalmy termin →</a><a class="btn ghost" href="${BIZ.instagram}" rel="noopener">Więcej na Instagramie ↗</a></div>
</div></section>`;
  return page({ path: '/realizacje/', title: 'Realizacje przed i po | ARC Detailing Płońsk', description: `Zobacz ${REALIZACJE.length} realizacji ARC Detailing przed i po: korekta lakieru, usuwanie otarć i renowacja reflektorów. Arcelin koło Płońska.`, body, jsonld: [crumbs([['ARC Detailing', '/'], ['Realizacje', '/realizacje/']])] });
}

// ---------- prywatność ----------
function prywatnosc() {
  const body = `
<div class="wrap crumbs"><a href="/">ARC Detailing</a> › Prywatność</div>
<section style="padding-top:24px"><div class="wrap" style="max-width:820px">
<h1>Informacje o prywatności</h1>
<p class="muted">Wersja: 5 grudnia 2026 r.</p>
<h2>Administrator i kontakt</h2>
<p>Administratorem danych jest Tomasz Szkutnik, prowadzący markę ARC Detailing, Arcelin, 09-100 Płońsk. W sprawach prywatności napisz na <a href="mailto:${BIZ.email}">${BIZ.email}</a> lub zadzwoń: ${BIZ.phone}.</p>
<h2>Ta strona</h2>
<p>Strona arcdetailing.pl nie zbiera danych przez formularze, nie używa plików cookie, Google Analytics ani Meta Pixel. Konfigurator wyceny działa wyłącznie w Twojej przeglądarce – wybrane auto i usługi nie są nigdzie zapisywane, dopóki sam nie przejdziesz do rezerwacji.</p>
<h2>Rezerwacja terminu</h2>
<p>Przyciski „Ustalmy termin” i „Umów” prowadzą do formularza rezerwacji ARC w serwisie DetailDesk (detaildesk.pl). Dane podane w formularzu (imię, telefon, e-mail, auto, zakres, proponowane terminy, uwagi) służą do odpowiedzi na zapytanie, potwierdzenia terminu i realizacji usługi. DetailDesk przetwarza je w imieniu ARC Detailing jako podmiot przetwarzający. Szczegóły znajdziesz w <a href="https://detaildesk.pl/prywatnosc/?s=arc-detailing" rel="noopener">informacji o prywatności formularza</a>.</p>
<h2>Usługi zewnętrzne</h2>
<p>Mapa w sekcji „Jak do nas trafić” jest wczytywana z OpenStreetMap dopiero po przewinięciu do niej – serwer mapy otrzymuje wtedy Twój adres IP. Przyciski WhatsApp, Instagram i Mapy Google otwierają usługi Meta i Google; wiadomość na WhatsApp zostanie wysłana dopiero, gdy sam ją wyślesz. Strona jest hostowana w GitHub Pages.</p>
<h2>Przechowywanie</h2>
<p>Dane z rezerwacji przechowujemy przez czas potrzebny do obsługi zapytania i usługi, a następnie przez okres wymagany przepisami (np. rozliczenia) lub uzasadniony dochodzeniem roszczeń.</p>
<h2>Twoje prawa</h2>
<p>Możesz poprosić o dostęp do danych, ich sprostowanie lub usunięcie, ograniczenie przetwarzania, przeniesienie danych albo wnieść sprzeciw. Przysługuje Ci prawo skargi do Prezesa Urzędu Ochrony Danych Osobowych.</p>
</div></section>`;
  return page({ path: '/prywatnosc/', title: 'Prywatność | ARC Detailing Płońsk', description: 'Informacje o prywatności ARC Detailing Płońsk: jakie dane przetwarzamy przy rezerwacji, komu je powierzamy i jakie masz prawa.', body });
}

const redirect = (to, title) => `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><title>${esc(title)}</title><script>location.replace(${JSON.stringify(to)})</script></head><body><a href="${to}">${esc(title)}</a></body></html>`;

function notFound() {
  return page({ path: '/404', title: 'Nie znaleziono strony | ARC Detailing Płońsk', description: 'Nie znaleziono strony.', noindex: true, body: `<section><div class="wrap"><h1>Nie ma takiej strony.</h1><p class="lead">Mogła zmienić adres. Zobacz naszą ofertę albo od razu umów termin.</p><div class="cta-row"><a class="btn gold" href="/">Strona główna</a><a class="btn ghost" href="${BOOKING_URL}">Ustalmy termin</a></div></div></section>` });
}

// ---------- zapis ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('public', OUT, { recursive: true });
const write = (path, html) => { mkdirSync(`${OUT}/${path}`, { recursive: true }); writeFileSync(`${OUT}/${path}/index.html`, html); };
writeFileSync(`${OUT}/index.html`, home());
for (const p of SERVICE_PAGES) write(p.slug, servicePage(p));
write('realizacje', realizacje());
write('prywatnosc', prywatnosc());
// stary panel strony z ChatGPT Sites → aplikacja DetailDesk
write('admin', redirect('https://app.detaildesk.pl/', 'Panel ARC – DetailDesk'));
write('panel', redirect('https://app.detaildesk.pl/', 'Panel ARC – DetailDesk'));
writeFileSync(`${OUT}/404.html`, notFound());
const urls = [['/', '1.0', 'weekly'], ...SERVICE_PAGES.map((p) => [`/${p.slug}/`, '0.9', 'monthly']), ['/realizacje/', '0.8', 'monthly'], ['/prywatnosc/', '0.2', 'yearly']];
writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr, f]) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /panel/\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(`${OUT}/CNAME`, 'arcdetailing.pl\n');
writeFileSync(`${OUT}/.nojekyll`, '');
console.log('✓ arcdetailing.pl złożona w', OUT, '–', urls.length, 'stron w mapie witryny');
