// What the pictures of Kadri Kambala Road at Kadri Road show and the form of place.json has no word for: the lie of the land beside the street, covers, sand, joints, shapes of the trees, plants, and vehicles that stood there.
// Only for the picture; what counts stands in place.json and in src/data. Street View, May 2025, looked at 2026-12-31.
import { toMetres } from '../../geo.js';
import { DENSE, LIGHT, BUSH } from '../georgefernandes3/draw.js';
import RECORDS from '../../data/street/kadrikambalasouth.json' with { type: 'json' };

/** Height of the road by its northing, as in place.json: ESTIMATED from the whole metres that Street View gives. */
const ROAD = [[212.5, -0.9], [240, -1], [285, -1], [305, -0.85], [320, -0.5], [335, -0.1], [350, 0.1], [365, 0.4], [381, 0.65]];
export const roadAt = (n) => { let i = 1; while (i < ROAD.length - 1 && ROAD[i][0] < n) i++; const [a, x] = ROAD[i - 1], [b, y] = ROAD[i]; return x + (y - x) * Math.max(0, Math.min(1, (n - a) / (b - a))); };
/** Middle of the road by its northing. */
const MID = [[212.5, 564], [220, 565.4], [227, 567.1], [232.4, 568.5], [238.5, 569.07], [243.4, 569.56], [247.7, 570.34], [256, 571.67], [261.4, 572.56], [268.8, 573.48], [279.4, 574.48], [287.8, 575.19], [296.9, 575.5], [303.1, 575.5], [310.7, 575.1], [323, 574.6], [330.3, 574.09], [337.3, 573.59], [344.3, 573.09], [352, 572.59], [363.5, 571.57], [374.4, 570.48], [380, 569.84]];
export const mid = (n) => { let i = 1; while (i < MID.length - 1 && MID[i][0] < n) i++; const [a, x] = MID[i - 1], [b, y] = MID[i]; return x + (y - x) * (n - a) / (b - a); };

/** Vehicles that stood there: [kind, e, n, compass, extras], each read from one or two positions: ESTIMATED. They are only for the picture and are not counted; where they park is on record. */
const STANDING = [
  ['suv', 581, 341.6, 92, { color: '#e6e8e8' }], ['hatch', 581.2, 338.4, 90, { color: '#eceeee' }], ['ace', 580.8, 334.6, 274, { color: '#d99a2c' }], ['suv', 581, 329, 92, { color: '#1d1f22' }], ['scooter', 582.4, 345.4, 200, { i: 3 }], ['scooter', 583, 351.6, 130, { i: 1 }],
  ['scooter', 568, 269, 350, { i: 3 }], ['hatch', 561, 357.4, 268, { color: '#e2e4e4' }], ['bike', 584.6, 318.4, 180, { i: 2 }], ['bike', 585.8, 318.5, 176, { i: 0 }],
];
/** Ground that was looked through tree by tree: no guessed trees of the city map here. [e, n, r] */
const CLEARED = [540, 554, 568, 582, 596, 610].flatMap((e) => [224, 238, 252, 266, 280, 294, 308, 322, 336, 350, 364, 378, 390].map((n) => [e, n, 11]));
/** The land beside the street lies about as high as the street itself, where the satellite survey gives up to 3 m more or less (roofs and tree tops). ESTIMATED. */
const LAND = (() => { const e = 530, n = 200, step = 5, nx = 21, ny = 42, h = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) h.push(+(roadAt(n + j * step) - 0.05).toFixed(2)); return { e, n, step, nx, ny, edge: 14, h }; })();

const LEAFY = { ...DENSE, tone: 1.22, density: 17, size: 0.72 }, TALL = { ...DENSE, r: 0.13, fork: 1.7, tone: 1.08, density: 15, size: 0.6, bark: '#6b5a49', crown: [[0, 5.1, 0, 1.2, 0.9], [1.2, 4.4, 0.6, 1.2, 0.9], [-1.1, 4.3, -0.6, 1.2, 0.9], [0.5, 3.6, -1.1, 1.1, 0.9], [-0.6, 3.5, 1.1, 1.1, 0.9]] };
const CREEPER = { ...DENSE, r: 0.2, fork: 1.9, tone: 0.62, density: 21, size: 0.42, bark: '#4c4a38', crown: [[0.2, 5.3, 0, 1.2, 0.6], [1.7, 5.2, 0.6, 1.3, 0.5], [2.8, 4.9, 0.2, 1.1, 0.45], [1.2, 5, -1.3, 1.1, 0.5], [-1.1, 5.1, 0.4, 1, 0.5], [0.7, 4.5, 0.3, 0.9, 0.9], [-0.6, 4.4, -0.3, 0.9, 0.9], [0.1, 3.6, 0.1, 0.55, 0.8], [0, 2.8, 0, 0.42, 0.8], [0.05, 2, 0, 0.4, 0.8], [0, 1.2, 0, 0.42, 0.8], [0, 0.5, 0, 0.5, 0.6]] };

/** Walls with a shape of their own, for street.js: filled by draw(). */
export const WALLS = [];

/** Takes the place as fromMap() gives it and adds what is drawn on top. */
export function draw(P) {
  Object.assign(P, { computers: true /* closed on phones: they do not build it */, seed: 9040 /* a dice of its own, so that no parked vehicle elsewhere moves */, cleared: CLEARED, standing: STANDING, boards: [], marks: [], lids: [], bollards: [], cabinets: [], tufts: [], shrubs: [], pots: [], lands: [LAND] });
  P.dips = [{ at: [566.1, 269.6], deg: 270, run: 0.9, drop: 1.3, keep: 8, back: 2.5, wide: 7, edge: 1.4 }]; // the tiled house stands lower than the walk
  P.areas.push({ p: [[571.6, 235], [575, 232.6], [577.4, 231.4], [570.6, 224], [568, 226]], surface: 'concrete' }, { p: [[555, 219.4], [560, 222.4], [563.4, 229.4], [566, 226], [562, 217]], surface: 'concrete' }); // both rounded corners of the mouth: the road, no place of their own
  // beyond the barricades the street goes on: PLACEHOLDER, its course from the map (way 131993103), everything else estimated; in no list and no count
  const ON = { surface: 'concrete', slab: true, grey: 0.6, verge: 0.4, flatL: 6, flatR: 6, blend: 20, foot: {}, basis: 'estimated', placeholder: true };
  P.side = [{ id: 'on-kksnorth', name: 'Kadri Kambala Road, going on', pts: [[569.84, 380, 0.63], [567.6, 392, 0.7], [565.4, 404, 0.6], [560.6, 424, 0.2], [553.6, 449.2, -0.8], [545.1, 491.2, -3.6], [541, 511.3, -5.2]], left: 4.3, right: 4.5, ...ON }, { id: 'on-kkskadri', name: 'Kadri Road, going on', pts: [[612, 240.5, -0.5], [631, 260, 0], [650.8, 279.5, 0.8], [662, 288, 1.2], [699, 306, 2.4]], left: 8.6, right: 7.4, ...ON }];
  const M = (k, pts, o) => P.marks.push({ k, pts, ...o });
  for (const R of P.roads) Object.assign(R, /-kadri$/.test(R.id) ? { flatL: 5, flatR: 12, blend: 14 } : { flatL: 3, flatR: 3, blend: 9 }, /-(1|kadri)$/.test(R.id) ? { joins: 'kadri-kambala' } : {});
  for (const r of RECORDS) { if (r.kind !== 'drain') continue; const [e, n] = toMetres(r.lon, r.lat), a = mid(n + 1) - mid(n - 1), c = Math.hypot(a, 2), walk = /walk/.test(r.what), yard = /forecourt|paving/.test(r.what); P.lids.push({ e, n, kind: r.form === 'grate' ? 'grate' : 'plate', w: r.width_m, l: r.length_m || r.width_m, dir: [a / c, 2 / c], lay: r.form === 'grate' ? true : 'along', ...(r.form !== 'grate' && { color: walk || yard ? '#4a4540' : '#8b857a', ...(yard && { up: 0.03 }) }) }); }
  for (const R of P.roads) for (const s of ['l', 'r']) if (R.foot[s]) Object.assign(R.foot[s], { painted: false /* worn paint: kerbs() in street.js */, look: s === 'l' ? 'conc' : 'flag', tint: s === 'l' ? '#a8977f' : '#8f867c', block: 0.6 });
  P.roads.find((R) => /-kadri$/.test(R.id)).foot = {};
  for (const p of P.poles) p.color = p.map.material === 'steel' ? '#4a4640' : /^Shorter/.test(p.map.note) ? '#8d8779' : '#5d544a';
  for (const l of P.lamps) if (/on the line pole/.test(l.map.note)) l.bare = true;
  { const own = (w) => /^(Low railing of bent|Low rough wall|White wall of the white|Slanting old|Low cream wall panels|Thick gate block|Cream wall with four|Old wall with black mould before the pink|Yellow-grey wall|Low yellow wall|Wall of upright|Wall of laterite|Rusty posts|Low old parapet|Slanting old|Old parapet with moss|White wall with piers|White wall along the side|White wall beside the entry|Old high wall)/.test(w.map.note || ''); P.drawnWalls = [...P.walls, ...P.rails].filter(own); /* built in street.js, still records */ WALLS.splice(0, WALLS.length, ...P.drawnWalls); P.walls = P.walls.filter((w) => !own(w)); P.rails = P.rails.filter((w) => !own(w)); }
  for (const t of P.trees) { const note = t.map.note || '', H = t.map.height_m, as = (shape) => Object.assign(t, { shape, s2: H / 5.9 }), odd = ((Math.abs(t.e * 7 + t.n * 3) % 10) - 5) * 0.14;
    if (/^Golden cane/.test(note)) Object.assign(t, { palm: 'cane', H: H - 1.6, lean: [0.2, 0.1] }); else if (/^Young coconut/.test(note)) Object.assign(t, { palm: 'coconut', H: 1.4, lean: [0.3, 0.1] }); else if (t.kind === 'palm') Object.assign(t, { palm: 'coconut', H: H - 2.2, lean: /leans over the wall/.test(note) ? [1.5, -0.4] : /that leans,/.test(note) ? [2.6, -1.2] : [odd, 0.4] });
    else if (/^Clump of bananas/.test(note)) Object.assign(t, { plant: 'banana', H }); else if (/^Mango/.test(note)) Object.assign(t, { plant: H > 10 ? 'mangofull' : 'mango', H }); else as(/creepers/.test(note) ? CREEPER : /forked|^Tall tree behind/.test(note) ? TALL : /large leaves/.test(note) ? LEAFY : /^(Bush|Dense light|Bright)/.test(note) ? BUSH : /[Ll]ight green|Bamboo/.test(note) ? LIGHT : DENSE); }
  // sand along the edges, joints, cracks, stains
  const R = (a, b, d) => { const o = []; for (let n = a; n <= b + 0.01; n += Math.max(2, (b - a) / 6)) o.push([mid(n) + d, n]); return o; };
  for (const [a, b, d, w, c] of [[238, 262, -3.9, 0.8, '172,142,110'], [262, 290, -3.9, 0.9, '168,138,106'], [290, 330, -3.9, 0.6, '170,140,108'], [330, 379, -3.9, 0.7, '178,142,110'], [242, 262, 3.2, 1.1, '146,116,88'], [262, 295, 4, 1.4, '140,108,80'], [296, 312, 4.3, 0.4, '160,132,104'], [320, 348, 4.1, 0.4, '150,138,122'], [350, 366, 4, 0.6, '160,130,104'], [366, 379, 4, 0.6, '160,128,100']]) M('silt', R(a, b, d), { w, c });
  M('patch', [[575.2, 360.2], [576.3, 360.4], [575.8, 366.8], [574.5, 366.6]], { c: 'rgba(176,92,52,.55)' }); M('patch', [[569.4, 226.8], [573.8, 228.6], [575, 231.6], [571.4, 232.6], [568.6, 230]], { c: 'rgba(58,56,54,.5)' });
  M('patch', [[561.6, 223.2], [564.4, 222.8], [565, 225.4], [562.4, 226]], { c: 'rgba(66,60,54,.6)' }); M('break', [[562, 224.8], [563, 224], [564.4, 224]], { w: 1.6 }); M('break', [[575.4, 314.6], [577.6, 314.8], [579.6, 315]], { w: 0.7 }); M('silt', [[575.2, 314.6], [579.8, 315]], { w: 1, c: '170,140,108' }); M('break', [[573.2, 374.8], [573.6, 375]], { w: 0.35 });
  for (const [a, b, d] of [[240, 262, 0.6], [262, 296, 0.3], [296, 330, -0.2], [330, 379, 0]]) M('joint', R(a, b, d), {}); for (const [pts, w] of [[R(252, 262, 2), 0.05], [R(276, 288, -2), 0.05], [R(334, 342, 2.2), 0.05], [R(356, 368, 1.6), 0.05]]) M('crack', pts, { w }); M('stain', R(244, 300, -1.8), { w: 0.7 }); M('stain', R(300, 378, -1.8), { w: 0.7 }); M('stain', R(300, 378, 2), { w: 0.7 });
  // plants: where they grow was seen, how each one stands is made up
  const noise = (i, q) => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }; let i = 0; const B = (e, n, r, kind = 'broad', tone = 1) => { i++; P.shrubs.push({ e, n, r, kind, tone: tone * (0.92 + 0.2 * noise(i, 13)), N: 32 }); };
  const row = (a, b, m, w, r, kind, tone) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L, y = (b[0] - a[0]) / L; for (let q = 0; q < m; q++) { const t = (q + noise(q, 21)) / m, d = (noise(q, 22) - 0.5) * w; B(a[0] + (b[0] - a[0]) * t + x * d, a[1] + (b[1] - a[1]) * t + y * d, r * (0.7 + 0.6 * noise(q, 23)), kind, tone); } };
  row([563, 244.6], [563.9, 255], 14, 1, 0.8, 'broad', 1.1); row([561.4, 245.6], [562, 254], 8, 1.4, 0.8, 'fine', 1.05); row([565, 261.6], [563.8, 261.2], 3, 0.4, 0.5, 'broad', 1.35);
  row([575.4, 237.4], [578.4, 255], 20, 1.2, 0.95, 'broad', 1.08); row([578.8, 255], [580.6, 265], 12, 1, 1.1, 'broad', 1); row([580.9, 266.4], [584.1, 295], 46, 1.4, 1, 'broad', 1.12); row([582.4, 267], [585.6, 294], 34, 3, 1.4, 'broad', 0.95); row([587, 266], [590, 294], 24, 5, 1.7, 'broad', 0.82); row([577.2, 234.8], [585, 238], 12, 2, 1.1, 'broad', 1); row([586, 231], [589, 236], 8, 2, 1, 'broad', 0.8);
  row([582.4, 296.4], [582.2, 308], 12, 0.7, 0.55, 'broad', 1.05); row([563.6, 353], [558.6, 353.6], 10, 0.5, 0.55, 'broad', 1.2); row([562.3, 366.8], [561, 379], 18, 1, 0.72, 'broad', 1.15); row([560, 367], [558.6, 379], 14, 2, 1.15, 'broad', 1); row([562.5, 358.8], [562.2, 363], 7, 0.8, 0.6, 'broad', 1.05); row([579.4, 367], [578.4, 380], 9, 1.2, 0.8, 'fine', 1.1); row([566.6, 292.8], [562, 292.6], 5, 0.5, 0.45, 'broad', 1.1); row([566.8, 296], [567, 309], 5, 0.6, 0.6, 'broad', 1.15);
  row([571, 382.6], [580, 386], 8, 2, 0.9, 'broad', 0.8); row([561.6, 383], [556, 394], 14, 4, 1.1, 'broad', 0.95);
  const T = (a, b, m, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L, y = (b[0] - a[0]) / L; for (let q = 0; q < m; q++) { const t = (q + noise(q, 1)) / m, d = (noise(q, 2) - 0.5) * w; P.tufts.push({ e: a[0] + (b[0] - a[0]) * t + x * d, n: a[1] + (b[1] - a[1]) * t + y * d, s: 0.1 + 0.24 * noise(q, 3) ** 1.5 }); } };
  T([573, 243.6], [577, 263], 70, 0.8); T([577.4, 266], [581, 294], 110, 0.8); T([582, 267], [586, 294], 240, 5); T([575, 238], [579, 262], 120, 3); T([572, 235.6], [578, 233], 40, 1.6); T([566.8, 326.4], [560.4, 325.4], 30, 1); T([562.6, 368], [560, 379], 90, 3); T([577.7, 367], [576.9, 380], 26, 0.4);
  return P;
}
