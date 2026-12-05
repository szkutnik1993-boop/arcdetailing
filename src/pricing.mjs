// Wycena orientacyjna – te same zasady co w DetailDesk: cena bazowa × mnożnik wielkości auta, zaokrąglenie do 10 zł.
// Dodatki spoza cennika DetailDesk mają stałą cenę. Używane w konfiguratorze (przeglądarka) i w testach.
export function roundTo(value, step = 10) {
  const v = Math.round(Number(value) * 100) / 100;
  return Math.round(v / step) * step;
}

// Cena usługi dla rozmiaru auta: dokładna cena z cennika (sizePrices) albo cena bazowa × mnożnik
export function svcPrice(s, size) {
  const fixed = s.sizePrices && Number(s.sizePrices[size.id]);
  return fixed > 0 ? fixed : roundTo(s.price * size.mult);
}

export function quote({ sizeId, serviceIds = [], addonIds = [] }, { SIZES, SERVICES, ADDONS }) {
  const size = SIZES.find((s) => s.id === sizeId) || SIZES[0];
  const lines = [
    ...SERVICES.filter((s) => serviceIds.includes(s.id)).map((s) => ({ id: s.id, name: s.name, price: svcPrice(s, size), exact: !!s.sizePrices })),
    ...ADDONS.filter((a) => addonIds.includes(a.id)).map((a) => ({ id: a.id, name: a.name, price: a.price, addon: true, exact: true })),
  ];
  // zmiana powłoki w pakiecie: jedna pozycja „Pakiet Premium – …” z pełną ceną
  for (const s of SERVICES.filter((x) => x.joined && serviceIds.includes(x.id))) {
    const up = lines.find((l) => l.id === s.id), base = lines.find((l) => l.id === s.requires);
    if (up && base) { base.name = s.joined; base.price += up.price; lines.splice(lines.indexOf(up), 1); }
  }
  return { size, lines, total: lines.reduce((t, l) => t + l.price, 0), exact: lines.length > 0 && lines.every((l) => l.exact) };
}

// Wybór w grupie wyklucza się (np. One Step / Two Step, warianty mycia)
export function toggle(ids, id, list) {
  const item = list.find((x) => x.id === id);
  if (!item) return ids;
  const byId = (x) => list.find((y) => y.id === x);
  if (ids.includes(id)) return ids.filter((x) => x !== id && byId(x)?.requires !== id); // z pakietem znikają jego ulepszenia
  let next = item.group ? ids.filter((x) => byId(x)?.group !== item.group) : ids;
  next = next.filter((x) => !byId(x)?.requires || byId(x).requires === id || next.includes(byId(x).requires));
  if (item.requires && !next.includes(item.requires)) next = toggle(next, item.requires, list); // ulepszenie dobiera pakiet
  next = next.filter((x) => !byId(x)?.requires || next.includes(byId(x).requires) || x === id);
  return [...next, id];
}

// Link do rezerwacji w DetailDesk z wybranym pakietem (formularz wypełni się sam)
export function bookingHref(base, { sizeId, serviceIds = [], addonIds = [], make = '', model = '' }, { ADDONS }) {
  const addons = ADDONS.filter((a) => addonIds.includes(a.id)).map((a) => a.name);
  const q = new URLSearchParams();
  if (serviceIds.length) q.set('uslugi', serviceIds.join(','));
  if (sizeId) q.set('auto', sizeId);
  if (make.trim()) q.set('marka', make.trim().slice(0, 40));
  if (model.trim()) q.set('model', model.trim().slice(0, 40));
  q.set('uwagi', ('Pakiet z konfiguratora arcdetailing.pl.' + (addons.length ? ' Dodatki: ' + addons.join(', ') + '.' : '')).slice(0, 500));
  return `${base}?${q}`;
}

export const zl = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' zł';
