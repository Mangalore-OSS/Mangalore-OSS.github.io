// What the pictures of George Fernandes Road at the tall flats show and the form of place.json has no word for: the lie of the land beside the climbing road, covers, sand, cracks, shapes of the trees, plants, and vehicles that stood there.
// Only for the picture; what counts stands in place.json and in src/data. Street View, May 2025, looked at 2026-12-30.
import { toMetres } from '../../geo.js';
import DATA from '../../data/around.json' with { type: 'json' };
import { beyond } from '../../data/north.js';
import RECORDS from '../../data/street/georgefernandes3.json' with { type: 'json' };

/** Vehicles that stood there: [kind, e, n, compass, extras]. Each read from one or two positions: ESTIMATED. They are only for the picture and are not counted; where they park is on record. */
const STANDING = [
  // north side: under the cream wall, before the shops, before the panelled house
  ['hatch', 4.6, 1104.4, 348, { color: '#5a5e62' }], ['scooter', 1.2, 1104.6, 336, { i: 1 }], ['scooter', 8.2, 1103.6, 340, { i: 0 }], ['bike', 12, 1103, 330, { i: 2 }], ['sedan', 16.4, 1102.8, 70, { color: '#eceeee' }], ['bike', 47.6, 1107.6, 20, { i: 3 }],
  ['scooter', 56.8, 1094.2, 30, { i: 2 }], ['bike', 58.4, 1093.9, 24, { i: 1 }], ['scooter', 60.6, 1093.4, 34, { i: 4 }],
  // south side: in the lane mouth, at the kerb before the shops, on the forecourt. An auto stood at (-4.6, 1089.7) too, half in the lane: left out, the traffic would drive through it
  ['hatch', -30.4, 1086.2, 128, { color: '#eceeee' }], ['scooter', -8.8, 1089.8, 248, { i: 3 }], ['scooter', -0.6, 1089.2, 252, { i: 0 }], ['scooter', 6.6, 1088.3, 256, { i: 2 }], ['scooter', 17.6, 1087.2, 250, { i: 4 }], ['bike', 15.4, 1087.4, 254, { i: 1 }], ['bike', 28.8, 1083.5, 246, { i: 2 }],
  ['ace', 46, 1074.4, 338, { color: '#d99a2c' }], ['bike', 60.2, 1069.4, 70, { i: 0 }],
];
export const DENSE = { r: 0.15, fork: 1.1, leaf: 'broad', size: 0.5, density: 19, twigs: 9, tone: 0.72, bark: '#5f554b', crown: [[0, 4.9, 0, 1.5, 1], [1.2, 3.9, 1, 1.5, 1.1], [-0.9, 3.8, -1.2, 1.5, 1.1], [0.4, 2.8, 1.7, 1.4, 1], [-0.6, 2.6, -0.3, 1.5, 1.1], [-1.5, 3, 0.8, 1.4, 1], [1.6, 2.6, -0.8, 1.3, 1]] };
export const LIGHT = { ...DENSE, leaf: 'fine', size: 0.42, tone: 1.15, density: 20 }, BARE = { ...DENSE, density: 2.2, twigs: 16, tone: 0.8, bark: '#8b7866' }, DRY = { ...DENSE, density: 3.4, twigs: 14, tone: 0.75, bark: '#776453', crown: [[0, 5, 0, 1.2, 1.1], [0.8, 4, 0.6, 1.1, 1.1], [-0.8, 4.2, -0.6, 1.1, 1.1], [0.3, 3.3, -0.8, 1, 1]] };
export const BUSH = { ...DENSE, fork: 0.6, tone: 1, density: 22, crown: [[0, 4.6, 0, 1.6, 1.1], [1.3, 3.4, 0.5, 1.6, 1.2], [-1.3, 3.4, -0.4, 1.6, 1.2], [0.2, 2.2, 1, 1.6, 1.2], [-0.2, 2.1, -1.2, 1.6, 1.2]] };
const FRANGIPANI = { ...DENSE, r: 0.12, fork: 0.7, tone: 1.05, density: 17, size: 0.6, bark: '#8d867a', crown: [[0, 4.8, 0, 1.7, 0.9], [2.3, 3.7, 0.3, 1.8, 1], [-2.4, 3.6, -0.2, 1.8, 1], [0.9, 3, 1.6, 1.7, 1], [-1, 3, 1.4, 1.7, 1], [3.4, 2.6, 0.2, 1.4, 0.9], [-3.5, 2.6, 0.1, 1.4, 0.9], [0.2, 3, -1.6, 1.6, 1]] };
const CONIFER = { r: 0.055, fork: 0.5, leaf: 'fine', size: 0.36, density: 84, twigs: 18, tone: 0.5, bark: '#5d5046', crown: Array.from({ length: 13 }, (_, i) => [((i * 7) % 5 - 2) * 0.05, 1 + i * 0.4, ((i * 3) % 5 - 2) * 0.05, 1.28 - i * 0.085, 0.24]) };
/** Lamps on the divider [e, n]: filled by draw() for build.js. */
export const LAMPS = [];
/** Ground that was looked through tree by tree: no guessed trees of the city map here. [e, n, r] */
const CLEARED = [-66, -52, -38, -24, -10, 4, 18, 32, 46, 60, 74, 88].flatMap((e) => [1050, 1064, 1078, 1092, 1106, 1120, 1134].map((n) => [e, n, 11]));

// ---- the land. The survey stands about 7 m too high here (lessons of the piece over the stream); the pictures show drives, yards and houses on both sides about level with the road. ESTIMATED but for the road itself.
const ROAD = [[-72, -11], [-57.4, -10.9], [-46.9, -10.65], [-26.2, -10], [-6.4, -9.28], [14.2, -8.25], [33.8, -7.25], [54, -6.22], [73.8, -5.24], [84, -4.75], [94, -4.35], [104, -3.95], [114, -3.5], [123.2, -3.1], [133.2, -2.7], [143.2, -2.3], [153.3, -1.9], [163.4, -1.5], [173.4, -1.1], [183, -0.7], [198.5, -0.15], [203.2, 0.05], [213.1, 0.45], [223.3, 0.8], [233.5, 1.2], [243.8, 1.6], [252, 1.95], [260.4, 2.4], [268, 2.8], [277.3, 3.1]]; // from 84 on: georgefernandes4
/** Height of the road at e. */
export const roadAt = (e) => { if (e <= ROAD[0][0]) return ROAD[0][1]; for (let i = 1; i < ROAD.length; i++) if (e <= ROAD[i][0]) { const [a, b] = [ROAD[i - 1], ROAD[i]]; return a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]); } return ROAD.at(-1)[1]; };
/** Middle of the divider at e. */
export const mid = (e) => { const M = [[-216, 1101.7], [-185, 1099.25], [-72, 1098.5], [-46.9, 1097.75], [-26.2, 1096.75], [-6.4, 1095.6], [3.2, 1094.9], [14.2, 1093.75], [24, 1092.35], [43.9, 1088.5], [64.1, 1083.65], [84, 1078.75], [94, 1076.05], [104, 1073.7], [114, 1071.45], [123.2, 1069.4], [133.2, 1067.05], [143.2, 1064.75], [153.3, 1062.5], [163.4, 1060.25], [173.4, 1057.9], [183, 1055.8], [198.5, 1052.35], [203.2, 1051.3], [213.1, 1049.05], [223.3, 1046.75], [233.5, 1044.6], [243.8, 1042.6], [260.4, 1039], [277.3, 1034.7]]; for (let i = 1; i < M.length; i++) if (e <= M[i][0]) { const [a, b] = [M[i - 1], M[i]]; return a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]); } return M.at(-1)[1]; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** The survey as src/terrain.js reads it, so that the grid runs out into it without a step. */
const survey = (e, n) => { const G = DATA.grid, x = Math.max(0, Math.min(G.n - 1.001, (e - G.from) / G.step)), y = Math.max(0, Math.min(G.n - 1.001, (n - G.from) / G.step)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = (a, b) => G.h[b * G.n + a], h = mix(mix(g(i, j), g(i + 1, j), u), mix(g(i, j + 1), g(i + 1, j + 1), u), v), d = h - 27; return (d > 0 ? d * 0.78 : d * 0.9) + beyond(n); };
function ground(e, n) {
  let h = (e < -72 ? -11.1 : roadAt(e) - 0.1) + Math.max(0, Math.abs(n - 1098) - 70) * 0.035; const up = n - mid(e);
  if (e > -72 && e < 4) h = mix(h, -11, ss(9.5, 17, up) * (1 - ss(-14, -6, e))); // the building site lies level behind its gates
  if (e > 16 && e < 62) h = mix(h, -6.65, ss(7.5, 15, up) * ss(16, 23, e) * (1 - ss(50, 62, e))); // the forecourt climbs to the shops, the side road goes on level
  // yards beside the brown flats and the business house stand a little higher than the road: as the houses there were matched to the pictures
  h += 0.95 * ss(36, 50, e) * (1 - ss(62, 86, e)) * ss(1036, 1056, n) * (1 - ss(1066, 1072, n)) + 0.55 * ss(44, 53, e) * (1 - ss(55, 64, e)) * ss(1101, 1108, n) * (1 - ss(1112, 1122, n)) + 0.3 * ss(66, 74, e) * (1 - ss(77, 84, e)) * ss(1096, 1100, n) * (1 - ss(1104, 1112, n));
  return h;
}
/** One grid for this piece, the one over the stream and the one before the market: near its borders it takes the heights of the survey, so houses further off keep their floors. */
const LAND = (() => { const o = { e: -268, n: 954, step: 6, nx: 91, ny: 53, edge: 6, h: [] }; for (let j = 0; j < o.ny; j++) for (let i = 0; i < o.nx; i++) { const e = o.e + i * o.step, n = o.n + j * o.step, south = mix(960, 1012, ss(30, 90, e)), w = ss(0, mix(45, 26, ss(30, 90, e)), n - south) * ss(0, 45, e + 262) * ss(0, 45, mix(1260, 1150, ss(150, 200, e)) - n) * ss(0, 28, 268 - e); o.h.push(+mix(survey(e, n), ground(e, n), w).toFixed(2)); } return o; })();

/** Takes the place as fromMap() gives it and adds what is drawn on top. */
export function draw(P) {
  Object.assign(P, { computers: true /* closed on phones: they do not build it */, seed: 7900 /* a dice of its own, so that no parked vehicle elsewhere moves */, cleared: CLEARED, standing: STANDING, boards: [], marks: [], lids: [], bollards: [], cabinets: [], tufts: [], shrubs: [], pots: [] });
  P.lands = [LAND]; for (const R of P.roads) Object.assign(R, { flatL: 3, flatR: 3, blend: 9 });
  const M = (k, pts, o) => P.marks.push({ k, pts, ...o });
  for (const r of RECORDS) { const [e, n] = toMetres(r.lon, r.lat); if (r.kind === 'street-furniture' && r.item === 'bollard') P.bollards.push({ e, n, h: 0.95, w: 0.17 }); if (r.kind !== 'drain' || r.state !== 'seen' || !['grate', 'manhole'].includes(r.form)) continue; const s = 0.22, c = Math.hypot(1, s); P.lids.push({ e, n, kind: r.form === 'grate' ? 'grate' : r.lid === 'round' ? 'round' : 'plate', w: r.width_m, l: r.length_m || r.width_m, dir: e > 0 ? [1 / c, -s / c] : [1, -0.06], lay: true, up: r.form !== 'grate' && r.lid !== 'round' ? 0.014 : 0 }); }
  for (const R of P.roads) { const { l, r } = R.foot; if (l) Object.assign(l, { painted: false /* worn paint: kerbs() in build.js */, look: 'flag', tint: '#a08f7c', block: 0.6 }); if (r) Object.assign(r, { painted: false, look: 'flag', tint: '#a39a8e', block: 0.6 }); }
  for (const l of P.lamps) { l.heads = [[1.5, 0, 0], [-1.5, 0, 0]]; LAMPS.push([l.e, l.n]); } // one head over each carriageway
  for (const R of P.roads) if (R.median) R.median.own = true; // drawn in build.js block by block
  for (const p of P.poles) p.color = /white, round/.test(p.map.note) ? '#c9c7c1' : p.map.material === 'steel' ? '#8f9290' : /dark/.test(p.map.note) ? '#4f463e' : '#968e82';
  { const own = (w) => /^(Green sheets|Fence of (yellow|grey)|Cream retaining|White wall with a blue|Name (wall|pillar)|Low wall with arched)/.test(w.map.note || ''); P.drawnWalls = P.walls.filter(own); /* built in build.js, still records */ P.walls = P.walls.filter((w) => !own(w)); }
  for (const g of P.gates) if (/^Gate of the yellow low house/.test(g.map.note || '')) g.leaf = 'none'; // its bars and arches are in street.js
  for (const w of P.walls) { const t = w.map.note || ''; if (/^Garden wall/.test(t) && w.pts.length > 2) w.piers = { step: 5.4, w: 0.42, up: 0.12, color: '#a83a34' }; if (/^Old plaster wall with/.test(t)) w.piers = { step: 4, w: 0.45, up: 0.14, color: '#a98674' }; }
  for (const t of P.trees) { const note = t.map.note || '', H = t.map.height_m, as = (shape) => Object.assign(t, { shape, s2: H / 5.9 });
    if (/^Mango/.test(note)) Object.assign(t, { plant: 'mango', H }); else if (/^Foxtail/.test(note)) Object.assign(t, { palm: 'feather', H: H - 1.6, lean: [0.1, 0.1] }); else if (t.kind === 'palm') Object.assign(t, { palm: 'coconut', H: H > 12 ? H - 1.5 : H - 2.4, lean: /leans to the west/.test(note) ? [-2.6, -0.6] : [((Math.abs(t.e * 7) % 10) - 5) * 0.16, 0.4] });
    else as(/conifer/.test(note) ? CONIFER : /^Frangipani/.test(note) ? FRANGIPANI : /bare branches/.test(note) ? BARE : /brown leaves/.test(note) ? DRY : /^Bushy/.test(note) ? BUSH : /^Light green/.test(note) ? LIGHT : DENSE); }
  // sand along the edges and the divider, paler strips, cracks, stains
  const E = [-72, -58, -44, -30, -16, -2, 12, 26, 40, 54, 68, 84], R = (a, b, d) => { const o = []; for (let e = a; e <= b + 0.01; e += Math.max(2, (b - a) / 6)) o.push([e, mid(e) + d * (e > 20 ? 1.03 : 1)]); return o; };
  for (const [a, b, d, w, c] of [[-72, -42, -6.8, 0.6, '172,142,112'], [-41, -22, -6.2, 1.5, '158,140,120'], [-22, 22, -6.6, 0.7, '168,140,110'], [24, 54, -6.9, 0.5, '160,136,108'], [54, 84, -6.9, 0.8, '172,140,108'], [-72, -10, 6.6, 0.6, '158,132,104'], [-10, 22, 6.1, 1.1, '170,136,104'], [22, 74, 6.3, 0.8, '162,134,106'], [74, 84, 6.6, 0.4, '150,128,104']]) M('silt', R(a, b, d), { w, c });
  for (const d of [-0.55, 0.55]) M('silt', E.map((e) => [e, mid(e) + d]), { w: 0.4, c: '128,112,92' }); for (const e of [-60, -35, -10, 15, 40, 65]) M('patch', [...R(e, e + 16, -3), ...R(e, e + 16, -4.3).reverse()], { c: 'rgba(112,106,98,.24)' });
  for (const [pts, w] of [[R(-70, -52, -4), 0.05], [R(-34, -20, -3.4), 0.05], [[[-31, 1090.6], [-30.2, 1092.4], [-31.4, 1093.6]], 0.06], [[[-25.6, 1090.4], [-23.4, 1091.6]], 0.05], [R(0, 14, 3.2), 0.05], [[[3.4, 1096.4], [5.4, 1099.4], [6, 1101]], 0.05], [R(28, 44, -4.4), 0.05], [R(56, 70, 3.6), 0.05], [R(66, 82, -3.2), 0.05]]) M('crack', pts, { w });
  M('stain', R(-60, -20, 3.4), { w: 0.8 }); M('stain', R(10, 60, 3.4), { w: 0.8 }); M('stain', R(20, 80, -2), { w: 0.7 });
  // the mouth of the south lane: old blocks broken off towards the road, sand over them
  M('break', [[-38.6, 1090.2], [-34, 1090], [-29.6, 1089.7], [-25, 1089.2]], { w: 0.5 }); M('silt', [[-39, 1088.4], [-34, 1087.6], [-30, 1087], [-26, 1086.4]], { w: 1.4, c: '158,142,124' }); M('silt', [[-26, 1084], [-25.8, 1072], [-25.4, 1056]], { w: 0.8, c: '160,140,114' });
  M('silt', [[-8, 1104.4], [2, 1104.4], [12, 1103.6], [19, 1103]], { w: 1.4, c: '150,128,108' }); M('silt', [[52, 1097.4], [62, 1095], [73, 1092.2]], { w: 2, c: '168,144,118' });
  // yellow lines on the forecourt of the dark office building (L 180, N 180)
  for (const [a, b] of [[[48.6, 1078.4], [47.2, 1071.4]], [[60.4, 1075.4], [59.4, 1069.8]], [[41.4, 1079.6], [40.6, 1073]]]) M('paint', [a, b], { w: 0.14, a: 0.8, c: 'rgba(206,154,66,.95)' });
  // plants: where they grow was seen, how each one stands is made up
  const noise = (i, q) => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }, odd = (i, q) => ((i * q + 3) % 23) / 23; let i = 0; const B = (e, n, r, kind = 'broad', tone = 1) => { i++; P.shrubs.push({ e, n, r, kind, tone: tone * (0.92 + 0.2 * odd(i, 13)), N: 32 }); }, T = (e, n, s) => { i++; P.tufts.push({ e, n, s }); };
  for (const q of [
    // garden of the yellow house
    [-53.4, 1086.6, 0.9, 'broad', 1], [-51, 1085.4, 1, 'broad', 0.95], [-49, 1087, 0.7, 'broad', 1.1], [-47.4, 1085.2, 1, 'fine', 1.1], [-45.6, 1086.8, 0.7, 'broad', 1.05], [-44, 1084.6, 1.1, 'fine', 1.15], [-41.6, 1085.6, 0.8, 'broad', 1.1], [-40.8, 1083.4, 1, 'broad', 1], [-42.6, 1079.4, 1.3, 'broad', 0.9], [-48.4, 1081, 1.4, 'broad', 0.9], [-46, 1077, 1.4, 'broad', 0.85], [-60.4, 1086.6, 0.8, 'broad', 1], [-61.8, 1084.8, 1, 'broad', 0.95],
    // corner bed
    [-21.4, 1085.2, 0.6, 'broad', 1.05], [-20, 1084.4, 0.8, 'broad', 1.1], [-18.6, 1084.8, 0.9, 'broad', 1.1], [-16.6, 1083.8, 1, 'fine', 1.15], [-19.4, 1082, 1.2, 'broad', 0.9], [-16, 1081, 1.3, 'broad', 0.85], [-12.6, 1082.4, 1.2, 'broad', 0.85], [-21, 1077.4, 1.4, 'broad', 0.8], [-17.6, 1075, 1.5, 'broad', 0.75], [-12.4, 1075.6, 1.5, 'broad', 0.75], [-21.8, 1069, 1.4, 'broad', 0.75], [-21, 1064.6, 1.4, 'broad', 0.75], [-17, 1067, 1.5, 'broad', 0.75],
    // bed beside the drive of the tall flats, along the cream wall
    [-8.4, 1105.6, 0.55, 'broad', 1.15], [-7.6, 1106.2, 0.6, 'broad', 1.2], [-8, 1107.4, 0.6, 'broad', 1.1], [-7, 1108.4, 0.5, 'fine', 1.1], [-8.8, 1108.6, 0.6, 'broad', 1], [0.6, 1106.4, 0.5, 'fine', 1.1], [10.9, 1105.6, 0.7, 'vine', 0.95], [11.4, 1105.9, 0.6, 'vine', 1], [13.6, 1105.6, 0.4, 'broad', 1], [15.4, 1105.4, 0.4, 'fine', 1.05],
    // low wall at the side road, behind it, before the plank fence
    [46.6, 1112, 0.6, 'broad', 1.15], [47.2, 1115, 0.6, 'broad', 1.1], [47.7, 1118, 0.7, 'broad', 1.15], [45.8, 1103.8, 0.4, 'fine', 1.2], [51, 1100.8, 0.5, 'broad', 0.95], [51.2, 1102.6, 0.6, 'broad', 0.9], [49.6, 1127, 0.8, 'broad', 0.9], [50.8, 1130, 1, 'broad', 0.85], [51.6, 1136, 1.1, 'broad', 0.8], [59, 1139, 1.1, 'broad', 0.8],
    // yard behind the old plaster wall
    [75.8, 1091.2, 0.9, 'broad', 1.1], [77.8, 1091, 0.9, 'broad', 1.05], [79.4, 1090.8, 0.8, 'broad', 1.1], [81.6, 1091.6, 0.9, 'broad', 1], [75.4, 1094.4, 0.9, 'broad', 0.95],
    // bed before the brown flats
    [68.9, 1069, 0.5, 'broad', 1.05], [69.6, 1067.8, 0.7, 'broad', 1], [70.4, 1068.8, 0.6, 'broad', 1.1], [71.8, 1067.4, 0.7, 'broad', 1.05], [72.6, 1068.4, 0.7, 'broad', 1.15], [73.4, 1067.2, 0.7, 'broad', 1], [74.6, 1069.2, 0.5, 'broad', 1.15], [70.8, 1066.8, 0.8, 'broad', 0.9],
    // before the grey flats
    [91.6, 1066.6, 0.8, 'broad', 1.05], [93, 1066.4, 0.9, 'broad', 0.95], [95.6, 1064.8, 1.1, 'broad', 0.9], [98.6, 1064, 1, 'broad', 0.9],
    // behind the ramp of the office building
    [35.6, 1066, 0.9, 'broad', 0.85], [34.8, 1062, 1.2, 'broad', 0.8], [35.4, 1057, 1.3, 'broad', 0.75]]) B(...q);
  for (const [a, b, m, w] of [[[-61, 1088], [-41, 1086.8], 220, 1.8], [[-61, 1084], [-41, 1082.6], 200, 4], [[-61, 1074], [-41, 1073], 200, 14], [[-21.6, 1086.2], [-9, 1085.8], 300, 1.2], [[-22.4, 1084.4], [-10, 1084], 240, 2], [[-22.6, 1074], [-10, 1073], 160, 14], [[2, 1105.8], [20, 1104.9], 70, 0.7], [[-13, 1104.6], [-9.6, 1104.4], 34, 0.9], [[75.6, 1090.6], [90, 1087.2], 90, 1.6], [[51.4, 1098.6], [59, 1096.8], 40, 0.5], [[68.8, 1068.8], [76, 1067.4], 150, 1.6], [[-72, 1098.5], [-46.9, 1097.75], 16, 0.7], [[-30, 1097], [-16, 1096.2], 12, 0.7], [[34, 1090.6], [64, 1083.7], 20, 0.7], [[45.4, 1102.4], [48.2, 1120], 60, 0.5]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L, y = (b[0] - a[0]) / L; for (let q = 0; q < m; q++) { const t = (q + noise(q, 1)) / m, d = (noise(q, 2) - 0.5) * w; T(a[0] + (b[0] - a[0]) * t + x * d, a[1] + (b[1] - a[1]) * t + y * d, 0.1 + 0.24 * noise(q, 3) ** 1.5); } }
  return P;
}
