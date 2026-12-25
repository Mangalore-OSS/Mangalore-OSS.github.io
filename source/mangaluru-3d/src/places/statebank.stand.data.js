// State Bank bus stand, fish market, stall lanes, Rao and Rao Circle and the south end of Bunder Road as numbers: where platforms, buses, tables, stalls and trees stand. Drawn by statebank.stand.js and its parts.
// Front of the stand, platforms and Service Bus Stand Road: measured in the Street View pictures S1, S2, S4, L6 and L7 themselves (24 December 2026): bearing by the pixel, distance by the foot on the ground, good to 1 m near by and 3 m at 30 m.
// Fish market, stall lanes, everything told by a film: read from a line in survey/statebank/*.jsonl, no picture was looked at. What neither says is ESTIMATED.
// The pictures by the names used here, Street View picture id and month (all looked at on 24 December 2026; https://www.google.com/maps/@?api=1&map_action=pano&pano=ID opens one):
//   S1 1vOg_-Lie8_S3kEjR5YCwA 2025-05, S2 KN85vQgx5ygbhYJyWz5gZg 2025-05, S3 Sei7PY_axYeAVksY6TW3MA 2025-05, S4 dB9NQ_EZq95rLCo26OGirA 2023-01, S5 h-8euB6x30LxzvFjZNhopA 2025-05,
//   S6 Ri5zn6hW4RGFBJyyX0AY4w 2025-05, L5 3jiHaXr1ufQVD2YmGI9yeA 2025-05, L6 JJCTyStK1klDNOaXeNQrkg 2023-01, L7 jnI4Dml43ylGfo-Afa6nvw 2023-01, W8 tuH7G7VZ53d4v_UdCvtYQw 2025-05,
//   W12 Rs8bmfwj1GU-AZcKK9iKaw 2025-05, W14 WtKAmqr0OgfIdOqOzvRDgg 2025-05, W16 H9JBVu3eEBBn12BbDj6oNg 2025-05, W18 owgkev5d_pRQfVQaS328-A 2025-05, W20 0qsGiOHHSKLaKyl4hZd3TA 2025-05,
//   W21 4p-_CPJFrmnmA5-LZ7B6VQ 2025-05, W22 c5NsSTMbfiEEVielCZYX5Q 2025-05, W23 OoQRytXCXZKMmxfqY2dxHg 2025-05
// Films: youtube.com/watch?v=2HP2UiYXpGs (12 September 2026), caHN3PSfXN4 (29 August 2025), 8aMPXtRXYDY (13 August 2026), Ocl9UNwm1Ik (11 March 2024), qVt49vgnYZM (17 October 2026).
// No bus company and no shop is named. `kinds` says what sort of goods lie on a table, for the finished stalls of market.goods.js and market.stalls.js.

/** Roofs of the bus stand, by the satellite map: corners NW, NE, SE, SW. The first four stand on the pictures (S1 May 2025, S4 and L7 January 2023); in January 2023 the fifth platform had no roof yet (S4 heading 0 and 250, L7 heading 0), that it has one now is taken from the map.
 *  A sixth outline of the map, at e -797.9 to -786.3, is left out: S4 and L7 show open road there, 13 m wide, from the kerb of the fifth platform to the wall of the park. A newer picture may show something else. */
export const ROOFS = [[[-867.8, -1358.5], [-859.9, -1358.5], [-855.6, -1447.6], [-863.4, -1448.2]], [[-852.7, -1360.9], [-845.4, -1360.9], [-841, -1451.7], [-848.9, -1452.6]], [[-839.6, -1363.8], [-831.1, -1363.8], [-826.5, -1451.7], [-834.6, -1452.6]], [[-824.7, -1362.9], [-816.9, -1362.9], [-811.9, -1451.1], [-819.2, -1451.7]], [[-810.7, -1361.4], [-802, -1360.9], [-797.4, -1449.6], [-805.5, -1450.2]]];
/** Platforms: 3.5 m wide (S4 heading 250, L7 heading 0), top about 0.35 m over the lane (film of 12 September 2026), open for `ends` metres beyond both ends of the roof (that there are ends without a roof is seen, film of March 2024). bays = pairs of double posts, estimated.
 *  eaves, rise: height of the sheet over the platform. The grey edge of the roof reaches from 3.8 to 5.1 m over the road (S4 heading 250, L7 heading 0, measured twice); the roof over it is nearly flat. edge = depth of that edge. box: roofs whose north end is closed by a straight pale box (S1 heading 180, May 2025); the two in the west end open, their frame shows. */
export const PLATFORM = { wide: 3.5, lift: 0.35, ends: [3.4, 2.6], bays: 14, eaves: 4.7, rise: 0.5, posts: 0.75, edge: 1.25, box: [2, 3] };

const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r1 = (v) => Math.round(v * 10) / 10;
/** Middle lines of the platforms, north to south. */
export const AXES = ROOFS.map(([a, b, c, d]) => [mid(a, b), mid(d, c)]);
/** The four lanes between the platforms, west to east. free = metres between the two kerbs. */
export const BUSLANES = AXES.slice(1).map((B, i) => { const A = AXES[i]; return { id: `lane-${i + 1}`, a: mid(A[0], B[0]), b: mid(A[1], B[1]), free: r1(Math.hypot(B[0][0] - A[0][0], B[0][1] - A[0][1]) - PLATFORM.wide) }; });
/** Where buses stand. Seen: nose to the way out, one behind the other along both kerbs of a lane, sides against each other across it (films of September 2026 and August 2025, S4, L7); a second group stands side by side in the yard behind the roofs (L7).
 *  Estimated: every single place. face = compass heading of the nose, side = kerb it stands at, full = drawn with a bus now. A way about 3 m wide stays free in the middle. */
const TAKEN = { 'lane-1': ['0110111', '1101101'], 'lane-2': ['1011010', '0000000'], 'lane-3': ['1110110', '0101101'], 'lane-4': ['0110111', '1011010'] };
export const BAYS = [
  ...BUSLANES.slice(0, 4).flatMap((l) => [-1, 1].flatMap((sd, j) => l.id === 'lane-2' && sd > 0 ? [] : Array.from({ length: 7 }, (_, i) => { const p = mix(l.a, l.b, (i + 0.62) / 7.1), L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]), u = [(l.b[0] - l.a[0]) / L, (l.b[1] - l.a[1]) / L], off = l.free / 2 - 0.45 - 1.23; return { id: `${l.id}${sd < 0 ? 'w' : 'e'}${i + 1}`, e: r1(p[0] - u[1] * off * sd), n: r1(p[1] + u[0] * off * sd), face: 357, lane: l.id, side: sd < 0 ? 'west' : 'east', full: TAKEN[l.id][j][i] === '1' }; }))),
  // Service Bus Stand Road: at the east kerb of the fifth platform (S4 headings 0 and 180) and at the wall of the park (L7 heading 0 and L6 heading 0), January 2023
  ...[[-802.4, -1370.5, 357], [-799.2, -1421, 357], [-798.5, -1433.5, 357], [-788.3, -1431, 358], [-783.9, -1512, 0], [-793.2, -1508.5, 357]].map(([e, n, face], i) => ({ id: `road-${i + 1}`, e, n, face, lane: 'road', side: 'row', full: true })),
  ...[-862, -853.4, -845, -836.4, -828, -819.6, -811.4].map((e, i) => ({ id: `yard-${i + 1}`, e, n: -1470.5, face: 357 + (i % 3) * 2, lane: 'yard', side: 'row', full: i !== 2 })),
];
/** How buses come and go, as lines of [e, n] for the traffic. Seen: they drive out of the yard between the two rain trees into Bunder Road, to the north-east (film of 13 August 2026, 4:38), and there is a way in for buses beside the water tank (film of 12 September 2026).
 *  Not settled: which way Service Bus Stand Road runs (map arrow and January 2023: north; L3, May 2025: buses come out of its south end). So `in-south` and `out-south` are two readings of the same road, never both at once. wait = seconds at a bay, estimated. */
const lane = (i) => BUSLANES[i], OUT = [[-868, -1346.5], [-876, -1339.4], [-877, -1331]];
export const BUSWAYS = [
  { id: 'in-tank', what: 'from Bunder Road into Service Bus Stand Road and along the yard behind the roofs', sure: 'estimated', pts: [[-803.6, -1318], [-801, -1350], [-797.6, -1374.7], [-794.6, -1412], [-792.8, -1448], [-795.4, -1459], [-803, -1461.6], [-852, -1461.6]] },
  { id: 'in-south', what: 'from Telecom House Road down Service Bus Stand Road, if it runs north', sure: 'not settled', pts: [[-790.2, -1597], [-790, -1566], [-789.6, -1530.7], [-792, -1500], [-795, -1466], [-803, -1461.6], [-852, -1461.6]] },
  { id: 'out-south', what: 'up Service Bus Stand Road to Telecom House Road, if it runs south', sure: 'not settled', pts: [[-803, -1461.6], [-795, -1466], [-792, -1500], [-789.6, -1530.7], [-790, -1566], [-790.2, -1597]] },
  ...[0, 1, 2, 3].map((i) => ({ id: `out-${lane(i).id}`, what: `through ${lane(i).id} to the north and out between the two rain trees`, sure: 'way out seen, line estimated', pts: [mix(lane(i).a, lane(i).b, 1.1).map(r1), lane(i).b.map(r1), lane(i).a.map(r1), ...(i > 0 ? [[lane(i).a[0] - 1.6, -1349.6].map(r1)] : []), ...(i > 0 ? [[-862, -1350.4]] : []), ...OUT] })),
  { id: 'wait', what: 'seconds a bus stands at a bay', sure: 'estimated', wait: [240, 900], pts: [] },
];

/** Things in the yard. Bearings from S1 and S2 (May 2025), distances along them estimated. */
export const YARD = {
  masts: [[-833.6, -1405.6, 31], [-858.9, -1349.2, 17]], // the high mast where the bearings of S4 (heading 224) and L7 (heading 322) meet, in an opening of the third platform; the thin grey one beside the second rain tree (S2, heading 158)
  grate: [[-887.4, -1339], [-871.6, -1335.6]], // wide grate across the way out (film of 12 September 2026, 1:40); that the way out is this gap: film of 13 August 2026
  routes: { e: -845.6, n: -1351.4, face: 330 }, // steel route board (film of 29 August 2025, 6:15)
  barriers: [[-870.6, -1339.6, 20], [-859.4, -1343.4, 24], [-838.6, -1338.6, 340]], // yellow police barriers (same film; one of them on S2, heading 208)
  pole: [-884, -1346.6], phone: [-816.5, -1350.3, 21.5], // S2 heading 211; S1 heading 160
  cart: { e: -784, n: -1349.4, face: 250 }, // food van beside the water tank (film of March 2024)
};
/** The lines of stalls between 4th Cross Road and the bus stand. a, b = middle of the lane at its north and south end; walk = free width between the plinths; west, east = depth of the stalls to each side, plinth and roof heights in metres as [least, most] (film of 29 August 2025, 4:05 to 5:52). */
export const LANES = [{ id: 'west lane', a: [-897.8, -1354], b: [-892.8, -1436], walk: 3.6, west: 3 /* 1.9 behind the first tiled house, no more room there */, east: 1.55, plinth: [0.2, 0.4], roof: [2.4, 3.5] }, { id: 'east lane', a: [-891.2, -1354], b: [-886.2, -1436], walk: 3, west: 1.55, east: 2.6, plinth: [0.2, 0.4], roof: [2.4, 3.5] }];
const SORTS = ['snacks', 'mobile', 'household', 'eggs', 'snacks', 'tea', 'clothes', 'fruit', 'closed', 'bags', 'snacks', 'closed', 'household', 'stationery', 'closed', 'betel'];
/** Every stall of the lanes: middle of its open front, width along the lane, depth, compass heading the front looks to, plinth height, roof height, what it is made of, what it sells ('closed': shutter down). Seen as sorts: snack jars, bottle crates, eggs, a mobile phone stall, water cans, a tin milk can. The order is estimated. */
export const STALLS = LANES.flatMap((l, q) => ['west', 'east'].flatMap((side, j) => {
  const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]), u = [(l.b[0] - l.a[0]) / L, (l.b[1] - l.a[1]) / L], sd = j ? 1 : -1, out = []; let s = 0.6, i = 0;
  while (s < L - 2) { const z = (q * 53 + j * 29 + i * 17) % 23, w = Math.min(L - s, 2.5 + (z % 7) * 0.24); if (z !== 5) { const c = s + w / 2, d = l.walk / 2; out.push({ id: `${l.id.split(' ')[0]}-${side}-${i + 1}`, e: +(l.a[0] + u[0] * c - u[1] * d * sd).toFixed(2), n: +(l.a[1] + u[1] * c + u[0] * d * sd).toFixed(2), w: +(w - 0.06).toFixed(2), d: q + j === 0 && s < 23 ? 1.9 : l[side], face: sd > 0 ? 267 : 87, plinth: +(0.2 + (z % 5) * 0.05).toFixed(2), roof: +(2.4 + ((z * 5) % 11) * 0.1).toFixed(1), made: ['wood', 'sheet', 'shutter', 'sheet', 'wood', 'shutter'][z % 6], kind: SORTS[(i * 5 + q * 3 + j * 7) % SORTS.length] }); } s += w; i++; }
  return out; }));
/** The fish market: middle line of its floor, nine halls side by side, each with its ridge across. Two rows of tables beside a walk of about 3 m (film of 29 August 2025, 9:20 to 10:00). Eaves about 3.5 m, low wall about 0.8 m on the side of the bus stand, grate along the whole of it. */
export const FISH = { a: [-878.6, -1350], b: [-873.4, -1436], wide: 16.8, halls: 9, eaves: 3.5, rise: 1.3, wall: 0.8, tables: [-4.6, 4.2], walk: 3.2, table: [2.6, 0.8, 1.1] };
/** Tables of the fish market as [along, across] of the hall floor in metres, made of steel or stone, blue plastic on it, what is sold, where along the table the chair of the seller stands (null: none). Both sorts are seen; which stands where is estimated. */
export const TABLES = Array.from({ length: FISH.halls }, (_, h) => FISH.tables.flatMap((z, j) => [0, 1, 2].map((i) => ({ hall: h, x: +(1.75 + i * 3.02).toFixed(2), z, made: (h * 3 + i + j * 2) % 4 === 1 ? 'stone' : 'steel', kind: 'fish', used: (h * 5 + i * 3 + j) % 7 !== 2, chair: (h * 3 + i * 5 + j * 2) % 9 === 4 ? null : (((h * 7 + i * 11 + j * 5) % 8) - 3.5) * 0.12 })))).flat();

/** My rows of stalls; the form is told in statebank.data.js. The first ends before the mouth of the maidan yard (W16). The sellers before the bus stand stand one by one in FRONT. */
export const ROWS = [
  { id: 'bunder south', road: 'sb-bunder', side: -1, from: 24, to: 90, off: 2.7, depth: 1.8, step: 5, walk: 2.2, roof: 0.9, kinds: ['clothes', 'bags', 'household'] },
];

/** Rao and Rao Circle. The island stands in ISLANDS.rao of statebank.data.js. mast: [e, n, height]; poles, spans (pole to pole) and drops (pole number, house corner, height) carry the many wires seen over the junction (film of 13 August 2026, 3:42): every pole and wire of it is estimated. */
export const CIRCLE = {
  // looked at again 24 December 2026, Street View May 2025: S3 headings 240 and 350 (pano Sei7PY_axYeAVksY6TW3MA); places from sight lines in one or two pictures, good to about 1.5 m
  mast: [-917.5, -1332.7, 17], banner: [[-918.8, -1333.8], [-916.2, -1332.8]], petrol: [-941.6, -1357.6, 70], cell: [-938.5, -1336.9, 12.6],
  poles: [[-904.2, -1320.2], [-924.4, -1318.9], [-938.3, -1337.9], [-906.4, -1355], [-894.6, -1319.6]], spans: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [4, 0], [4, 3], [1, 3]],
  drops: [[0, -902, -1317.6, 6.4], [1, -930, -1315.4, 7], [2, -939, -1342.6, 7.4], [3, -908.1, -1357.4, 3.4], [4, -890, -1315.8, 5.4]],
};
/** South side of Bunder Road, s in metres along sb-bunder, off = behind the kerb. Order by W8 to W23, single places estimated to about 3 m. */
export const SOUTH = {
  gate: [17, 22.8], mast: [-642.6, -1245.4, 14], wall: [26, 88], transformer: 66, hall: { e: -668.7, n: -1267.6, yaw: -2.635, long: 22, wide: 10 },
  hoardings: [{ a: [-692.6, -1259.9], b: [-695, -1267.4], h0: 3.4, h: 5, c: '#2a55a8', fg: '#f0c23a', t: 'RAINWEAR SALE', t2: 'ಮಳೆಗಾಲದ ಉಡುಪು', lamp: true }, { a: [-688.2, -1270.8], b: [-690.6, -1278.3], h0: 3, h: 4, c: '#2f8fc4', fg: '#f3efe2', t: 'COOL WATER', t2: 'ಕುಡಿಯುವ ನೀರು' }], // W16 heading 150: from 100 to 117 and from 117 to 134 degrees, both look west to north-west; the persons on them are left out
  closed: [107, 190], breaks: [[154.2, 157.4], [129.4, 133.4], [159.6, 163.2], [174, 180]], kiosk: 160, hut: 129.6, barrier: 109.4, rails: [[26, 89, 0.22]], pipes: [[111, 128], [144.6, 153.8], [163.4, 168.4]], fruits: [[137.4, 153.6], [163.8, 173.4]], tarp: [138.6, 143.4], // W20 heading 160, W22 heading 175
  drains: [12, 24, 46, 70, 96, 130, 160], shades: [[175.6, 2.6, '#2f6fb0'], [178.4, 3, '#3f8f5c']],
};
/** North side, drawn by statebank.north.street.js: s along sb-bunder, x = metres behind the kerb. Measured in W12, W14, W16 (points agree to about 1 m), W23, S1; lanegrate: at the corner of Maidan 3rd Cross Road, S1 heading 345. */
export const NORTH = {
  shelter: [69.2, 79.2, 5.2], sign: 87.3, redbox: [-707.9, -1245], posts: [[86.2, 4.5, 3.1], [80.4, 3.7, 2.6]], frames: [[163.2, -0.5, 330], [161.2, -0.6, 338]], lanegrate: [[-831.6, -1310.1], [-829.6, -1309.8]],
  rails: [[4, 30, 0.04]], pipes: [[48, 62], [112.4, 157], [169, 180]], drains: [9, 25, 39, 65, 91, 118, 147], shades: [], // rail with plates at the corner of Central Market Road (W12), W20 heading 335, W23 heading 340
  brollies: [[67.6, 5.2, '#2f6fb0'], [63, 6.4, '#a5423a'], [58, 6.7, '#2a5ab0'], [54.4, 6.6, '#c9762b'], [51.4, 6.6, '#3a5aa8']],
  /** Sellers of cloth between the shelter and the hospital house (W14 left, W16 heading 330): [kind, seed, s, metres behind the kerb, umbrella]. */
  cloth: [['clothestable', 6491, 86.4, 6.6, ['#3f9a5c', '#4aa568']], ['clothestable', 6492, 90.2, 6.2, ['#d07a34', '#c96f2c']], ['clothestable', 6493, 93.8, 6.4, ['#2a5ab0', '#3468ba']], ['clothestable', 6494, 66.6, 7, ['#2f6fb0', '#d9d4dc']], ['clothestable', 6495, 82.2, 5.6, ['#a99bbd', '#cfc6da']], ['clothestable', 6496, 84.9, 4.9, ['#3f9a5c', '#4aa568']]],
};
/** What stands between Bunder Road and the platforms, each on its bearing from S1 (heading 180; 1vOg_-Lie8_S3kEjR5YCwA) and S2 (heading 180; KN85vQgx5ygbhYJyWz5gZg), May 2025. sellers: [kind of stall, e, n, heading its front looks to]; what each one sells is estimated, the umbrellas are seen. */
export const FRONT = {
  pink: [[-806, -1331.8], [-821, -1329.2], [-820.2, -1334.8], [-805.2, -1337.4]], tanks: [[0.25, 'y', 0.5], [0.36, 'y', 0.62], [0.5, 'y', 0.95], [0.61, 'y', 0.85], [0.76, 'k', 0.8], [0.87, 'r', 0.55]], // share of the way along the front from the east, colour, radius
  kiosk: [[-850.8, -1334.4], [-855.7, -1335.4], [-854.9, -1339.2], [-850, -1338.2]], // two bearings meet at (-852, -1336.7)
  hut: [-846.4, -1333, 350], box: [-839.9, -1336.6, 345], cart: [-825.3, -1335.6, 345], sheets: [[-832.6, -1336.4, 3.2, 345], [-822.6, -1339.6, 2.8, 350]],
  sellers: [['nuts', -823.6, -1328.4, 345], ['fruitcart', -830, -1338.2, 345], ['fruitcrates', -835.3, -1334.6, 345], ['nuts', -838.2, -1333.4, 345], ['flowers', -842, -1333.2, 345]],
  rail: [[-823.6, -1326.3], [-831, -1328.7], [-839.4, -1330.6]], lamp: [-840.8, -1331.6, 9.2], ad: [-794.6, -1337.2, 300], canopy: [-779.6, -1329.6, 285],
  red: [[-878.6, -1342.6], [-890.6, -1339.9]], // the low row with the red sheet roof west of the way out, 3.4 m high (S2, headings 205 to 229)
};
/** Foot of the retaining wall of the park, on the edge of the road (S4 headings 0 and 180, L7 heading 0, L6 heading 0; January 2023, each point measured on its foot). Between L7 and L6 it is estimated. From n -1494 on the lower wall is only 1.4 m high, with a second one and an iron fence behind it (L6). */
export const RETAIN = [[-790.4, -1356.6], [-789.6, -1360.4], [-788.4, -1385.2], [-786.9, -1415], [-785.4, -1444.4], [-783.9, -1494], [-782.1, -1516], [-781.4, -1536], [-781, -1562]];
/** What stands on the other side of the road further south: dark mossy wall, earth yard with the steel frames of a substation (L6, headings 311 to 345). Where it begins and ends is estimated. */
export const SUBSTATION = { wall: [[-794.6, -1497], [-794.8, -1512], [-795.4, -1523], [-796, -1546]], frames: [[-803, -1507.5], [-820, -1505]], mast: [-821, -1500, 26] };

// ---- into the place
import { trees } from './statebank.stand.trees.js';
import { WEST, YARDS } from './statebank.stand.fill.js';
import { NORTHPARK, NORTHKERB, DUST, atNorth } from './statebank.north.park.js';
const TONE = ['#e2e4e2', '#dfe0dc', '#d8692c', '#e6e2d2', '#5f3f8e', '#e2e4e2', '#3f9a4c', '#c43a30', '#dfe0dc', '#35a3c4', '#a8286e', '#e6e2d2'] /* mostly white with bright stripes, some orange and red, a few purple, green, turquoise, magenta (S1, S4, L6, L7) */, ring = (a, b, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [-(b[1] - a[1]) / L * w, (b[0] - a[0]) / L * w]; return [[a[0] + u[0], a[1] + u[1]], [b[0] + u[0], b[1] + u[1]], [b[0] - u[0], b[1] - u[1]], [a[0] - u[0], a[1] - u[1]]]; };
/** Worn asphalt laid in pieces over the concrete of the bus lanes (film of 12 September 2026); where the pieces end is estimated. */
const WEAR = BUSLANES.slice(0, 4).flatMap((l, i) => [[0.02, 0.3], [0.33, 0.52], [0.56, 0.97]].map(([p, q], j) => ({ k: 'patch', c: `rgba(${50 + j * 5},${49 + j * 5},${49 + j * 5},.${[62, 5, 68][(i + j) % 3]})`, pts: ring(mix(l.a, l.b, p), mix(l.a, l.b, q), l.free / 2 - 0.35 - ((i + j) % 3) * 0.3) })));
/** Paint and ground of the junction: dashed line through it from 4th Cross Road into Bunder Road (S3, heading 240 and 170), red earth in the mouth of the maidan yard (W16). */
const DASH = [[-920.8, -1358], [-919, -1348], [-914.4, -1339.6], [-908.4, -1333.6], [-901, -1330.4], [-892, -1328.2]], dashes = DASH.slice(1).flatMap((b, i) => { const a = DASH[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 4)); return Array.from({ length: n }, (_, q) => ({ k: 'paint', w: 0.14, a: 0.92, c: 'rgba(222,220,212,.78)', pts: [mix(a, b, q / n), mix(a, b, (q + 0.42) / n)] })); });
const blot = (e, n, r, seed) => Array.from({ length: 11 }, (_, q) => { const a = q / 11 * 6.2832, d = r * (0.72 + ((q * 5 + seed * 3) % 7) * 0.08); return [+(e + Math.cos(a) * d * 1.4).toFixed(2), +(n + Math.sin(a) * d).toFixed(2)]; });
const EARTH = [{ k: 'break', c: 'rgba(136,90,60,.66)', pts: [[-699.3, -1263], [-701.6, -1265.3], [-704.2, -1265.6], [-706.1, -1268.1], [-709, -1269.7], [-711.9, -1272.6], [-710.3, -1277.2], [-707.6, -1281.4], [-705.8, -1286.8], [-701.2, -1291.6], [-695.4, -1290.2], [-688.4, -1285.2], [-690.8, -1279], [-694.6, -1274.4], [-695.2, -1269], [-698, -1266.2]] },
  ...[[-703.4, -1270.6, 1.3, 1], [-706.6, -1273.6, 0.9, 2], [-698.6, -1276.4, 1.1, 4]].map(([e, n, r, q]) => ({ k: 'break', c: 'rgba(70,52,40,.5)', pts: blot(e, n, r, q) })), // wet spots (W16 heading 150)
  { k: 'break', c: 'rgba(58,46,34,.72)', pts: [[-705.4, -1266.2], [-706.8, -1266.6], [-708.9, -1267.8], [-710.2, -1269], [-709.4, -1269.8], [-708, -1269.3], [-706.2, -1268.2], [-704.9, -1267.2]] }, { k: 'break', c: 'rgba(96,92,78,.5)', pts: [[-706.2, -1266.8], [-708.4, -1267.9], [-709, -1268.8], [-707.4, -1268.6], [-705.8, -1267.5]] }, // the puddle where the earth of the yard meets the road, 4 m long (W16)
  ...[[-700.6, -1261.6, 0.9, 3], [-706.8, -1266.4, 1.1, 5], [-711.6, -1270.4, 0.8, 6]].map(([e, n, r, q]) => ({ k: 'break', c: 'rgba(146,104,72,.42)', pts: blot(e, n, r, q) }))]; // earth carried out on the road
/** Trench along the middle of each lane, filled again with a paler and a darker concrete, and broken spots beside it (film of 29 August 2025, 4:05); where a filling ends is estimated. */
const TRENCH = LANES.flatMap((l, i) => [[0, 0.21, 0], [0.21, 0.4, 1], [0.44, 0.71, 0], [0.71, 1, 1]].map(([p, q, c]) => ({ k: 'patch', c: c ? 'rgba(66,62,58,.42)' : 'rgba(170,163,150,.26)', pts: ring(mix(l.a, l.b, p), mix(l.a, l.b, q), 0.3 + ((i + c) % 2) * 0.08) })).concat([0.09, 0.27, 0.42, 0.6, 0.83].map((t, j) => ({ k: 'break', c: 'rgba(84,72,60,.5)', pts: Array.from({ length: 9 }, (_, q) => { const m = mix(l.a, l.b, t), d = (0.5 + (j % 3) * 0.18) * (0.7 + ((q * 5 + j * 3 + i) % 7) * 0.09), a = q / 9 * 6.2832; return [m[0] + ((j % 2) - 0.5) * 0.7 + Math.cos(a) * d, m[1] + Math.sin(a) * d * 1.5]; }) }))));
/** Service Bus Stand Road from the kerb of the fifth platform to the earth before the wall: metres to the east and to the west of its line (S4, L7, L6; January 2023). */
const SERVICE = [[-1312, 6, 6], [-1350, 9, 3.4], [-1362, 9.4, 3.2], [-1374, 9.6, 4.3], [-1412, 8.9, 4.4], [-1448, 8.4, 4.8], [-1494, 7.6, 3.2], [-1530, 7.2, 5.4], [-1562, 7, 5.8], [-1597, 6, 6]];
const side = (P, d) => P.map(([e, n]) => [e + d, n]);
/** Strip of red earth, broken concrete and rubble along the foot of the wall (S4, headings 0 and 180). */
const FOOT = [[RETAIN.slice(0, 6), 0, -1.5], [RETAIN.slice(5), 0, -0.4]].map(([P, a, b]) => ({ k: 'break', c: 'rgba(150,104,74,.72)', pts: [...side(P, a), ...side(P, b).reverse()] }));
/** The place as the file statebank.data.js gives it, with my trees, buses and marks put in. The one call there keeps the four helpers' lines apart. */
export const standIn = (D) => ({ ...D, trees: trees(D.trees), marks: [...D.marks, ...WEAR, ...TRENCH, ...dashes, ...EARTH, ...FOOT, ...DUST],
  zebras: [...(D.zebras || []), { road: 'sb-bunder', s: 287, w: 3, r: [-10.6, 6] }], // worn crossing east of the circle (film of 13 August 2026, 4:03)
  roads: D.roads.map((r) => (r.id === 'sb-west' ? { ...r, slab: false } : r.id === 'sb-service' ? { ...r, widths: SERVICE } : r.id === 'sb-bunder' ? NORTHKERB(r) : r)).map((r) => (r.slab ? { joints: 0.35, ...r } : r)), // one surface over the whole junction: where slabs began west of the circle, their edge ran in steps of a metre through the street; no line tells of slabs there
  areas: [...D.areas, { p: [[-901.4, -1349], [-884, -1347.4], [-864.4, -1349.4], [-862.4, -1384], [-863.6, -1441], [-884, -1444], [-897.2, -1440], [-899.4, -1400]], surface: 'concrete' }, ...YARDS], // stall lanes and fish market, yards behind the houses in the west
  standing: [...D.standing.filter(([kind, e, n]) => kind !== 'bus' && !(/bike|scooter/.test(kind) && atNorth(e, n))), ...NORTHPARK, ['ace', -703.9, -1273.3, 158, { color: '#e6e5df', v: { load: 'white' } }], ['scooter', -706.6, -1278.6, 200, { color: '#d9d9d4' }], ['bike', -705.5, -1279.5, 210], ['hatch', -714.1, -1273.4, 56, { color: '#ecebe6' }], /* yard mouth, W16 heading 150: each from its wheels */ ['auto', -881.4, -1340, 77, { color: '#2f78c4' }], ['auto', -884.6, -1339.3, 77, { color: '#2f78c4' }], ...BAYS.filter((b) => b.full).map((b, i) => ['bus', b.e, b.n, b.face, { color: TONE[(i * 3) % TONE.length] }])],
  buildings: [...D.buildings.map((b) => (b.id === 'sbkiosk' ? { ...b, p: FRONT.kiosk, look: { ...b.look, wall: '#e4e2da', side: 'blank' } } : b.id === 'sbtank' ? { ...b, p: b.p.map(([e, n]) => [-766 + (e + 766) * 1.45, -1347 + (n + 1347) * 1.45]) } : b.id === 'sbpink' ? { ...b, p: FRONT.pink, gh: 4.4, look: { wall: '#d9a09f', trim: '#e9e4dc', seed: 6500, age: 0.5, side: 'blank', roof: 'none', rows: [['blank', 4.4]] } } : b)), ...WEST],
  walls: [...D.walls.filter((w) => !(w.pts[0][0] === -787.4 && w.pts[0][1] === -1361)), { pts: RETAIN.slice(0, 6), h: 2.75, thick: 0.3, mat: 'plaster', color: '#b5a797', cap: '#8f8a7a' }, { pts: RETAIN.slice(5), h: 1.4, thick: 0.3, mat: 'plaster', color: '#a39c8e', cap: '#8a8478' }, { pts: SUBSTATION.wall, h: 1.8, thick: 0.3, mat: 'plaster', color: '#4f4a40', cap: '#5f5a4c' }] });
