// What lies on the tables of the fish market and in the small stalls of the two covered lanes, and the rows of stalls and hawkers of the bus stand: numbers for the market kit (market.lot.js), drawn by market.draw.js. Runs without a page.
// Seen: fish market: rows of steel and stone tables under blue plastic, fish in heaps, plastic chairs, coloured baskets and tubs, wet dark floor, women seated behind the tables; lanes: snack jars, bottle crates, eggs, a mobile phone stall, water cans, a tin milk can;
//   vegetables on the ground, blue plastic, crates and greens in bundles outside the south-west corner (film of 29 August 2025, 4:05 to 10:50, looked at 24 December 2026, survey/statebank/s11-films.jsonl). A nut seller at the corner of Maidan 3rd Cross Road (S1 heading 345, May 2025).
// ESTIMATED: which fish, which goods in which stall, how much of it, where each hawker stands. No brand, no price.
import { Lot, T, tone } from './market.lot.js';
import { heap, lay, piece, basketOf, tubOf, slices, crate, crateOf, bananas, garment, satchel, pile, betel, wares, can, coil, PLASTIC } from './market.goods.js';
import { balance, litter, wet } from './market.things.js';
import { stall, row } from './market.stalls.js';
import { road } from '../route/roads.js';
import { SELLERS, CORNER, NORTHEAST } from './statebank.fourth.data.js';
import { TABLES, STALLS, ROWS, NORTH, FRONT } from './statebank.stand.data.js';

const done = (lot, kind, seed, w, d, up = 0) => { if (up) for (const p of lot.people) p.up = up; return { kind, seed, w, d, list: lot.list, people: lot.people, bulbs: lot.bulbs, roofed: true, seen: 'film of 29 August 2025' }; };
const SHADE = ['#a8a49c', 0.62], FISH = ['bangude', 'bhutai', 'bangude', 'bhutai', 'manji', 'kane', 'redfish', 'yetti'];
/** Fish on one table of the market: front edge at the walk, 2.6 m long, 1.1 m deep, blue plastic at 0.82 m. */
export function fishtable(t, i) {
  const lot = new Lot(4100 + i * 13), r = lot.r, y = 0.823, W = 2.44, L = r.some(FISH, 4), n = r.int(3, 4), c = W / n, back = Math.sign(-t.z);
  lot.under(SHADE, () => {
    for (let q = 0; q < n; q++) { const X = -W / 2 + (q + 0.5) * c, g = L[q], v = r(); if (g === 'yetti') { tubOf(lot, g, X, y, -0.34, { w: 0.44, h: 0.12, c: r.pick(PLASTIC) }); continue; } if (v < 0.24) basketOf(lot, g, X, y, -0.32, { w: 0.46, h: 0.13, up: 0.12 }); else if (v < 0.5) { lot.put('box', X, y, -0.33, c * 0.9, 0.02, 0.5, '#ffffff', { t: T.ice, u: 0.3, g: 0.2 }); lay(lot, g, X - c * 0.42, X + c * 0.42, y + 0.022, -0.56, -0.1, 18); } else heap(lot, g, X, y, -0.34, c * 0.42, r.rr(0.07, 0.14), { Rz: 0.24, left: r.rr(0.5, 1) }); }
    if (r.maybe(0.6)) { const X = r.near(-0.1, 0.4); piece(lot, 'anjal', X, y, -0.76, { ry: r.maybe(0.5) ? 0.06 : 3.1 }); if (r.maybe(0.4)) slices(lot, X + (X > 0 ? -0.75 : 0.5), y, -0.72, 5); } else lay(lot, r.pick(['bangude', 'kane', 'manji']), -W * 0.36, W * 0.1, y, -0.92, -0.66, 10);
    lot.put('can', W / 2 - 0.24, y, -0.78, 0.34, 0.1, 0.34, '#8a6a4a', { t: T.wood, u: 2, b: [0.5, 1, 0, 0] }); lot.put('box', W / 2 - 0.22, y + 0.104, -0.76, 0.26, 0.004, 0.07, '#b0b5b8', { ry: 0.7, t: T.metal, u: 0.3, g: 0.22 }); // block and knife
    if (r.maybe(0.55)) balance(lot, -W / 2 + 0.3, 1.5, -0.8, r.near(0, 0.5));
  });
  // baskets, tubs and crates about the table: on the floor behind it, some at the front corner
  { const side = r.maybe(0.5) ? 1 : -1, g = r.pick(FISH.slice(0, 6)); lot.under(SHADE, () => { lot.in(side * r.rr(0.85, 1.1), 0, -1.5, 0, () => (r.maybe(0.5) ? tubOf(lot, g, 0, 0, 0, { w: 0.56, h: 0.24, c: r.pick(PLASTIC) }) : crateOf(lot, g, 0, 0, 0, { c: r.pick(['#2f6fb0', '#b5342c', '#d9b13a']) }))); if (r.maybe(0.6)) lot.in(-side * r.rr(0.95, 1.15), 0, -1.42, r.near(0, 0.3), () => { for (let q = 0, m = r.int(1, 3); q < m; q++) crate(lot, 0, q * 0.3, 0, r.pick(['#2f6fb0', '#b5342c', '#d9b13a', '#3f8f5c'])); }); if (r.maybe(0.45)) lot.in(side * r.rr(1, 1.2), 0, 0.28, 0, () => (r.maybe(0.5) ? basketOf(lot, g, 0, 0, 0, { w: 0.5, h: 0.22 }) : tubOf(lot, 'yetti', 0, 0, 0, { w: 0.5, h: 0.2, c: r.pick(PLASTIC) }))); if (r.maybe(0.5)) lot.in(-side * 0.5, 0, -0.55, 0, () => wares(lot, 'bucket', 0, 0, 0, 1)); }); }
  wet(lot, r.near(0, 0.5), 0.35, 1.9, 1.3, 0.85); wet(lot, r.near(0, 0.6), -1.5, 1.7, 1.2, 0.8); for (let q = 0; q < 2; q++) wet(lot, r.near(0, 1), r.rr(0.9, 2.4), r.rr(1, 2.2), r.rr(0.8, 1.6), r.rr(0.6, 0.95)); if (r.maybe(0.5)) litter(lot, r.near(0, 0.9), 0.2, 0.55, 'scraps'); // water runs to the drains
  if (t.chair !== null) lot.person('seller', 'sit', -back * t.chair, -1.56, r.near(0, 0.25), 0.45); else lot.person('seller', 'stand', r.near(0, 0.6), -1.45, r.near(0, 0.3));
  for (let q = 0, m = r.pick([0, 0, 1, 1, 2]); q < m; q++) lot.person('buyer', r.pick(['stand', 'stand', 'talk']), -0.6 + q * 1.1 + r.near(0, 0.3), 0.42 + r() * 0.2, Math.PI + r.near(0, 0.5));
  return done(lot, 'fishtable', i, 2.6, 1.1);
}
const JAR = ['#d9a441', '#c9622a', '#8a4a2a', '#e6d9b0', '#b5342c', '#7a8f3a', '#e0b050'], CAP = ['#b5262a', '#1f4f9c', '#d8a01c', '#2f8a4c'], DRINK = ['#7a2a1e', '#d8691e', '#2f7a3a', '#c9d6d8', '#3a2320'];
/** Goods of one stall of the lanes: on its counter and its three shelves (statebank.stand.market.js, lanes()). */
export function lanegoods(s, i) {
  const lot = new Lot(5200 + i * 17), r = lot.r, x0 = -s.w / 2, y0 = s.plinth, a = x0 + 0.14, b = x0 + s.w * 0.62 + 0.06, C = y0 + 0.817, shelf = [0.78, 1.28, 1.75].filter((v) => y0 + v - 0.03 < s.roof - 0.35).map((v) => y0 + v), zb = -s.d + 0.27;
  const line = (p, q, step, f) => { for (let x = p + step / 2, j = 0; x < q; x += step, j++) f(x + r.near(0, step * 0.06), j); }, boards = (step, f, miss = 0.12) => shelf.forEach((y, j) => line(x0 + 0.12, x0 + s.w - 0.12, step, (x) => { if (!r.maybe(miss)) f(x, y, j); }));
  const jar = (x, y, z, w, h) => { can(lot, x, y, z, w, h, tone(r, r.pick(JAR), 0.12), { shoulder: 0.86, neck: 0.72, cap: r.pick(CAP), g: 0.25 }); }, bottle = (x, y, z) => can(lot, x, y, z, 0.075, 0.26, r.pick(DRINK), { shoulder: 0.6, neck: 0.34, cap: r.pick(CAP), g: 0.2 }), box = (x, y, z, w, h, d, c) => lot.put('box', x, y, z, w, h, d, tone(r, c || r.pick(['#d9d4c6', '#b5342c', '#2f6fb0', '#d9b13a', '#3f8f5c', '#7a5a8a']), 0.12), { t: T.carton, u: 0.4, g: 0.7, ry: r.near(0, 0.05) });
  const packets = (n) => lot.level(1, () => line(a, b, (b - a) / n, (x) => { for (let q = 0; q < 5; q++) lot.put('box', x, s.roof - 0.62 - q * 0.15, -0.2, 0.11, 0.14, 0.02, tone(r, r.pick(['#d9b13a', '#b5342c', '#2f8a4c', '#e08a2a', '#2f6fb0']), 0.12), { ry: r.near(0, 0.25), t: T.plain, g: 0.35 }); })); // strips of small bags hung from the roof edge
  const SELL = {
    snacks() { line(a, b, 0.19, (x) => jar(x, C, -0.36, 0.16, r.rr(0.2, 0.26))); line(a, b, 0.24, (x) => jar(x, C, -0.6, 0.2, 0.3)); boards(0.2, (x, y, j) => (j ? jar(x, y, zb, 0.17, 0.26) : bottle(x, y, zb))); packets(4); },
    tea() { line(a, b - 0.5, 0.17, (x) => jar(x, C, -0.34, 0.14, 0.2)); lot.put('can', b - 0.24, C, -0.5, 0.36, 0.3, 0.36, '#c4c8ca', { t: T.metal, u: 1, b: [0.86, 0.8, 0, 0], g: 0.25 }); boards(0.2, (x, y, j) => (j === 1 ? jar(x, y, zb, 0.16, 0.24) : bottle(x, y, zb))); lot.put('can', b + 0.34, y0, -0.5, 0.34, 0.5, 0.34, '#b9bcb8', { t: T.metal, u: 1, b: [0.62, 0.5, 0, 0], g: 0.3 }); /* tin milk can */ packets(2); },
    mobile() { line(a, b, 0.1, (x) => box(x, C, -0.4, 0.085, 0.02, 0.16, r.pick(['#1b1c20', '#2a2d33', '#e4e4e4', '#23407f']))); boards(0.13, (x, y) => box(x, y, zb, 0.1, r.rr(0.16, 0.2), 0.05)); lot.level(1, () => lot.put('box', x0 + s.w * 0.5, s.roof - 1.15, -s.d + 0.1, s.w * 0.7, 0.5, 0.02, '#e2e2dc', { t: T.plain })); line(a, b, 0.12, (x) => { for (let q = 0; q < 4; q++) box(x, s.roof - 0.62 - q * 0.2, -0.2, 0.09, 0.17, 0.012, r.pick(['#2a2d33', '#7a2a4a', '#2f6fb0', '#c9ccca'])); }); },
    household() { line(a, b, 0.42, (x) => wares(lot, r.pick(['basin', 'mug', 'pot']), x, C, -0.5, r.int(2, 5))); boards(0.36, (x, y) => wares(lot, r.pick(['mug', 'pot', 'mug']), x, y, zb, r.int(1, 2))); lot.level(1, () => { for (let q = 0; q < 3; q++) wares(lot, 'bucket', x0 + s.w - 0.26 - q * 0.02, y0, -0.72, 1); }); },
    eggs() { for (let q = 0; q < 3; q++) { const x = a + 0.18 + q * 0.36, m = r.int(4, 9); if (x > b) break; lot.level(1, () => lot.put('box', x, C, -0.5, 0.3, m * 0.045, 0.3, '#8f8a7c', { t: T.carton, u: 0.3 })); for (let p = 0; p < 30; p++) lot.put('ball', x - 0.12 + (p % 5) * 0.06, C + m * 0.045 + 0.012, -0.62 + Math.floor(p / 5) * 0.05, 0.021, 0.027, 0.021, tone(r, '#e6dccb', 0.06), { g: 0.5 }); } boards(0.34, (x, y) => box(x, y, zb, 0.3, 0.2, 0.28, '#a89a80'), 0.4); },
    clothes() { line(a, b, 0.34, (x) => pile(lot, x, C, -0.52, { d: 0.42 })); boards(0.32, (x, y) => pile(lot, x, y, zb, { d: 0.3, h: r.rr(0.12, 0.3) })); lot.level(1, () => line(x0 + 0.2, x0 + s.w - 0.1, 0.5, (x) => garment(lot, r.pick(['shirt', 'kurta', 'frock']), x, s.roof - 0.44, -0.2, { k: 0.8 }))); },
    fruit() { line(a, b, 0.54, (x) => crateOf(lot, r.pick(['orange', 'apple', 'sweetlime', 'guava', 'pomegranate']), x, C, -0.5, {})); bananas(lot, r.pick(['yelakki', 'pachbale', 'nendra']), x0 + s.w * 0.5, s.roof - 0.5, -0.24, { hang: true }); boards(0.55, (x, y) => crateOf(lot, r.pick(['orange', 'apple', 'sweetlime']), x, y, zb, { h: 0.2 }), 0.5); },
    bags() { boards(0.34, (x, y) => satchel(lot, x, y, zb, { hang: false }), 0.2); line(a, b, 0.36, (x) => satchel(lot, x, C, -0.5, { hang: false })); lot.level(1, () => line(x0 + 0.2, x0 + s.w - 0.1, 0.34, (x) => satchel(lot, x, s.roof - 0.5, -0.2, { hang: true }))); },
    stationery() { line(a, b, 0.24, (x) => box(x, C, -0.5, 0.2, r.rr(0.06, 0.2), 0.27, r.pick(['#e6e2d6', '#2f6fb0', '#b5342c', '#d9b13a']))); boards(0.2, (x, y) => box(x, y, zb, 0.16, r.rr(0.18, 0.3), 0.22)); },
    betel() { betel(lot, a + 0.3, C, -0.5); coil(lot, 'jasmine', b - 0.2, C, -0.5); line(a + 0.6, b - 0.35, 0.17, (x) => jar(x, C, -0.4, 0.13, 0.17)); boards(0.18, (x, y) => jar(x, y, zb, 0.15, 0.24)); packets(3); },
  };
  lot.under(SHADE, () => SELL[s.kind]?.()); if (r.maybe(0.3)) wet(lot, r.near(0, 0.8), r.rr(0.7, 1.4), r.rr(1, 1.8), r.rr(0.8, 1.5), r.rr(0.6, 0.95)); const seat = s.kind !== 'clothes' && r.maybe(0.3);
  lot.person('seller', seat ? 'sit' : 'stand', r.near(x0 + s.w * 0.36, 0.15), Math.max(-1.02, -s.d + 0.62), r.near(0, 0.4), 0.45); if (r.maybe(0.42)) lot.person('buyer', r.pick(['stand', 'phone', 'talk']), r.near(0, 0.6), 0.42, Math.PI + r.near(0, 0.6)); lot.people.forEach((p) => { p.up = p.kind === 'seller' ? y0 : 0; });
  return { ...done(lot, 'lanegoods', i, s.w, s.d), people: lot.people };
}
const yaw = (face) => Math.PI - face * Math.PI / 180;
/** Rows of finished stalls: along the fence of the maidan yard, vegetables on the ground outside the south-west corner of the fish market. */
const KIND = { 'bunder south': [['clothestable', 'clothesrail', 'clothestable', 'bags', 'plastic', 'shoes'], 6301] };
/** Everything that needs no floor of its own: [{ stall, e, n, yaw }]. */
export const rows = () => [
  ...ROWS.flatMap((q) => row(KIND[q.id][0], KIND[q.id][1], { R: road(q.road), side: q.side, from: q.from, to: q.to, off: q.off }, { depth: q.depth, walk: q.walk, gap: [0.2, 1.4], miss: 0.08, ...(typeof q.roof === 'string' ? { roof: q.roof } : {}) })),
  ...FRONT.sellers.map(([kind, e, n, face], i) => ({ stall: stall(kind, 6325 + i, { roof: false }), e, n, yaw: yaw(face) })), // before the bus stand, under the umbrellas of statebank.stand.front.js
  ...SELLERS.flatMap(([kinds, seed, from, to, side, off, o]) => row(kinds, seed, { R: road('sb-cross4'), side, from, to, off }, { walk: 0.4, ...o })), // 4th Cross Road
  ...CORNER.stalls.map(([kind, seed, e, n]) => ({ stall: stall(kind, seed, { roof: 'umbrella', brolly: CORNER.brolly, w: 2.1, d: 1.5 }), e, n, yaw: yaw(CORNER.face) })), // the corner of 4th Cross Road (S3)
  ...NORTH.cloth.map(([kind, seed, s, off, c]) => { const R = road('sb-bunder'), [e, n] = R.at(s, R.widthAt(s)[1] + off); return { stall: stall(kind, seed, { roof: 'umbrella', brolly: [c], w: 2.3, d: 1.6 }), e, n, yaw: yaw(150) }; }), // W16 heading 330
  ...NORTHEAST.map(([kind, seed, e, n, face, c]) => ({ stall: stall(kind, seed, { roof: 'umbrella', brolly: [c], w: 2, d: 1.45 }), e, n, yaw: yaw(face) })), // the other side of the circle (S3 heading 350)
  { stall: stall('nuts', 6341, { roof: 'umbrella', brolly: [['#4a62b0', '#d9c64a']] }), e: -834.2, n: -1308.2, yaw: yaw(156) }, // nut seller at the corner (S1)
  ...[['vegground', -889.4], ['greens', -886.3], ['vegcrates', -883.2], ['vegground', -879.9], ['greens', -876.9]].map(([kind, e], i) => ({ stall: stall(kind, 6350 + i, { roof: i % 2 ? false : undefined }), e, n: -1444.6 - i * 0.1, yaw: yaw(184 + (i * 7) % 5) })),
];
/** Tables of the fish market with fish on them; H = halls() of statebank.stand.kit.js. up: floor of that hall. */
export const fishrows = (H) => TABLES.map((t, i) => ({ t, i })).filter(({ t }) => t.used).map(({ t, i }) => { const z = -t.z, back = Math.sign(z), [e, n] = H.at(t.hall * H.w + t.x + 0.35, z - back * 0.55); return { stall: fishtable(t, i), e, n, yaw: H.yaw + (back > 0 ? Math.PI : 0), up: H.floor[t.hall] }; });
export const lanerows = () => STALLS.map((s, i) => ({ s, i })).filter(({ s }) => s.kind !== 'closed').map(({ s, i }) => ({ stall: lanegoods(s, i), e: s.e, n: s.n, yaw: yaw(s.face) }));
