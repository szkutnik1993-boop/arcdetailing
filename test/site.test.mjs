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
    assert.match(h, /Rezerwacje obsługuje <a href="https:\/\/detaildesk\.pl\/"/, f);
    assert.equal((h.match(/<h1>/g) || []).length, 1, `${f}: jeden H1`);
    lds(h); // poprawny JSON-LD
  }
});

test('SEO lokalne: AutoWash z telefonem, obszarem 50 km i cenami od', () => {
  const b = lds(html('index.html')).find((x) => x['@type'] === 'AutoWash');
  assert.equal(b.telephone, '+48 691 192 432');
  assert.equal(b.areaServed.find((a) => a['@type'] === 'GeoCircle').geoRadius, 50000);
  assert.equal(b.address.addressLocality, 'Arcelin');
  assert.deepEqual(b.makesOffer.map((o) => o.priceSpecification.minPrice), [300, 600, 1200, 1800, 800]);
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
  assert.ok((h.match(/href="https:\/\/detaildesk\.pl\/"/g) || []).length >= 3, 'logo, tekst i stopka');
  assert.ok(existsSync('dist/img/detaildesk-logo.svg'));
  assert.match(html('realizacje/index.html'), /autorska aplikacja ARC dla studiów detailingowych/);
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

test('mapa witryny z usługami i realizacjami, robots, CNAME', () => {
  const s = html('sitemap.xml');
  for (const u of ['/', '/korekta-lakieru-plonsk/', '/zabezpieczenie-lakieru-plonsk/', '/detailing-wnetrza-plonsk/', '/realizacje/']) assert.ok(s.includes(`<loc>https://arcdetailing.pl${u}</loc>`), u);
  assert.match(html('robots.txt'), /Sitemap: https:\/\/arcdetailing\.pl\/sitemap\.xml/);
  assert.equal(html('CNAME').trim(), 'arcdetailing.pl');
});
