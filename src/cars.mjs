// Sylwetki aut (widok z boku), viewBox 0 0 400 150, ziemia y=136. Ogólne, bez marek.
export const CARS = {
  small: {
    label: 'Małe auto',
    body: 'M52 112 C50 100 52 94 58 90 L84 82 C102 78 118 74 132 72 L168 46 C174 42 182 40 196 40 L280 40 C296 40 306 46 316 60 L330 78 C336 84 340 92 340 102 L340 108 C340 111 338 112 334 112 L318 112 A27 27 0 0 0 264 112 L134 112 A27 27 0 0 0 80 112 Z',
    glass: ['M140 72 L170 48 C175 45 181 44 190 44 L222 44 L222 72 Z', 'M228 44 L278 44 C290 44 298 48 306 58 L314 72 L228 72 Z'],
    seats: ['M198 72 L196 58 C196 54 199 52 203 52 L208 52 C212 52 213 55 211 59 L207 72 Z', 'M262 72 L260 58 C260 54 263 52 267 52 L272 52 C276 52 277 55 275 59 L271 72 Z'],
    lines: ['M225 74 L225 110', 'M138 76 C136 92 136 102 138 110', 'M84 96 L336 96'],
    head: 'M58 90 L80 84 L78 91 L60 94 Z', tail: 'M318 64 L327 76 L324 79 L315 67 Z',
    wheels: [[107, 114, 22], [291, 114, 22]], len: '≈ 4,0 m',
  },
  sedan: {
    label: 'Sedan / kombi',
    body: 'M22 112 C20 100 22 92 30 88 L62 80 C90 74 120 70 140 68 L170 46 C178 40 190 38 205 38 L265 38 C285 38 300 44 318 58 L350 66 C365 68 374 72 378 82 L380 100 C380 108 376 112 370 112 L336 112 A30 30 0 0 0 276 112 L120 112 A30 30 0 0 0 60 112 Z',
    glass: ['M150 68 L174 48 C180 44 188 43 200 43 L226 43 L226 68 Z', 'M232 43 L262 43 C278 43 290 50 304 62 L304 68 L232 68 Z'],
    seats: ['M200 68 L198 55 C198 51 201 49 205 49 L210 49 C214 49 215 52 213 56 L209 68 Z', 'M268 68 L266 55 C266 51 269 49 273 49 L278 49 C282 49 283 52 281 56 L277 68 Z'],
    lines: ['M229 70 L229 110', 'M150 72 C148 90 148 100 150 110', 'M60 94 L376 94'],
    head: 'M30 88 L54 82 L52 89 L32 92 Z', tail: 'M364 70 L378 80 L377 87 L362 78 Z',
    wheels: [[90, 114, 24], [306, 114, 24]], len: '≈ 4,7 m',
  },
  suv: {
    label: 'SUV / duże auto',
    body: 'M22 106 C20 92 22 82 30 78 L62 70 C92 64 116 62 134 60 L162 30 C168 24 178 22 194 22 L320 22 C334 22 344 26 352 36 L370 60 C376 66 380 74 380 86 L380 100 C380 104 378 106 374 106 L340 106 A33 33 0 0 0 274 106 L124 106 A33 33 0 0 0 58 106 Z',
    glass: ['M142 60 L166 32 C171 28 178 27 188 27 L232 27 L232 60 Z', 'M238 27 L316 27 C328 27 336 30 342 38 L356 60 L238 60 Z'],
    seats: ['M200 60 L198 44 C198 40 201 38 205 38 L211 38 C215 38 216 41 214 45 L210 60 Z', 'M276 60 L274 44 C274 40 277 38 281 38 L287 38 C291 38 292 41 290 45 L286 60 Z'],
    lines: ['M235 62 L235 104', 'M142 64 C140 84 140 96 142 104', 'M58 88 L378 88', 'M176 17 L330 17'],
    head: 'M30 78 L58 71 L56 79 L32 82 Z', tail: 'M368 58 L379 70 L379 80 L366 64 Z',
    wheels: [[91, 108, 28], [307, 108, 28]], len: '≈ 4,8 m',
  },
};

// koło: opona, felga, 5 szprych, piasta
export function wheel([cx, cy, r], cls = '') {
  const rim = r * 0.72, sp = [];
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180, b = a + 0.16;
    const x1 = cx + Math.cos(a) * r * 0.2, y1 = cy + Math.sin(a) * r * 0.2;
    sp.push(`M${(cx + Math.cos(a - 0.3) * r * 0.2).toFixed(1)} ${(cy + Math.sin(a - 0.3) * r * 0.2).toFixed(1)} L${(cx + Math.cos(a - 0.12) * rim).toFixed(1)} ${(cy + Math.sin(a - 0.12) * rim).toFixed(1)} L${(cx + Math.cos(b) * rim).toFixed(1)} ${(cy + Math.sin(b) * rim).toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} Z`);
  }
  return `<g class="whl ${cls}"><circle class="tire" cx="${cx}" cy="${cy}" r="${r}"/><circle class="rim" cx="${cx}" cy="${cy}" r="${rim.toFixed(1)}"/><path class="spokes" d="${sp.join(' ')}"/><circle class="hub" cx="${cx}" cy="${cy}" r="${(r * 0.14).toFixed(1)}"/></g>`;
}

export function carSVG(id, size, { extras = '' } = {}) {
  const c = CARS[size];
  return `<g class="v v-${size}">
  <ellipse class="shadow" cx="200" cy="138" rx="${size === 'small' ? 150 : 178}" ry="6"/>
  <g class="p-paint"><path class="body" d="${c.body}"/>${c.lines.map((d) => `<path class="ln" d="${d}"/>`).join('')}</g>
  <g class="p-glass">${c.glass.map((d) => `<path d="${d}"/>`).join('')}</g>
  <g class="p-int">${c.seats.map((d) => `<path d="${d}"/>`).join('')}</g>
  <path class="lamp-h" d="${c.head}"/><path class="lamp-t" d="${c.tail}"/>
  <g class="shine-clip" clip-path="url(#clip-${id}-${size})"><rect class="shine" x="-120" y="0" width="60" height="150"/></g>
  <g class="p-wheel">${c.wheels.map((w) => wheel(w)).join('')}</g>
  ${extras}
</g>`;
}

export function defs(id) {
  return `<defs>
  <linearGradient id="gold-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc9c"/><stop offset=".5" stop-color="#c99a3e"/><stop offset="1" stop-color="#f0d58f"/></linearGradient>
  <linearGradient id="shine-${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff6df" stop-opacity="0"/><stop offset=".5" stop-color="#fff6df" stop-opacity=".22"/><stop offset="1" stop-color="#fff6df" stop-opacity="0"/></linearGradient>
  <linearGradient id="graphite-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3c"/><stop offset=".45" stop-color="#1d1d1f"/><stop offset="1" stop-color="#0c0c0d"/></linearGradient>
  <linearGradient id="glass-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d3a46"/><stop offset="1" stop-color="#11171d"/></linearGradient>
  <radialGradient id="shadow-${id}"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  ${Object.keys(CARS).map((s) => `<clipPath id="clip-${id}-${s}"><path d="${CARS[s].body}"/></clipPath>`).join('')}
</defs>`;
}

// Gotowe SVG do konfiguratora: trzy sylwetki, przełączane atrybutem data-size
export function configuratorCar() {
  return `<svg class="carsvg" data-carsvg data-size="sedan" viewBox="0 0 400 150" role="img" aria-label="Twoje auto – części objęte wybranymi usługami">${defs('cfg')}${Object.keys(CARS).map((s) => carSVG('cfg', s)).join('')}</svg>`;
}
