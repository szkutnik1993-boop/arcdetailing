import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import * as C from '../src/content.mjs';
import { quote, toggle, bookingHref, roundTo } from '../src/pricing.mjs';

execSync('node scripts/build.mjs');
const html = (p) => readFileSync(`dist/${p}`, 'utf8');
const lds = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('ceny „od” zgodne z prośbą i z cennikiem ARC w DetailDesk', () => {
  const p = Object.fromEntries(C.SERVICES.map((s) => [s.id, s.price]));
  assert.deepEqual([p.wnetrze, p.tapicerka, p['one-step'], p['two-step'], p.ceramika], [300, 600, 1200, 1800, 800]);
  assert.deepEqual(C.FROM, { wnetrze: 300, tapicerka: 600, oneStep: 1200, twoStep: 1800, ceramika: 800 });
});

test('wycena liczy jak DetailDesk: mnożnik wielkości auta, zaokrąglenie do 10 zł; dodatki po stałej cenie', () => {
  const q = quote({ sizeId: 'suv', serviceIds: ['one-step', 'ceramika'], addonIds: ['lights'] }, C);
  assert.deepEqual(q.lines.map((l) => l.price), [roundTo(1200 * 1.3), roundTo(800 * 1.3), 299]);
  assert.equal(q.total, 1560 + 1040 + 299);
  assert.equal(quote({ sizeId: 'sedan', serviceIds: ['wnetrze'] }, C).total, 350); // 300 × 1,15 = 345 → 350
});

test('warianty w grupie wykluczają się (One Step / Two Step, mycie, reflektory)', () => {
  let ids = toggle([], 'one-step', C.SERVICES);
  ids = toggle(ids, 'ceramika', C.SERVICES);
  ids = toggle(ids, 'two-step', C.SERVICES);
  assert.deepEqual(ids, ['ceramika', 'two-step']);
  assert.deepEqual(toggle(['lights'], 'lights-ppf', C.ADDONS), ['lights-ppf']);
  assert.deepEqual(toggle(['ceramika'], 'ceramika', C.SERVICES), []);
  assert.deepEqual(toggle([], 'upgrade-gyeon', C.SERVICES), ['pakiet-premium', 'upgrade-gyeon']);
  assert.deepEqual(toggle(['pakiet-premium', 'upgrade-gyeon'], 'upgrade-gtechniq', C.SERVICES), ['pakiet-premium', 'upgrade-gtechniq']);
  assert.deepEqual(toggle(['pakiet-premium', 'upgrade-gyeon'], 'pakiet-premium', C.SERVICES), []);
  assert.deepEqual(toggle(['pakiet-premium', 'upgrade-gyeon'], 'pakiet-basic', C.SERVICES), ['pakiet-basic']);
});

test('ostatni krok konfiguratora przekazuje pakiet do rezerwacji ARC w DetailDesk', () => {
  const href = bookingHref(C.BOOKING_URL, { sizeId: 'suv', serviceIds: ['one-step', 'ceramika'], addonIds: ['glass-all'], make: 'Audi', model: 'A4' }, C);
  const u = new URL(href);
  assert.equal(u.origin + u.pathname, 'https://detaildesk.pl/arc-detailing');
  assert.equal(u.searchParams.get('uslugi'), 'one-step,ceramika');
  assert.equal(u.searchParams.get('auto'), 'suv');
  assert.equal(u.searchParams.get('marka'), 'Audi');
  assert.match(u.searchParams.get('uwagi'), /Dodatki: Niewidzialna wycieraczka · wszystkie szyby/);
});

test('wszystkie strony: lang="pl", tytuł, opis, canonical, stopka DetailDesk', () => {
  const pages = ['index.html', ...C.SERVICE_PAGES.map((p) => `${p.slug}/index.html`), 'realizacje/index.html', 'prywatnosc/index.html'];
  for (const f of pages) {
    const h = html(f);
    assert.match(h, /<html lang="pl">/, f);
    assert.match(h, /<title>[^<]{10,70}<\/title>/, f);
    const d = h.match(/name="description" content="([^"]*)"/)[1];
    assert.ok(d.length >= 80 && d.length <= 175, `${f}: opis ${d.length} znaków`);
    assert.match(h, /<link rel="canonical" href="https:\/\/arcdetailing\.pl\//, f);
    assert.match(h, /Rezerwacje działają w <a href="https:\/\/detaildesk\.pl\/"/, f);
    assert.equal((h.match(/<h1>/g) || []).length, 1, `${f}: jeden H1`);
    lds(h); // poprawny JSON-LD
  }
});

test('SEO lokalne: AutoRepair/LocalBusiness z telefonem, obszarem 50 km, Instagramem i cenami od', () => {
  const b = lds(html('index.html')).find((x) => [].concat(x['@type']).includes('AutoRepair'));
  assert.deepEqual(b['@type'], ['AutoRepair', 'LocalBusiness']);
  assert.ok(b.sameAs.includes('https://www.instagram.com/arcdetailing.plonsk'));
  assert.equal(b.address.postalCode, '09-100');
  assert.equal(b.telephone, '+48 691 192 432');
  assert.equal(b.areaServed.find((a) => a['@type'] === 'GeoCircle').geoRadius, 50000);
  assert.equal(b.address.addressLocality, 'Arcelin');
  assert.deepEqual(b.makesOffer.map((o) => o.priceSpecification.minPrice), [300, 600, 1200, 1800, 800, 1500, 2500, 550, 1500, 2400]);
  assert.match(b.description, /po wcześniejszym umówieniu/);
  assert.equal(b.openingHoursSpecification, undefined, 'bez godzin – praca po umówieniu');
});

test('galeria: 7 realizacji na /realizacje, zdjęcia WebP z lazy loading, każde istnieje', () => {
  const h = html('realizacje/index.html');
  assert.equal((h.match(/class="ba"/g) || []).length, 7);
  for (const m of h.matchAll(/src="(\/img\/realizacje\/[^"]+\.webp)"/g)) assert.ok(existsSync('dist' + m[1]), m[1]);
  assert.ok(!/<img(?![^>]*loading="lazy")[^>]*realizacje/.test(h), 'wszystkie zdjęcia realizacji lazy');
});

test('przyciski rezerwacji prowadzą do DetailDesk; stary panel przekierowuje do aplikacji', () => {
  assert.match(html('index.html'), /href="https:\/\/detaildesk\.pl\/arc-detailing"/);
  assert.match(html('korekta-lakieru-plonsk/index.html'), /href="https:\/\/detaildesk\.pl\/arc-detailing\?uslugi=one-step"/);
  assert.match(html('admin/index.html'), /app\.detaildesk\.pl/);
});

test('opinie ukryte, dopóki lista pusta; przycisk „Zobacz opinie w Google” tylko z linkiem do wizytówki', () => {
  const h = html('index.html');
  assert.equal(C.OPINIE.length === 0, !h.includes('id="opinie"'));
  assert.equal(Boolean(C.BIZ.googleReviewsUrl), h.includes('Zobacz opinie w Google'));
  assert.ok(h.includes('mailto:arccardetailing@gmail.com'));
  assert.ok(!h.includes('kontakt@arcdetailing.pl'));
});

test('sekcja aplikacji DetailDesk dla klientów + link do detaildesk.pl', () => {
  const h = html('index.html');
  assert.match(h, /id="aplikacja"/);
  assert.match(h, /Rezerwacja w 1 minutę[\s\S]*Przypomnienie[\s\S]*Zdjęcia postępu[\s\S]*Auto gotowe/);
  assert.match(h, /class="sticky-cta btn gold" href="https:\/\/detaildesk\.pl\/arc-detailing"/);
  assert.match(h, /zadzwoń 691 192 432/);
  assert.ok((h.match(/href="https:\/\/detaildesk\.pl\/"/g) || []).length >= 2, 'logo i tekst w stopce');
  const sec = h.slice(h.indexOf('id="aplikacja"'), h.indexOf('id="odbior"'));
  assert.ok(!sec.includes('DetailDesk'), 'sekcja „Jak wygląda wizyta” bez DetailDesk (jest w stopce)');
  assert.ok(existsSync('dist/img/detaildesk-logo.svg'));
  assert.match(html('realizacje/index.html'), /naszej autorskiej aplikacji dla studiów detailingowych/);
});

test('odbiór i dostawa: sekcja z 2 opcjami, strefy z ceną 50 zł, pytanie w FAQ', () => {
  const h = html('index.html');
  assert.match(h, /Nie masz jak dojechać\? <em>Odbierzemy auto\.<\/em>/);
  assert.match(h, /Odbierzemy auto<\/h3>[\s\S]*Podwieziemy Cię<\/h3>/);
  assert.match(h, /<span>Płońsk<\/span><b>gratis przy usługach od 800 zł<\/b>/);
  assert.match(h, /<span>do 30 km<\/span><b>50 zł<\/b>/);
  assert.match(h, /<summary>Czy możecie odebrać auto\?<\/summary>/);
  assert.ok(lds(h).find((x) => x['@type'] === 'FAQPage').mainEntity.some((q) => q.name === 'Czy możecie odebrać auto?'));
});

test('pakiety, powłoki (3 poziomy), chemia, bony, ikony, DetailDesk w stopce', () => {
  const h = html('index.html');
  assert.match(h, /Pakiet<\/div><h3>Basic<\/h3>[\s\S]*Mycie zewnętrzne[\s\S]*Czyszczenie felg[\s\S]*sealantem lub woskiem[\s\S]*od 550\u00a0zł/);
  assert.match(h, /<h3>Standard<\/h3>[\s\S]*Korekta lakieru One Step[\s\S]*od 1\u00a0500\u00a0zł/);
  assert.match(h, /pack rv featured[\s\S]*Najczęściej wybierany[\s\S]*<h3>Premium<\/h3>[\s\S]*Niewidzialna wycieraczka[\s\S]*grafenem \(do 6 miesięcy\)[\s\S]*Powłoka Start \(CarPro CQuartz\)<small>do 2 lat<\/small><\/span><b>od 2\u00a0400\u00a0zł[\s\S]*Powłoka Pro \(Gyeon Q² Syncro EVO\)<small>[^<]*maksymalny połysk[^<]*<\/small><\/span><b>od 2\u00a0700\u00a0zł[\s\S]*Powłoka ARC Signature \(Gtechniq Crystal Serum Light \+ EXO v5\)<small>[^<]*najdłuższa ochrona[^<]*<\/small><\/span><b>od 3\u00a0000\u00a0zł[\s\S]*Trwałość deklarowana przez producenta[\s\S]*od 2\u00a0400\u00a0zł/);
  assert.ok(!/proporcjonal/i.test(h) && !h.includes('Ostateczna cena po oględzinach'), 'bez dopisku o proporcjach i bez starego zdania');
  assert.equal(h.split('Cenę potwierdzam po oględzinach').length - 1, 1, 'zdanie o cenie tylko raz');
  assert.ok(h.indexOf('class="promise') > h.indexOf('data-cfg') && h.indexOf('class="promise') < h.indexOf('id="realizacje"'), 'pod konfiguratorem');
  assert.match(h, /aria-pressed="true"><span class="chk" aria-hidden="true"><\/span><span class="t"><b>Sedan \/ kombi/, 'konfigurator domyślnie: sedan / kombi');
  assert.match(h, /data-svc="upgrade-gyeon"[\s\S]*?<span class="p">\+300\u00a0zł<\/span>/, 'dopłata do Powłoki Pro jako +300 zł');
  assert.ok(!/>Pakiet Basic<\/b>[\s\S]{0,200}od 450/.test(h), 'pakiety w konfiguratorze bez ceny małego auta');
  assert.match(h, /<b class="g big">250 zł<\/b>/);
  assert.match(h, /class="ba-tag l"[^>]*>PRZED<\/span> <span class="ba-tag r"[^>]*>PO<\/span>/);
  assert.match(h, /data-burger[\s\S]*?<\/button>/);
  assert.match(h, /alt="ARC Detailing – strona główna"/);
  assert.match(h, /Pakiety od 550\u00a0zł, odbiór auta spod domu\./);
  assert.match(h, /Zarezerwuj termin<\/a><a class="btn ghost" href="\/#wycena">Sprawdź cenę w 1 minutę<\/a>/);
  assert.match(h, /CarPro · Gyeon · Gtechniq<\/li><li>Odbiór auta w Płońsku gratis od 800\u00a0zł<\/li><li>Zdjęcia postępu w telefonie/);
  for (const f of ['index.html', 'korekta-lakieru-plonsk/index.html', 'realizacje/index.html', '404.html']) {
    const x = html(f);
    assert.ok(!/<(a|button)[^>]*>(Ustalmy termin|Umów termin|Zarezerwuj pakiet|Zarezerwuj korektę|Zarezerwuj z odbiorem|Zarezerwuj)( →)?</.test(x), f + ': jednolite przyciski rezerwacji');
    assert.ok(!/href="#(wycena|odbior|dojazd|kontakt)"/.test(x), f + ': linki menu bezwzględne');
  }
  assert.ok(!h.includes('ARC Signature</h3><p class="muted">Pełna korekta'), 'stare pakiety usunięte');
  for (const c of ['ADBL', 'Koch-Chemie', 'CarPro', 'Gyeon', 'Gtechniq', 'Labocosmetica']) assert.ok(h.includes(`<li>${c}</li>`), c);
  assert.ok(h.indexOf('class="chem') > h.indexOf('id="realizacje"') && h.indexOf('class="chem') < h.indexOf('id="uslugi"'), 'chemia pod realizacjami');
  assert.match(h, /id="bony"[\s\S]*Bon na pakiet/);
  assert.ok(!/[🚗🧍]/u.test(h), 'bez emoji w sekcji odbioru');
  assert.ok(!h.includes('dd-note'), 'zdanie o DetailDesk tylko w stopce');
  assert.match(h, /<div class="dd">[\s\S]*naszej autorskiej aplikacji/);
  assert.match(h, /class="hero-media/);
  assert.ok(!h.includes('id="opinie"'), 'bez sekcji opinii');
  const z = html('zabezpieczenie-lakieru-plonsk/index.html');
  assert.match(z, /<div class="tier-name">Powłoka Start<\/div><h3>CarPro CQuartz<\/h3>[\s\S]*do 2 lat[\s\S]*od 800/);
  assert.match(z, /tier rv featured[\s\S]*Najczęściej wybierana[\s\S]*Gyeon Q² Syncro EVO[\s\S]*do 50 miesięcy \/ 50 000 km[\s\S]*od 1\u00a0500/);
  assert.match(z, /Powłoka ARC Signature<\/div><h3>Gtechniq Crystal Serum Light \+ EXO v5<\/h3>[\s\S]*do 5 lat[\s\S]*od 2\u00a0500/);
  assert.ok(z.includes('Trwałość deklarowana przez producenta, przy regularnej pielęgnacji i corocznym przeglądzie powłoki w ARC.'));
  for (const f of ['index.html', 'zabezpieczenie-lakieru-plonsk/index.html']) assert.ok(!/gwarancj/i.test(html(f)), 'bez słowa „gwarancja” – ' + f);
  const ids = C.SERVICES.filter((s) => s.group === 'powloka').map((s) => [s.id, s.price]);
  assert.deepEqual(ids, [['ceramika', 800], ['ceramika-premium', 1500], ['ceramika-signature', 2500]]);
});

test('animacje: telefon z 4 ekranami i powiadomieniem, licznik 5 lat, przycisk rezerwacji bez chowania', () => {
  const h = html('index.html');
  assert.equal((h.match(/class="pd-scr( on)?"/g) || []).length, 4);
  assert.match(h, /Rezerwacja potwierdzona[\s\S]*Przypomnienie[\s\S]*Postęp prac[\s\S]*Auto gotowe!/);
  assert.match(h, /data-push[\s\S]*ARC Detailing[\s\S]*Twoje auto jest gotowe/);
  assert.match(h, /data-count="5"/);
  assert.match(html('zabezpieczenie-lakieru-plonsk/index.html'), /<small>do<\/small> <span class="num" data-count="5">5<\/span> <small>lat<\/small>/);
  assert.ok(!h.includes('sticky-cta.hide'), 'przycisk rezerwacji nie chowa się');
  assert.match(h, /prefers-reduced-motion/);
});

test('lampa inspekcyjna (korekta), krople i paski trwałości (powłoki), sylwetka auta (konfigurator)', () => {
  const k = html('korekta-lakieru-plonsk/index.html');
  assert.match(k, /data-lamp[\s\S]*korekta-czarnego-lakieru-przed-900\.webp[\s\S]*data-lamp-state="po"/);
  const z = html('zabezpieczenie-lakieru-plonsk/index.html');
  assert.equal((z.match(/<i style="--x:/g) || []).length, 16, '16 kropel');
  assert.match(z, /Powłoka Start \(CarPro CQuartz\)<\/span><b>do 2 lat[\s\S]*--w:40%/);
  assert.match(z, /Gyeon Q² Syncro EVO\)<\/span><b>do 50 miesięcy \/ 50 000 km[\s\S]*--w:83%/);
  assert.match(z, /Gtechniq CSL \+ EXO v5\)<\/span><b>do 5 lat[\s\S]*--w:100%/);
  const h = html('index.html');
  assert.match(h, /data-carsvg[\s\S]*v-small[\s\S]*v-sedan[\s\S]*v-suv/);
  for (const p of ['paint', 'wheel', 'glass', 'int']) assert.ok(h.includes(`data-part="${p}"`), p);
});

test('cennik pakietów: dokładne ceny dla każdego rozmiaru', async () => {
  const { quote } = await import('../src/pricing.mjs');
  const C = await import('../src/content.mjs');
  const price = (size, ids) => quote({ sizeId: size, serviceIds: ids }, C).total;
  const want = {
    'pakiet-basic': [450, 550, 650], 'pakiet-standard': [1300, 1500, 1800], 'pakiet-premium': [2100, 2400, 2900],
    'pakiet-premium,upgrade-gyeon': [2400, 2700, 3200], 'pakiet-premium,upgrade-gtechniq': [2700, 3000, 3500],
  };
  for (const [ids, prices] of Object.entries(want)) assert.deepEqual(['small', 'sedan', 'suv'].map((s) => price(s, ids.split(','))), prices, ids);
  assert.deepEqual(quote({ sizeId: 'suv', serviceIds: ['pakiet-premium', 'upgrade-gyeon'] }, C).lines.map((l) => [l.name, l.price]), [['Pakiet Premium – Powłoka Pro (Gyeon Q² Syncro EVO)', 3200]]);
  assert.equal(quote({ sizeId: 'suv', serviceIds: ['pakiet-basic'] }, C).exact, true);
  assert.equal(quote({ sizeId: 'suv', serviceIds: ['pakiet-basic', 'one-step'] }, C).exact, false);
});

test('mapa witryny z usługami i realizacjami, robots, CNAME', () => {
  const s = html('sitemap.xml');
  for (const u of ['/', '/korekta-lakieru-plonsk/', '/zabezpieczenie-lakieru-plonsk/', '/detailing-wnetrza-plonsk/', '/realizacje/']) assert.ok(s.includes(`<loc>https://arcdetailing.pl${u}</loc>`), u);
  assert.match(html('robots.txt'), /Sitemap: https:\/\/arcdetailing\.pl\/sitemap\.xml/);
  assert.equal(html('CNAME').trim(), 'arcdetailing.pl');
});
