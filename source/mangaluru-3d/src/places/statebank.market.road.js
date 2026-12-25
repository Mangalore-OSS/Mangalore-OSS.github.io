// What stands, lies and moves on Market Road itself, between the stalls along the new block and the shops opposite. Numbers only; drawn by statebank.market.stalls.js (goods, people), statebank.market.movers.js (what moves) and src/traffic.js (what is parked).
// SEEN in the film of 17 October 2026 (survey/statebank/s12-market-goods.jsonl, s9-market-now.jsonl): goods on about 3 of 10 m at the left, two-wheelers parked on about 2 m at the right, about 5 m free and shared by walkers and vehicles; auto rickshaws standing opposite the block (2:45 to 3:40); a yellow three-wheeled goods carrier (4:40); a push-cart with maize by the ochre corner house (6:00); a porter with a white sack of about 1.2 m on his back (7:50); paper, leaves and squashed vegetables on the road (3:40); the asphalt north-east of the plot badly broken along the middle (6:40 to 7:00).
// ESTIMATED: which two-wheeler, cart, sack or lorry stands at which metre, how many there are, what the lorries carry, every single stain, and all speeds.
import { PARKED } from './clocktower.rows.js';
const r1 = (v) => +v.toFixed(2);
import { TWOS as CROSSING, MARKS as CROSSED } from './statebank.market.ghs.js';
import { TWOS2, MARKS2 } from './statebank.market.upper.js';

/** Middle line of Market Road (`sb-market` in statebank.data.js) from the corner of Bibi Alabi Road to the bend before KS Rao Road. scripts and docs may compare the two. */
export const LINE = [[-698.6, -1111], [-686.9, -1108.2], [-666.6, -1098], [-644.7, -1083.4], [-630.2, -1070.3], [-617.3, -1055.8], [-605.7, -1041.8], [-588.2, -1024.5], [-576.6, -1011.4], [-562, -993.9], [-547.5, -976.4], [-533.3, -960.6], [-515.9, -940.9], [-496, -922], [-478, -908.9]];
/** s metres along the road, x metres to the right of its middle: [e, n, compass degrees along the road]. */
export function mr(s, x = 0) {
  let i = 1, d = 0; for (; i < LINE.length - 1; i++) { const l = Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]); if (s <= d + l) break; d += l; }
  const dir = (k) => { const a = LINE[Math.max(0, k - 1)], b = LINE[Math.min(LINE.length - 1, k)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, [a, b] = [LINE[i - 1], LINE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = (s - d) / L;
  const at = (k) => { const p = k > 1 ? dir(k - 1) : dir(k), q = dir(k); return [p[0] + q[0], p[1] + q[1]]; }, u = at(i), v = i < LINE.length - 1 ? at(i + 1) : dir(i).map((q) => q * 2), k = Math.max(0, Math.min(1, t)), w = [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], l = Math.hypot(...w);
  return [r1(a[0] + (b[0] - a[0]) * t + w[1] / l * x), r1(a[1] + (b[1] - a[1]) * t - w[0] / l * x), Math.round(Math.atan2(w[0], w[1]) * 1800 / Math.PI) / 10];
}
/** Always the same dice for the same thing. */
const die = (a, b = 0) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }, wide = (a, b, lo, hi) => lo + (hi - lo) * die(a, b), pick = (l, a, b) => l[Math.floor(die(a, b) * l.length) % l.length];

// ---- what is parked: [kind, e, n, compass degrees, extras], drawn by src/traffic.js --------------------------------------------------------------------
/** Two-wheelers nose to the shops, side by side: [from, to, metres from the middle of the road to the middle of the two-wheeler]. Right side: positive. */
const ROWS = [[18.5, 27, 6.35], [33.5, 43.4, 6.2], [49, 58.6, 6.15], [69, 79.6, 5.95], [89.6, 94.2, 6], [101.4, 104.6, 6.1], [132.8, 141, 4.93], [147.6, 152, 4.93], [157.8, 168.4, 4.93], [173.6, 184, 4.93], [198.6, 211, 4.93], [221.8, 227.4, 4.93], [230.6, 232.4, 4.93], [247, 256.6, 4.93], [260.4, 272, 4.93], [224.6, 233.4, -6.35], [241.6, 248.6, -5.45], [262.6, 268, -5.4]];
/** Two-wheelers before the shops, drawn by statebank.market.rows.js. */
export const twos = [...ROWS.flatMap(([a, b, x], j) => { const o = []; for (let s = a, i = 0; s < b; i++, s += wide(i, j, 0.78, 1.02) + (die(i, j + 40) < 0.07 ? 0.9 : 0)) { const [e, n, h] = mr(s, x + (die(i, j + 50) - 0.5) * 0.36), slant = 72 + die(i, j + 60) * 26; o.push([die(i, j + 70) < 0.46 ? 'scooter' : 'bike', e, n, Math.round(h + Math.sign(x) * (die(i, j + 80) < 0.08 ? slant - 180 : slant))]); } return o; }), ...PARKED];
/** Central Market Road, before the sweets corner and across from it (pictures of May 2025; IAM4GPvfykDLW8AR_KjtXA, heading 78). The row before the long house is in clocktower.rows.js. */
twos.push(...[[-686.6, -1131.6, 88], [-686.8, -1130.4, 79], [-687, -1126.6, 91], [-687.2, -1122.9, 84], [-680.2, -1111.6, 158], [-681.6, -1112, 150], [-683, -1112.3, 161], [-684.6, -1112.8, 149], [-686.2, -1113.6, 138], [-687.4, -1115, 118], [-688, -1116.6, 104], [-688.1, -1118.2, 94], [-704.2, -1105, 285], [-704.5, -1103.6, 292], [-705.4, -1101.5, 282], [-705.9, -1099.8, 290]].map(([e, n, h], i) => [die(i, 91) < 0.7 ? 'scooter' : 'bike', e, n, h]));
twos.push(...TWOS2, ...CROSSING);
/** kind, s, x, turned against the way of the road, extras. Traffic keeps left: on the right side the nose looks back down the road. */
const V = (kind, s, x, turn, o) => { const [e, n, h] = mr(s, x); return [kind, e, n, Math.round(h + turn), ...(o ? [o] : [])]; };
export const parked = [
  ['auto', -700.6, -1102.4, 150, { color: '#1f2322' }], // black auto before the low row (view north-west from (-689.5, -1106.5), May 2025)
  V('auto', 29.2, 6.3, 82, { color: '#e2b52c' }), V('auto', 31.1, 6.3, 95, { color: '#e2b52c' }), // auto rickshaws opposite the block (2:45 to 3:40)
  V('ape', 46.6, 4.3, 184, { color: '#e2b52c', v: { load: 'tan' } }), V('ace', 143.6, 3.95, 181, { color: '#d9dbdb', v: { load: 'wood' } }), V('ape', 188.6, 4, 177, { color: '#3f6fa8', v: { load: 'tan' } }), V('ace', 242, 3.5, 183, { color: '#c98a2e', v: { load: 'wood' } }), // unloading before the shops
  V('truck', 142.3, -4.5, 2, { color: '#c98a2e' }), V('ape', 178.6, -4.3, -4, { color: '#e2b52c', v: { load: 'tan' } }), // the gap between the last stall and the banana carts
  V('auto', 206, -3.9, 3, { color: '#e2b52c' }), V('auto', 209.4, -3.9, -2, { color: '#e2b52c' }), // before the red sheet of the closed plot
];

// ---- goods out on the road, the same form as STALLS in statebank.market.data.js -----------------------------------------------------------------------------
const out = (side, x, s, w, d, sells, make, o = {}) => ({ row: side < 0 ? 'road left' : 'road right', on: ['sb-market', side, 0], x, s, w, d, sells, make: [make].flat(), o, basis: 'estimated' });
const RUST = { c: '#7d4a32', band: '#5f3a2a' };
/** x = metres from the middle of the road to the front of the goods. */
export const OUT = [
  out(1, 4.35, 81, 2.2, 1.75, 'custard apples', 'barrow', { goods: ['custard', 'custard', 'custard'], c: '#2f6fb0' }),
  out(1, 3.9, 153.2, 2.2, 1.75, 'limes and apples', 'barrow', { goods: ['lime', 'apple', 'lime'], c: '#2f6fb0' }), out(1, 3.9, 169.8, 2.2, 1.75, 'ginger and garlic', 'barrow', { goods: ['garlic', 'ginger', 'garlic'], cover: 'green', ...RUST }),
  { ...out(1, 3.7, 192.8, 3, 2.2, 'fruit under an umbrella', 'fruitcart', { roof: 'umbrella' }), basis: 'seen' }, // M2, heading 230
  out(1, 3.9, 212.6, 2.4, 1.8, 'onions in sacks', 'onions', { roof: 'none' }), out(1, 4, 257.8, 2, 1.7, 'greens', 'barrow', { goods: ['leaves'], ...RUST }),
  { ...out(-1, 3.6, 236.6, 2.2, 1.75, 'maize cobs and husks', 'barrow', { goods: ['cobs'], ...RUST }), basis: 'seen' }, // 6:00, by the ochre corner house
];
/** What was carried in and stands about: sacks, empty crates, closed handcarts: [side, x of the front, s, w, d, kind]. Behind the stalls (large x at the left) their stores, against the shops at the right what was just unloaded. */
const STORE = [[23, 'cratestack'], [27, 'sackpile'], [33.6, 'cratestack'], [40, 'sackpile'], [48, 'cratestack'], [53.4, 'rubbish'], [58.4, 'sackpile'], [63.8, 'cratestack'], [68, 'cratestack'], [75, 'sackpile'], [82.4, 'cratestack'], [88.6, 'sackpile'], [93.6, 'cratestack'], [99, 'cratestack'], [107.4, 'sackpile'], [114.6, 'cratestack'], [120, 'rubbish'], [126.6, 'cratestack'], [132, 'sackpile'], [150, 'cratestack'], [156.6, 'sackpile'], [165, 'cratestack'], [174, 'cratestack']];
const KNOWN = [
  ...STORE.map(([s, k], i) => [-1, wide(i, 5, 7, 7.7), s, wide(i, 6, 1.6, 2.4), 0.7, k]), ...STORE.filter((_, i) => i % 2 === 0 && _[0] < 100).map(([s, k], i) => [-1, wide(i, 7, 8.2, 8.6), s + 2.6, wide(i, 8, 1.6, 2.6), 0.8, i % 3 ? 'cratestack' : 'sackpile']),
  [1, 5.45, 45, 1.6, 0.8, 'sackpile'], [1, 3.1, 49.4, 1.2, 0.7, 'sackpile'], [1, 4.6, 98.6, 1.6, 0.6, 'cratestack'], [1, 2.95, 146.4, 1.6, 0.7, 'sackpile'], [1, 4.6, 155.8, 1.1, 0.6, 'cratestack'], [1, 4.6, 185.4, 1.6, 0.8, 'sackpile'], [1, 4.3, 228.4, 1.3, 0.6, 'cratestack'], [1, 4.4, 245.2, 1.2, 0.8, 'sackpile'],
  [-1, 3.4, 137.4, 1.6, 0.9, 'sackpile'], [-1, 5.2, 137.6, 1.6, 0.8, 'sackpile'], [-1, 3.2, 146.8, 1.6, 0.7, 'cratestack'], [-1, 3.1, 181.6, 1.6, 0.8, 'sackpile'], [-1, 4, 186, 2.4, 0.7, 'cratestack'], [-1, 4.4, 191, 1.4, 0.8, 'rubbish'], [-1, 4.2, 200.4, 1.6, 0.8, 'rubbish'],
];
// against the green net behind the stalls: empty crates, sacks, rubbish (2:45 to 3:40 crates seen, places ESTIMATED); left out where something stands already
const AT_NET = Array.from({ length: 22 }, (_, i) => { const s = 11 + i * 7.4, k = ['cratestack', 'cratestack', 'sackpile', 'rubbish', 'cratestack', 'cratestack', 'rubbish'][i % 7]; return s > 136 ? null : [-1, r1(6.4 - s * 0.0085 + wide(i, 61, 1.9, 2.7)), r1(s + wide(i, 62, 0, 2.4)), r1(wide(i, 63, 1.4, 3)), k === 'cratestack' ? 0.9 : 0.8, k]; }).filter(Boolean).filter(([, x, s, w, d]) => !KNOWN.some((q) => q[0] < 0 && q[2] < s + w + 0.2 && q[2] + q[3] > s - 0.2 && q[1] < x + d + 0.2 && q[1] + q[4] > x - 0.2));
export const ABOUT = [...KNOWN, ...AT_NET];

// ---- people -----------------------------------------------------------------------------------------------------------------------------------------
/** Those who walk: [road, from, to, x of the middle of their strip, how wide, how many]. */
export const WALKING = [[-2.55, 14, 214, 1.5, 24], [0.4, 10, 286, 2.2, 22], [3.1, 16, 280, 1.3, 18]].map(([x, from, to, width, count]) => ({ road: 'sb-market', x, from, to, width, count }));
/** Those who stand about in twos and threes: [s, x, how many]. */
export const GROUPS = [[21, 4.6, 2], [37.4, 4.4, 2], [53.4, 4.5, 3], [72.6, 4.3, 2], [92, 4.2, 2], [103, 3.9, 3], [110.6, 5.4, 2], [121, 6, 3], [136.4, 3.45, 2], [150, 3.35, 2], [161, 3.45, 2], [176, 3.55, 3], [197.4, 3.55, 2], [203.6, 3.55, 2], [220.4, 3.45, 2], [233.4, 3.55, 2], [250.6, 3.45, 2], [265, 3.45, 2], [139.8, -2.6, 2], [184.4, -3, 2], [212, -3.4, 2], [246, -4, 2]];

// ---- what moves --------------------------------------------------------------------------------------------------------------------------------------------
/** The way of those who ride and push through the crowd: up the road left of its middle, down it on the other side, turning at both ends. [from, to, x going up, x coming back] */
export const RING = [11, 290, -0.95, 1.75];
/** kind, where on the ring they begin (share of its length), metres a second, extras for src/vehicle. `cart`: a handcart with somebody pushing it; `porter`: somebody with a sack of 1.2 m on the back (7:50). */
export const MOVERS = [
  ['scooter', 0.02, 2.3, { v: { rider: true, helmet: '#d0d0cc' } }], ['bike', 0.1, 2.4, { v: { rider: true, pillion: true } }], ['auto', 0.17, 2.1, { v: { back: 1 } }], ['cart', 0.23, 0.85, { load: 'crates' }], ['bike', 0.3, 2.5, { v: { rider: true, helmet: '#1c1d21' } }], ['scooter', 0.36, 2.2, { v: { rider: true, woman: true, helmet: '#26334d' } }], ['ape', 0.43, 1.9, { v: { load: 'tan' } }],
  ['bike', 0.53, 2.3, { v: { rider: true, bare: true } }], ['scooter', 0.6, 2.4, { v: { rider: true, pillion: true, helmet: '#1c1d21' } }], ['cart', 0.67, 0.8, { load: 'sacks' }], ['auto', 0.75, 2, { v: { back: 1 } }], ['bike', 0.81, 2.4, { v: { rider: true, helmet: '#8c1b1b' } }], ['scooter', 0.9, 2.2, { v: { rider: true, helmet: '#d0d0cc' } }], ['ace', 0.96, 1.7, { v: { load: 'wood' } }],
];
/** Porters go to and fro between a lorry and the shops: [from [s, x], to [s, x]]; loaded on the way there, empty on the way back. */
export const PORTERS = [[[139.6, -2.6], [98, -2.3]], [[146.4, 2.8], [166, 3]], [[49.6, 2.9], [84, 3]], [[186, 2.8], [214, 2.7]]];

// ---- marks on the ground: k, pts, w as in src/route/ground.js -------------------------------------------------------------------------------------------------------
const WET = '30,29,28', PULP = '52,44,34', MUD = '96,82,66', at = (s, x) => mr(s, x).slice(0, 2), along = (a, b, x, k = 0.35, j = 0) => { const P = []; for (let s = a, i = 0; s <= b; s += 3, i++) P.push(at(s, x + (die(i, j) - 0.5) * 2 * k)); return P; };
const blotch = (s, x, l, w, j) => Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283; return at(s + Math.cos(a) * l * wide(i, j, 0.7, 1.1), x + Math.sin(a) * w * wide(i, j + 1, 0.7, 1.1)); });
/** Central Market Road, s metres from its south end and x metres to the right of its middle, going north: the middle line of `sb-central` in statebank.data.js. */
const central = (s, x) => { const L = [[-677.6, -1228], [-678.6, -1206], [-680.4, -1184], [-684.6, -1163], [-692, -1136], [-698.6, -1111]]; let i = 1, l = 0; for (; ; i++) { l = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s <= l || i === L.length - 1) break; s -= l; } const way = (j) => { const a = L[Math.max(0, j - 1)], b = L[Math.min(L.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, t = s / l, [p, q] = [way(i - 1), way(i)], u = [0, 1].map((k) => p[k] + (q[k] - p[k]) * t); return [0, 1].map((k) => Math.round((L[i - 1][k] + (L[i][k] - L[i - 1][k]) * t + x * (k ? -u[0] : u[1])) * 100) / 100); };
/** A darker or paler place without an outline: short soft strokes laid beside and over each other, l metres along the road and w across to either side, thinner towards its ends. */
const soft = (s, x, l, w, j, c) => { const n = Math.max(3, Math.round(w * 2 / 0.34)); return Array.from({ length: n }, (_, i) => { const q = (i + 0.5) / n * 2 - 1, L = l * Math.sqrt(1 - q * q * 0.8), S = s + wide(i, j + 90, -0.3, 0.3) * l, X = x + q * w; return { k: 'stain', w: wide(i, j + 91, 0.3, 0.55), c, pts: [at(S - L * wide(i, j + 92, 0.6, 1.1), X + wide(i, j + 93, -0.2, 0.2)), at(S, X + wide(i, j + 94, -0.2, 0.2)), at(S + L * wide(i, j + 95, 0.6, 1.1), X + wide(i, j + 96, -0.2, 0.2))] }; }); };
export const marks = [
  ...MARKS2, ...CROSSED,
  // before the stalls: a wet dark band, trodden pulp and earth on it, darker where the baskets drip; silt behind them
  ...[[12, 136], [149, 178]].flatMap(([a, b], i) => [{ k: 'stain', w: 1, c: WET, pts: along(a, b, -3.1, 0.3, i) }, { k: 'stain', w: 0.8, c: WET, pts: along(a, b, -2.9, 0.7, i + 80) }, { k: 'stain', w: 0.5, c: PULP, pts: along(a, b, -2.7, 0.6, i + 90) }, { k: 'stain', w: 0.7, c: PULP, pts: along(a, b, -2.5, 0.5, i + 3) }, { k: 'silt', w: 1.4, c: MUD, pts: along(a, b, -5.9, 0.6, i + 6) }]),
  ...Array.from({ length: 22 }, (_, i) => ({ k: 'stain', w: wide(i, 11, 0.35, 0.8), c: i % 3 ? WET : PULP, pts: [at(14 + i * 7.4, wide(i, 12, -3.2, -2)), at(15 + i * 7.4 + wide(i, 13, 0.6, 2.4), wide(i, 14, -2.4, 0.2))] })), // water that runs from the stalls to the middle
  // puddles where the road has sunk and where melting ice and washing water run: small, dark, sharp-edged by three layers over each other
  ...Array.from({ length: 46 }, (_, i) => { const s = 13 + i * 5.7, left = i % 3 !== 2, x = left ? wide(i, 15, -3.3, -1.2) : wide(i, 16, 2.6, 4); return s > 104 && s < 130 && !left ? null : [0.62, 0.45, 0.3].map((w) => ({ k: 'stain', w: w * wide(i, 17, 0.8, 1.5), c: i % 5 ? '20,20,21' : '46,36,26', pts: [at(s, x), at(s + wide(i, 18, 0.5, 1.9), x + wide(i, 19, -0.4, 0.4))] })); }).filter(Boolean).flat(),
  // before the shops: oil under the parked two-wheelers, a wet strip where the floors are washed out, silt along the edge
  { k: 'silt', w: 0.8, c: MUD, pts: along(16, 104, 5.8, 0.3, 21) }, { k: 'silt', w: 0.8, c: MUD, pts: along(132, 274, 5.1, 0.3, 22) }, { k: 'stain', w: 0.6, c: WET, pts: along(18, 104, 4.4, 0.6, 23) }, { k: 'stain', w: 0.6, c: WET, pts: along(132, 274, 3.9, 0.6, 24) },
  ...Array.from({ length: 34 }, (_, i) => { const s = 19 + i * 7.6; return s > 105 && s < 131 ? null : { k: 'stain', w: wide(i, 31, 0.2, 0.42), c: '22,20,20', pts: [at(s, s < 106 ? 5.6 : 4.7), at(s + wide(i, 32, 0.3, 1.2), (s < 106 ? 5.6 : 4.7) + wide(i, 33, -0.5, 0.4))] }; }).filter(Boolean),
  // the edge drain before the shops, open slots across the road by the corner
  { k: 'drain', w: 0.16, pts: along(18, 102, 7.15, 0, 0) }, { k: 'drain', w: 0.16, pts: along(133, 189, 6.35, 0, 0) }, { k: 'drain', w: 0.16, pts: along(199, 272, 6.35, 0, 0) },
  // mended places: worn, their edges run out into the road, no straight side. ESTIMATED
  ...[[34, -0.6, 2.2, 0.6], [57, 1.4, 1.3, 0.9], [78, -1.4, 2.6, 0.5], [104.6, 0.8, 1.2, 1.1], [128, -0.2, 2.2, 0.7], [156, 1.2, 1.5, 0.6], [181, -0.8, 1.9, 0.8], [205, 0.6, 1.2, 0.7]].flatMap(([s, x, l, w], i) => soft(s, x, l, w, i, i % 3 ? '46,43,41' : '96,90,82')), ...soft(117, 0, 0.6, 4.6, 9, '48,46,45'),
  ...[[41, -2, 3], [66, 0.6, 4], [89, 2, 3], [119, -1.6, 5], [147, 0.4, 4], [171, 2, 3], [196, -1.2, 5], [216, 1.4, 4]].map(([s, x, l], i) => ({ k: 'crack', pts: [at(s, x), at(s + l * 0.5, x + wide(i, 41, -0.9, 0.9)), at(s + l, x + wide(i, 42, -1.2, 1.2))] })),
  // 6:40 to 7:00: badly broken along the middle, where the road is narrow
  ...[[232, 0.2, 1.9, 0.7], [237.4, -0.5, 1.4, 0.55], [243, 0.3, 2.3, 0.8], [249.6, -0.2, 1.5, 0.6], [255, 0.5, 2, 0.75], [261.6, -0.3, 1.2, 0.5], [267, 0.1, 1.8, 0.7]].flatMap(([s, x, l, w], i) => [{ k: 'break', c: 'rgba(66,56,48,.8)', pts: blotch(s, x, l, w, 50 + i * 3) }, { k: 'break', c: 'rgba(118,98,78,.75)', pts: blotch(s + 0.2, x + 0.1, l * 0.6, w * 0.6, 51 + i * 3) }, { k: 'stain', w: 0.7, c: '34,30,27', pts: [at(s - l * 1.2, x), at(s + l * 1.3, x + wide(i, 72, -0.5, 0.5))] }, ...[-1, 1].map((q) => ({ k: 'crack', w: 0.07, pts: [at(s + q * l * 0.8, x), at(s + q * l * 1.5, x + wide(i, 73 + q, -0.9, 0.9)), at(s + q * (l + 2.2), x + wide(i, 76 + q, -1.6, 1.6))] }))]), { k: 'crack', w: 0.09, pts: along(229, 272, 0, 0.7, 70) }, { k: 'stain', w: 0.9, c: MUD, pts: along(229, 272, 0.1, 0.6, 71) },
  // white bits of paint nobody has renewed, covers of the pipes
  ...[[63, 0.4], [124, -0.6], [190, 0.8]].map(([s, x]) => ({ k: 'cover', w: 0.3, c: 'rgba(98,95,90,.95)', pts: [at(s, x)] })),
  // the corner with the blue sheet and the west side of the block: the same wet band, before the goods
  { k: 'stain', w: 1, c: WET, pts: [[-694.6, -1097], [-697.2, -1085], [-699.4, -1074]] }, { k: 'stain', w: 0.9, c: PULP, pts: [[-700.6, -1068], [-703.4, -1055], [-706.6, -1042], [-709.6, -1029]] }, { k: 'silt', w: 1.2, c: '120,84,62', pts: [[-701.4, -1052], [-704.6, -1038], [-707.6, -1024], [-710, -1010]] },
  // Central Market Road: faded white lines along both edges (u2lkTpTnf_-dVJ69ZPQ6Xg, heading 350, picture of May 2025, from the survey line M10 in survey/statebank). How far from the kerb and how much is left of them: ESTIMATED
  ...[-6.55, 6.5].flatMap((x) => [[10, 40], [40, 72], [72, 111]].map(([a, b], i) => { const P = []; for (let s = a; s <= b; s += 4) P.push(central(s, x)); return { k: 'paint', w: 0.11, a: [0.4, 0.55, 0.32][(i + (x > 0 ? 1 : 0)) % 3], pts: P }; })),
  // Central Market Road: iron grate, slots across, by the kerb at the hospital gate (1:00); dirt along the tables
  { k: 'patch', c: 'rgba(34,33,33,.92)', pts: [[-697.4, -1141.2], [-696.5, -1141], [-696.35, -1141.6], [-697.25, -1141.8]] }, { k: 'stain', w: 0.8, c: PULP, pts: [[-684.6, -1198], [-686.6, -1184], [-690, -1168], [-693.4, -1156]] },
];
