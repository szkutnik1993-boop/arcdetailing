// Jednorazowe przygotowanie obrazów: pary przed/po w tym samym kadrze 3:4 (600 i 900 px), logo w dwóch rozmiarach.
// Uruchom: node scripts/images.mjs <folder ze źródłami>  (sharp z projektu detaildesk)
import sharp from 'sharp';
import { readdirSync, mkdirSync } from 'node:fs';
const SRC = process.argv[2];
const OUT = 'public/img';
mkdirSync(`${OUT}/realizacje`, { recursive: true });
for (const f of readdirSync(`${SRC}/realizacje`).filter((f) => f.endsWith('.webp'))) {
  for (const w of [600, 900]) {
    const name = f.replace('.webp', `-${w}.webp`);
    const info = await sharp(`${SRC}/realizacje/${f}`).resize(w, Math.round((w * 4) / 3), { fit: 'cover', position: 'centre' }).webp({ quality: w === 600 ? 72 : 78 }).toFile(`${OUT}/realizacje/${name}`);
    console.log(name, Math.round(info.size / 1024) + ' KB');
  }
}
const meta = await sharp(`${SRC}/arc-emblem.webp`).metadata();
console.log('emblemat źródło', meta.width + '×' + meta.height);
for (const w of [96, 520]) {
  const info = await sharp(`${SRC}/arc-emblem.webp`).resize(w, w, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 85 }).toFile(`${OUT}/arc-emblem-${w}.webp`);
  console.log(`arc-emblem-${w}.webp`, Math.round(info.size / 1024) + ' KB');
}
await sharp(`${SRC}/favicon-192.png`).resize(192, 192).png().toFile('public/favicon-192.png');
await sharp(`${SRC}/apple-touch-icon.png`).resize(180, 180).png().toFile('public/apple-touch-icon.png');
await sharp(`${SRC}/favicon-192.png`).resize(48, 48).png().toFile('public/favicon.png');
console.log('ikony ok');
