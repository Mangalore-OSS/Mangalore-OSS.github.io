// 4th Cross Road as numbers: what stands, is painted and is sold along it, from Rao and Rao Circle (s = 0) south to Hamilton Circle. Read without a page; drawn by statebank.fourth.js, the traffic (standing) and the stalls (statebank.stand.goods.js).
// Seen, Street View May 2025, looked at 24 December 2026 (links in statebank.records.js):
//   S3 heading 170 (pano Sei7PY_axYeAVksY6TW3MA): two-wheelers at right angles before the tiled row, wooden poles, curved lamps, dashed line; heading 240: a corner house with a big hoarding across the road at the left.
//   S5 heading 90 (h-8euB6x30LxzvFjZNhopA): rickshaws and small lorries at the east kerb. L5 heading 350 (3jiHaXr1ufQVD2YmGI9yeA): four lanes of traffic, edge lines, cars parked nose in on both sides, umbrellas and fruit on the right.
//   S6 heading 60 (Ri5zn6hW4RGFBJyyX0AY4w): fruit sellers under a row of umbrellas along a yellow wall, a red sheet roof at the right, rickshaws.
//   Film caHN3PSfXN4 of 29 August 2025, 2:20 to 3:20: west footpath of red tiles, about 3 m, goods and boards on it; umbrellas and blue sheets along the yellow wall.
// ESTIMATED: every single place, how many, colours, which goods; distance of the edge lines from the middle.
import { curve } from '../route/curve.js';

/** Middle of the road, [e, n, h] from north to south. */
export const LINE = [[-914, -1338, -2], [-920, -1352, -2], [-921, -1368, -2], [-920, -1386.4, -1.8], [-918.4, -1415.5, -1.2], [-914.8, -1434, -0.7], [-910.4, -1450.5, -0.2], [-904.9, -1473.8, 0.6], [-898.7, -1495.6, 1.7], [-893, -1523.3, 3], [-891, -1545.1, 4], [-886, -1560, 4.6]];
/** Middle of the road to the kerb of both footpaths, metres: west, east. East looked at again in S5 and S6: between the edge line and the kerb lies a strip of about 4 m where rickshaws and small lorries stand. */
export const KERB = 8.6, KERB_E = 9.6; const kerb = (side) => (side < 0 ? KERB_E : KERB);
const MID = curve(LINE), SUM = MID.reduce((o, p, i) => (i ? [...o, o[i - 1] + Math.hypot(p[0] - MID[i - 1][0], p[1] - MID[i - 1][1])] : [0]), []);
/** [e, n, compass degrees of the way south] at s metres from the circle, r metres to the west of the middle (east is less than 0): the same curve as the drawn road. */
export function at(s, r = 0) {
  let i = 1; while (i < MID.length - 1 && SUM[i] < s) i++; const [a, b] = [MID[i - 1], MID[i]], l = SUM[i] - SUM[i - 1], u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], d = s - SUM[i - 1];
  return [+(a[0] + u[0] * d + u[1] * r).toFixed(2), +(a[1] + u[1] * d - u[0] * r).toFixed(2), Math.atan2(u[0], u[1]) * 180 / Math.PI];
}
const C = ['#dfe1e0', '#8b9298', '#c9ced0', '#23262b', '#8e1c1e', '#e6e2d2', '#5f7f9e', '#d9dbdb'], KIND = ['hatch', 'tall', 'sedan', 'hatch', 'suv', 'hatch', 'sedan'], LONG = { hatch: 3.85, tall: 3.655, sedan: 3.995, suv: 4 };
const uneven = (i, m, w) => ((i * 7) % m / (m - 1) - 0.5) * 2 * w;
/** Two-wheelers side by side with the front wheel at the kerb; now and then a gap, one in nine stands clearly askew. side: 1 west, -1 east. */
const twos = (side, a, b, k = 0) => { const o = []; for (let s = a, i = k; s < b; i++, s += i % 6 === 4 ? 1.9 : 0.94 + (i % 3) * 0.09) { const [e, n, h] = at(s, side * (kerb(side) - 1.08 - (i % 5) * 0.05)); o.push([i % 3 === 1 ? 'bike' : 'scooter', e, n, Math.round(h + side * 90 + uneven(i, 9, 9) + (i % 9 === 5 ? 17 : 0))]); } return o; };
/** Cars with the nose to the kerb, the bumper a little over it. */
const cars = (side, a, b, k = 0) => { const o = []; for (let s = a, i = k; s < b; i++, s += i % 5 === 3 ? 4.9 : 2.45 + (i % 3) * 0.12) { const t = KIND[i % 7], [e, n, h] = at(s, side * (kerb(side) + 0.32 - LONG[t] / 2 - (i % 4) * 0.1)); o.push([t, e, n, Math.round(h + side * 90 + uneven(i, 7, 6)), { color: C[(i * 5) % 8] }]); } return o; };
/** Along the kerb, nose to the north like the traffic. */
const along = (side, kind, S, o) => S.map((s, i) => { const [e, n, h] = at(s, side * (kerb(side) - (kind === 'auto' ? 0.95 : 1.05) - (i % 3) * 0.07)); return [kind, e, n, Math.round(h + 180 + uneven(i, 5, 3)), ...(o ? [{ color: o[i % o.length] }] : [])]; });
/** Out at the edge line, nose to the north: [kind, s, metres east of the middle, turn, colour]. */
const out = (L) => L.map(([kind, s, r, turn = 0, color]) => { const [e, n, h] = at(s, -r); return [kind, e, n, Math.round(h + 180 + turn), ...(color ? [{ color }] : [])]; });
export const STANDING = [
  // round the circle (S3 headings 350 and 170, May 2025; places worked out from the picture, good to about 2 m): a full row of two-wheelers with the nose to the long dark house, a scooter before the white corner house, three rickshaws that wait at the mouth of the stall lanes
  ...Array.from({ length: 18 }, (_, i) => [['scooter', 'bike', 'scooter', 'scooter', 'bike'][i % 5], +(-940.6 + i * 1.02 + (i % 4) * 0.05).toFixed(2), +(-1317.5 + (i % 3) * 0.14).toFixed(2), 357 + uneven(i, 7, 5)]).filter((_, i) => i !== 6 && i !== 13),
  ['scooter', -901.6, -1322.3, 298], ['auto', -904.2, -1347.7, 82], ['auto', -902.4, -1352.7, 258], ['auto', -905.9, -1351.3, 250, { color: '#d9ded6' }],
  ...twos(-1, 21, 62), ...out([['ace', 35.6, 6.6, 4, '#5a3a2c'], ['ape', 40.3, 6.7, -6, '#c8502c'], ['auto', 43.9, 6.7, 5], ['auto', 48.2, 6.9, -3], ['ace', 53.4, 6.6, 3, '#2456a5']]), ...cars(-1, 66, 80), ...twos(-1, 82, 87.6, 3), ...cars(-1, 89.6, 97, 4), // before the tiled row
  ...out([['hatch', 106.6, 7, 3, '#23262b'], ['hatch', 112.4, 7.2, -4, '#1f2f5c'], ['auto', 116, 8.1, 12], ['auto', 124.6, 6.7, 14], ['auto', 129.1, 6.6, -24], ['auto', 133, 6.7, 6], ['auto', 137.4, 7.6, -9], ['auto', 151.8, 8.3, 4]]), ...twos(-1, 119, 121, 1), ...twos(-1, 126.2, 127.5, 3), // by the fruit sellers (S6: the rickshaws stand across the edge line, two-wheelers between them at the kerb)
  ...twos(1, 45, 63, 2), ...cars(1, 65.4, 84, 2), ...twos(1, 86, 90.6, 1), ...along(1, 'sedan', [93.4], ['#dfe1e0']), ...along(1, 'tall', [98], ['#2f62ad']), ...along(1, 'suv', [102.6], ['#4a4b48']), ...twos(1, 105.4, 108, 1), ...along(1, 'hatch', [112.2, 116.6], ['#c9ced0', '#23262b']), ...twos(1, 119, 124, 4), ...cars(1, 137, 151, 1), ...twos(1, 153, 160), // west side
];
const every = (a, b, r, step = 6) => { const o = []; for (let s = a; s <= b; s += step) o.push(at(s, r).slice(0, 2)); return o; };
/** Paint (S3 heading 170, L5 heading 350): three lanes between two edge lines, two rows of dashes at the junction (S3 heading 170), one farther south (L5 heading 350), all worn. Metres west of the middle. */
export const EDGE = [4.4, -5.6], DASH = [0.7, -2.6], MARKS = [
  ...EDGE.flatMap((r, q) => [[20, 62], [62.5, 118], [118.6, 171], [172, 220]].map(([a, b], i) => ({ k: 'paint', w: 0.13, a: [0.86, 0.72, 0.8, 0.62][(i + q) % 4], c: 'rgba(214,212,204,.66)', pts: every(a, b, r) }))),
  ...DASH.flatMap((r, q) => Array.from({ length: q ? 48 : 13 }, (_, i) => 22 + q * 1.6 + i * 4.2).map((s, i) => ({ k: 'paint', w: 0.14, a: [0.85, 0.7, 0.9, 0.6, 0.78][(i + q * 2) % 5], c: 'rgba(216,214,206,.7)', pts: [at(s, r).slice(0, 2), at(s + 1.8, r).slice(0, 2)] }))),
];
/** Umbrellas as the sun leaves them (S6): sand yellow, grey violet, white with grey, blue green with orange, pale yellow green; plain white under the red sheet roof. */
const PALE = [['#d9c07a', '#d2b56a'], ['#8f86a5', '#cfcbd6'], ['#d9d6d0', '#9a979f'], ['#3f6f8c', '#d99a3a'], ['#dfe0b4', '#c9d59a'], ['#d8d4cc', '#b5604c'], ['#b9b6c4', '#e2e0dc']], WHITE = [['#ecebe4', '#e4e2da']], CORNERS = [['#b9ab8c', '#ad9f80'], ['#b5a788', '#a89a7c'], ['#2450a0', '#2a62b0'], ['#c9c2b2', '#ad4038']];
/** Sellers: the row at the yellow wall, and what the shops of the west side put out on the footpath. For row() of market.stalls.js: [kinds, seed, from, to, side, metres behind the kerb, options]. */
export const SELLERS = [
  [['fruitcrates', 'melons', 'fruitcrates'], 6411, 98, 106.6, -1, -0.32, { roof: 'tarp', cloth: '#1f55c0', high: 2.7, depth: 2, gap: [0.02, 0.2], miss: 0 }], // blue sheets, bellied by the wind (L5)
  [['fruitcrates', 'fruitcrates', 'melons', 'vegcrates', 'fruitcart'], 6414, 106.8, 134.5, -1, -0.32, { roof: 'umbrella', brolly: PALE, depth: 2, gap: [0.02, 0.45], miss: 0 }],
  [['vegcrates', 'greens', 'vegcrates', 'fruitcrates'], 6427, 135, 144.5, -1, -0.32, { roof: 'umbrella', brolly: WHITE, depth: 2, gap: [0.3, 0.9], miss: 0 }],
  [['fruitcrates', 'fruitcart', 'melons', 'fruitcrates', 'bananacart', 'vegcrates'], 6431, 146, 167, -1, -0.32, { roof: 'tarp', cloth: '#2f6fb0', depth: 2, gap: [0.2, 0.9], miss: 0.05 }],
  [['plastic', 'shoes', 'bags', 'clothesrail', 'plastic', 'sacks'], 6443, 47, 116, 1, 1.75, { roof: 'none', depth: 1.15, gap: [2.6, 7.5], miss: 0.12 }],
  [['bags', 'plastic', 'cratestack', 'clothesrail'], 6451, 132, 166, 1, 1.75, { roof: 'none', depth: 1.15, gap: [3, 7.5], miss: 0.1 }],
];
/** The yellow wall behind the fruit sellers, north and south of the red sheet roof (S6 heading 60). */
export const WALL = [[[-902.8, -1435.2], [-897, -1457.5], [-895.3, -1464.4]], [[-892.8, -1474.2], [-891.6, -1478.7], [-885.6, -1501.5]]];
/** Boards that stand on the west footpath: [s, metres behind the kerb, turn, ground colour, letters, word]. No name of a shop. */
export const BOARDS = [[52.4, 0.62, 12, '#e6e2d6', '#a5232a', 'SALE'], [66.8, 0.55, -14, '#23407f', '#ffffff', 'XEROX'], [78.2, 0.7, 8, '#d9b23a', '#23262b', 'TEA'], [90.6, 0.6, -9, '#e6e2d6', '#1f5f3a', 'JUICE'], [104.4, 0.58, 16, '#a5322b', '#ffffff', 'OFFER'], [118.8, 0.64, -7, '#e6e2d6', '#23407f', 'RECHARGE'], [141.5, 0.6, 10, '#1f7a5a', '#ffffff', 'MEALS']];
/** Concrete power poles at the west kerb: [s, metres behind the kerb, height, lean]. The first stands before the old black house (S3 heading 170, at 214 degrees); wires go on along this side (L5 heading 350, upper left), the places of the others are estimated. None stands before the tiled row (S5 heading 90: only a lamp post). LANEPOLE: the leaning wooden one at the mouth of the stall lanes. */
export const POLES = [[25.6, 0.45, 8.7, 0.1], [56, 0.4, 8.5, -0.12], [87, 0.42, 8.6, 0.08], [118, 0.4, 8.4, 0.15], [149, 0.42, 8.6, -0.06]], LANEPOLE = [-900.4, -1353.3, 7.2, 1.1];
/** Umbrellas with clothes and small goods at the corner before the narrow old house: [kind, seed, e, n]; they look to the circle (S3, heading 240: two rows of large sand-coloured, one blue and one striped umbrella, clothes on rails behind). Which goods stand under which umbrella: estimated. */
export const CORNER = { face: 92, brolly: CORNERS, stalls: [['clothestable', 6461, -931, -1340.9], ['bags', 6462, -931.2, -1338.7], ['clothesrail', 6463, -931.1, -1336.4], ['clothesrail', 6464, -934.8, -1341.6], ['shoes', 6465, -934.7, -1339.3], ['clothestable', 6466, -934.9, -1337], ['clothesrail', 6467, -931.3, -1334], ['bags', 6468, -935, -1334.6], ['clothestable', 6469, -931.8, -1331.6], ['shoes', 6470, -935.2, -1332.2]] };
/** North-east side of the circle, before the white corner house (S3 heading 350): a white umbrella at the mouth of the side road, a blue one behind it, a pink one with white shirts on a rail, a yellow and green one with a red box beside it. What lies under the white and the blue one is estimated. */
export const NORTHEAST = [['bags', 6481, -910.8, -1319.7, 192, ['#d9d4c4', '#cbc5b2']], ['plastic', 6482, -910.7, -1316.3, 268, ['#2a5aa0', '#c9ced4']], ['clothesrail', 6483, -907.6, -1319.5, 188, ['#c8606c', '#c25563']], ['nuts', 6484, -903.7, -1319.2, 186, ['#d2b93a', '#3f8a52']]];
/** Raised ground before the white corner house: kerb from a to b, front of the house from c to d. Worn concrete, its edge broken. */
export const FORECOURT = { a: [-909.4, -1321.2], b: [-894.6, -1320.4], c: [-908.7, -1318.3], d: [-895.8, -1316.5] }, BOLLARDS = [[-904.8, -1354.5], [-905.7, -1354.3], [-906.5, -1354.2]];
/** Open shed with a red sheet roof whose north edge runs from the footpath to the east (S6, heading 60, right part): middle, length, depth, eaves, rise, compass heading of the long side. The yellow wall is open under it. */
export const SHED = { e: -888, n: -1469.3, long: 14.2, deep: 7, eaves: 3.4, rise: 1.15, face: 352 };
