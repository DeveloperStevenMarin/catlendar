// Dibujos del minino y de su cuarto. Todo es SVG fijo: aquí nunca entra texto de la persona.
export const COATS = {
  naranja: { label: 'Naranjita', fur: '#f3bd88', body: '#e8a778', tail: '#d68c61', stripe: '#d18b5d', line: '#8a5343', muzzle: '#fff0d9' },
  gris: { label: 'Nubecita', fur: '#c3c7d1', body: '#aeb3c0', tail: '#969cab', stripe: '#8d93a3', line: '#565b6b', muzzle: '#f4f4f6' },
  crema: { label: 'Vainilla', fur: '#fbeedb', body: '#f1dcc0', tail: '#c9a27f', stripe: '#ecd3b2', line: '#8b6a55', muzzle: '#fffaf2' },
  negro: { label: 'Medianoche', fur: '#5b5160', body: '#4d4452', tail: '#443b49', stripe: '#6d6273', line: '#2c2531', muzzle: '#8b7f90', eye: '#f4c95d' },
  calico: { label: 'Manchitas', fur: '#fff6ea', body: '#f7e6d2', tail: '#5d4d4a', stripe: '#eaa463', line: '#7a5749', muzzle: '#ffffff', patch: true },
};
const coat = name => COATS[name] ?? COATS.naranja;

const EYES = {
  happy: () => '<path d="M69 96q9-13 18 0m46 0q9-13 18 0" fill="none"/>',
  sleepy: () => '<path d="M69 93q9 9 18 0m46 0q9 9 18 0" fill="none"/>',
  open: c => `<g class="blink" stroke="none"><ellipse cx="78" cy="93" rx="${c.eye ? 9 : 7.5}" ry="10" fill="${c.eye ?? '#4a3530'}"/><ellipse cx="142" cy="93" rx="${c.eye ? 9 : 7.5}" ry="10" fill="${c.eye ?? '#4a3530'}"/>${c.eye ? '<ellipse cx="78" cy="93" rx="4" ry="8" fill="#2c2531"/><ellipse cx="142" cy="93" rx="4" ry="8" fill="#2c2531"/>' : ''}<circle cx="81" cy="89" r="3" fill="#fff"/><circle cx="145" cy="89" r="3" fill="#fff"/></g>`,
};
const WEAR = {
  bow: '<g stroke="#a84f63" stroke-width="2.5"><path d="M160 36q-20-14-22 2 0 14 22 4 22 12 24-4 0-16-24-2Z" fill="#ee8fa3"/><circle cx="161" cy="39" r="6" fill="#d96c84"/></g>',
  scarf: '<g stroke="#8d4a3c" stroke-width="2.5"><path d="M62 141q48 20 96 0l3 13q-51 20-102 0Z" fill="#d9705b"/><path d="M134 154l16-3 6 27-17 3Z" fill="#d9705b"/><path d="M137 166l16-3" stroke="#f6d3b8" stroke-width="4"/></g>',
  beret: '<g stroke="#6a3040" stroke-width="2.5"><path d="M66 47q0-34 48-34 46 2 42 32-46-12-90 2Z" fill="#b34a5e"/><path d="M112 13q1-8 6-9" fill="none" stroke-width="4"/></g>',
  glasses: '<g stroke="#35292d" stroke-width="3"><rect x="60" y="82" width="38" height="24" rx="11" fill="#4a3b44"/><rect x="122" y="82" width="38" height="24" rx="11" fill="#4a3b44"/><path d="M98 91q12-6 24 0M60 90l-12-3m112 3 12-3" fill="none"/><path d="M68 89l7-2m55 2 7-2" stroke="#fff" stroke-width="2.5"/></g>',
  crown: '<path d="M80 45l-6-30 19 13 17-22 17 22 19-13-6 30q-30-9-60 0Z" fill="#f3c955" stroke="#a87820" stroke-width="2.5"/><g fill="#e4738a"><circle cx="110" cy="31" r="4"/><circle cx="91" cy="35" r="3"/><circle cx="129" cy="35" r="3"/></g>',
};
function catBody(name, { mood = 'open', wear = 'none' } = {}) {
  const c = coat(name);
  return `<g stroke="${c.line}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
<path class="tail" d="M165 158q35 3 35-28 0-12-12-11-9 1-8 10" fill="none" stroke-width="14" stroke="${c.tail}"/>
<path d="M56 119q-12 16-9 42 5 19 63 19 58 0 65-19 3-25-13-42" fill="${c.body}"/>
<path d="M42 74Q35 38 42 13q6-5 43 30 24-8 50 0 36-35 43-30 8 23 0 61 18 23 8 47-12 30-76 30-63 0-75-30-10-24 7-47Z" fill="${c.fur}"/>
${c.patch ? '<path d="M136 43q35-34 42-30 8 23 0 61 6 8 9 17-26 4-39-14-12-18-12-34Z" fill="#eaa463" stroke="none"/><path d="M42 74Q35 38 42 13q6-5 34 21 0 24-13 35-10 9-26 12Z" fill="#6d5a56" stroke="none"/><path d="M42 74Q35 38 42 13q6-5 43 30 24-8 50 0 36-35 43-30 8 23 0 61 18 23 8 47-12 30-76 30-63 0-75-30-10-24 7-47Z" fill="none"/>' : `<path d="M91 42l5 17m14-18v19m18-17-5 16" stroke="${c.stripe}" stroke-width="5"/><path d="M46 87l14 3m-16 9 13 2m117-14-14 3m16 9-13 2" stroke="${c.stripe}" stroke-width="4"/>`}
<path d="m49 26 22 25-23 10Zm122 0-22 25 23 10Z" fill="#eaa29e" stroke="none"/>
<ellipse cx="110" cy="119" rx="35" ry="24" fill="${c.muzzle}" stroke="none"/>
${(EYES[mood] ?? EYES.open)(c)}
<path d="m104 109 6 5 6-5q-6-5-12 0Z" fill="#b86f67" stroke-width="2"/>
<path d="M110 114v4q-6 10-13 4m13-4q6 10 13 4" fill="none" stroke-width="2.7"/>
<ellipse cx="66" cy="114" rx="11" ry="5" fill="#eb9e93" stroke="none" opacity=".8"/><ellipse cx="154" cy="114" rx="11" ry="5" fill="#eb9e93" stroke="none" opacity=".8"/>
<path d="M32 111l20 4m-22 6 22 1m136-11-20 4m22 6-22 1" stroke-width="2"/>
<path d="M78 159q-10 17 10 19h44q20-2 10-19" fill="${c.muzzle}"/><path d="M92 170v7m8-7v7m20-7v7m8-7v7" stroke-width="2"/></g>
${WEAR[wear] ?? ''}`;
}
export const catSVG = (name, options) => `<svg viewBox="0 -4 220 190" aria-hidden="true" focusable="false">${catBody(name, options)}</svg>`;

// Objetos del cuarto, uno por meta. Cada uno ocupa 56×56 y se apoya en la base.
const DECOR = {
  plant: '<path d="M28 36q-2-22-16-24 0 18 16 24 0-26 14-32 4 22-14 32" fill="#8db58a"/><path d="M15 35h26l-4 20H19Z" fill="#d98b68"/>',
  mirror: '<path d="M28 42v10M15 54h26" fill="none"/><ellipse cx="28" cy="23" rx="17" ry="20" fill="#e9b7a4"/><ellipse cx="28" cy="23" rx="12" ry="15" fill="#e6f1f4"/><path d="M22 24l9-11" stroke="#fff" fill="none"/>',
  sneakers: '<path d="M5 34q8 4 14-6l18 13q14 1 14 11H5Z" fill="#9fc0cf"/><path d="M5 48h46v7H5Z" fill="#fff"/><path d="M21 34l5-4m1 9 5-4" fill="none"/>',
  books: '<path d="M8 14h11v41H8Z" fill="#d9705b"/><path d="M19 7h12v48H19Z" fill="#8db58a"/><path d="M33 17l11-3 8 39-11 2Z" fill="#a995c4"/><path d="M8 23h11M19 16h12" fill="none" stroke="#fff"/>',
  passport: '<path d="M12 10h30q4 0 4 4v37q0 4-4 4H12Z" fill="#5d7f9e"/><circle cx="29" cy="28" r="9" fill="none" stroke="#f3d58a"/><path d="M20 28h18M29 19q-6 9 0 18 6-9 0-18M21 46h16" fill="none" stroke="#f3d58a"/>',
  hanger: '<path d="M28 15q0-3 3-4 3-3 0-6-4-2-6 1" fill="none"/><path d="M28 14 8 25l5 8 5-3-4 25h28l-4-25 5 3 5-8Z" fill="#e8a0b4"/><path d="M20 38h16" stroke="#fff" fill="none"/>',
  diploma: '<path d="M28 8 52 19 28 30 4 19Z" fill="#6c5b7b"/><path d="M14 25v13q14 9 28 0V25" fill="#8c79a0"/><path d="M48 21v18" fill="none"/><circle cx="48" cy="42" r="3" fill="#f3c955"/><path d="M14 47h27v8H14Z" fill="#fff6e6"/>',
  laptop: '<path d="M10 20h36v26H10Z" fill="#5d5564"/><path d="M14 24h28v18H14Z" fill="#cfe5e4"/><path d="M18 38v-4m6 4v-8m6 8v-5m6 5V28" stroke="#d9705b" fill="none"/><path d="M4 47h48l-3 8H7Z" fill="#b9b2bd"/>',
  piggy: '<path d="M28 5 53 27h-6v28H9V27H3Z" fill="#f4d3a5"/><path d="M28 5 53 27H3Z" fill="#d9705b"/><path d="M23 38h11v17H23Z" fill="#a5705a"/><circle cx="28" cy="20" r="4" fill="#f3c955"/>',
  car: '<path d="M3 38q0-7 8-8l7-12h20l8 12q8 1 8 8v9H3Z" fill="#e0695c"/><path d="M17 29l5-7h6v7Zm15-7h5l4 7h-9Z" fill="#d9edf2"/><circle cx="15" cy="48" r="7" fill="#5d5058"/><circle cx="42" cy="48" r="7" fill="#5d5058"/>',
  heart: '<path d="M6 8h44v47H6Z" fill="#c99a72"/><path d="M12 14h32v35H12Z" fill="#fff6ea"/><path d="M28 42c-24-15-9-29 0-17 9-12 24 2 0 17Z" fill="#e06d80"/>',
  candle: '<path d="M28 6q9 10 0 16-9-6 0-16Z" fill="#f6c453"/><path d="M28 22v6" fill="none"/><path d="M17 28h22v22H17Z" fill="#fff1dc"/><path d="M11 50h34v5H11Z" fill="#a995c4"/>',
  globe: '<circle cx="28" cy="23" r="18" fill="#9ccbd8"/><path d="M17 14q9-8 14 0-1 8-8 8 1 8-4 9-9-7-2-17Zm21 8q8-2 7 4-3 9-9 9-4-8 2-13Z" fill="#8db58a"/><path d="M28 41v10M15 54h26" fill="none"/>',
};
export const DECOR_NAMES = { plant: 'una plantita', mirror: 'un espejo', sneakers: 'unos tenis', books: 'unos libros', passport: 'un pasaporte', hanger: 'un vestido', diploma: 'un birrete', laptop: 'un computador', piggy: 'una casita alcancía', car: 'un carrito', heart: 'un portarretrato', candle: 'una velita', globe: 'un globo terráqueo' };
const drawDecor = key => `<g stroke="#7a5749" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${DECOR[key] ?? DECOR.plant}</g>`;
export const decorSVG = key => `<svg viewBox="-2 -2 60 60" aria-hidden="true" focusable="false">${drawDecor(key)}</svg>`;

const SPOTS = { books: [28, 72], plant: [98, 72], diploma: [28, 162], candle: [98, 162], heart: [478, 72], globe: [546, 72], mirror: [478, 162], piggy: [546, 162], hanger: [168, 78], passport: [414, 88], car: [36, 326], sneakers: [118, 352], laptop: [532, 330] };
const SKY = {
  morning: ['#ffe3c2', '<circle cx="352" cy="80" r="18" fill="#fbbf66"/><path d="M256 128q14-22 34-8 18-18 34 8Z" fill="#fff8ee"/>'],
  afternoon: ['#bfe3ee', '<circle cx="350" cy="76" r="17" fill="#ffd873"/><path d="M262 92q14-20 32-6 17-15 30 6Z" fill="#fff"/>'],
  evening: ['#5c5a87', '<circle cx="348" cy="80" r="17" fill="#fdeebf"/><circle cx="341" cy="75" r="14" fill="#5c5a87"/><g fill="#fdeebf"><circle cx="272" cy="72" r="2.5"/><circle cx="298" cy="96" r="2"/><circle cx="286" cy="124" r="2.5"/><circle cx="322" cy="62" r="2"/><circle cx="362" cy="122" r="2"/></g>'],
};
export function roomSVG({ coat: name, wear, mood, moment, decor = [], size = 1, water = false }) {
  const [sky, extra] = SKY[moment], k = 0.92 + size * 0.07, x = 320 - 110 * k, y = 404 - 180 * k;
  const placed = decor.filter(d => SPOTS[d]).map(d => `<g transform="translate(${SPOTS[d].join(' ')})"><g class="decor">${drawDecor(d)}</g></g>`).join('');
  return `<svg viewBox="0 -44 640 484" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice">
<rect class="wall" y="-44" width="640" height="484"/><g class="wall-dots">${[60, 180, 300, 420, 540].map(a => [30, 130, 230].map(b => `<circle cx="${a + (b === 130 ? 50 : 0)}" cy="${b}" r="3"/>`).join('')).join('')}</g>
<rect class="floor" y="318" width="640" height="122"/><path class="skirting" d="M0 318h640"/>
<rect x="242" y="42" width="156" height="118" rx="16" fill="${sky}"/>${extra}<path d="M320 42v118M242 101h156" stroke="#fffaf2" stroke-width="5"/><rect x="242" y="42" width="156" height="118" rx="16" fill="none" stroke="#fffaf2" stroke-width="9"/><path d="M232 166h176" stroke="#d9b48f" stroke-width="9" stroke-linecap="round"/>
<g stroke="#d9b48f" stroke-width="9" stroke-linecap="round"><path d="M20 132h144M20 222h144M470 132h144M470 222h144"/></g>
<ellipse class="rug" cx="320" cy="398" rx="176" ry="32"/><ellipse class="rug-in" cx="320" cy="398" rx="150" ry="24"/>
${placed}
<g stroke="#7a5749" stroke-width="2"><path d="M438 400h62l-8 24h-46Z" fill="#a995c4"/><ellipse cx="469" cy="400" rx="31" ry="7" fill="${water ? '#a9dcea' : '#8d7aa8'}"/></g>
<g transform="translate(${x} ${y}) scale(${k})"><g class="cat">${catBody(name, { mood, wear })}</g></g></svg>`;
}
