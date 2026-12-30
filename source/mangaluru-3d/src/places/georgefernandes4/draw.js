// What the pictures of George Fernandes Road before the market show and the form of place.json has no word for: covers, sand, cracks, shapes of the trees, plants, and vehicles that stood there.
// Only for the picture; what counts stands in place.json and in src/data. Street View, May 2025, looked at 2026-12-30. The lie of the land is in the grid of georgefernandes3 (draw.js), which reaches as far as the junction.
import { toMetres } from '../../geo.js';
import { DENSE, LIGHT, BUSH, mid } from '../georgefernandes3/draw.js';
import RECORDS from '../../data/street/georgefernandes4.json' with { type: 'json' };

/** Vehicles that stood there: [kind, e, n, compass, extras]. Each read from one or two positions: ESTIMATED. They are only for the picture and are not counted; where they park is on record. */
const STANDING = [
  // north side: before the office building, in the yard of the peach flats, before the cream block, the corner building and the large flats
  ['hatch', 129.4, 1080, 196, { color: '#4f9fb0' }], ['hatch', 133.4, 1079.2, 193, { color: '#3f4347' }], ['sedan', 136, 1078.6, 193, { color: '#1f2124' }], ['hatch', 145.4, 1076, 14, { color: '#c9ccce' }], ['tall', 151.6, 1079, 194, { color: '#eceeee' }], ['sedan', 157, 1073, 100, { color: '#dcdede' }],
  ['ace', 175, 1066.6, 103, { color: '#1f6f86' }], ['scooter', 179.4, 1069.2, 200, { i: 2 }], ['scooter', 180.4, 1068.9, 204, { i: 0 }], ['bike', 181.5, 1068.6, 196, { i: 1 }],
  ['bike', 200.8, 1062.6, 200, { i: 2 }], ['bike', 204, 1061.8, 230, { i: 0 }], ['hatch', 210.4, 1058, 101, { color: '#a02a2c' }], ['scooter', 227.4, 1055, 160, { i: 3 }], ['sedan', 235.4, 1054.2, 110, { color: '#3a3f45' }], ['sedan', 240, 1053.2, 285, { color: '#1c1e21' }],
  // south side: at the kerb, on the forecourt of the market
  ['hatch', 95, 1070.4, 283, { color: '#8d9194' }], ['sedan', 123.6, 1063.5, 283, { color: '#eceeee' }], ['scooter', 134.2, 1060.3, 270, { i: 0 }], ['scooter', 149.4, 1057.3, 268, { i: 4 }], ['hatch', 156.4, 1055.8, 283, { color: '#eef0f0' }],
  ['bike', 205.6, 1038.8, 40, { i: 2 }], ['bike', 207, 1038.4, 36, { i: 0 }], ['bike', 216.4, 1036.6, 60, { i: 1 }], ['bike', 217.8, 1036.2, 56, { i: 3 }], ['scooter', 224.3, 1035, 20, { i: 2 }], ['scooter', 225.6, 1034.8, 14, { i: 0 }], ['hatch', 221.2, 1036, 190, { color: '#eef0f0' }], ['scooter', 229.2, 1034, 10, { i: 1 }], ['bike', 232, 1033.6, 90, { i: 2 }], ['bike', 234, 1033, 80, { i: 0 }],
];
const ROUND = { ...DENSE, tone: 1.12, density: 15, size: 0.66 }, TALL = { ...DENSE, r: 0.13, fork: 1.4, tone: 0.8, density: 20, size: 0.56, bark: '#6b5a49', crown: [[0, 5.1, 0, 0.9, 1.3], [0.6, 4.3, 0.4, 1.1, 1.2], [-0.6, 4.1, -0.4, 1.1, 1.2], [0.4, 3.3, -0.6, 1.1, 1.2], [-0.5, 3.1, 0.6, 1.1, 1.2], [0.2, 2.3, 0.2, 1, 1.1]] };
/** Lamps on the divider [e, n]: filled by draw() for street.js. */
export const LAMPS = [];
/** Ground that was looked through tree by tree: no guessed trees of the city map here. [e, n, r] */
const CLEARED = [102, 116, 130, 144, 158, 172, 186, 200, 214, 228, 242, 256].flatMap((e) => [1036, 1050, 1064, 1078, 1092, 1106, 1120].map((n) => [e, n, 11]));

/** Takes the place as fromMap() gives it and adds what is drawn on top. */
export function draw(P) {
  Object.assign(P, { computers: true /* closed on phones: they do not build it */, seed: 8000 /* a dice of its own, so that no parked vehicle elsewhere moves */, cleared: CLEARED, standing: STANDING, boards: [], marks: [], lids: [], bollards: [], cabinets: [], tufts: [], shrubs: [], pots: [] });
  for (const R of P.roads) Object.assign(R, { flatL: 3, flatR: 3, blend: 9 });
  const M = (k, pts, o) => P.marks.push({ k, pts, ...o });
  for (const r of RECORDS) { const [e, n] = toMetres(r.lon, r.lat); if (r.kind === 'street-furniture' && r.item === 'bollard') P.bollards.push({ e, n, h: 0.95, w: 0.17 }); if (r.kind !== 'drain' || r.state !== 'seen' || !['grate', 'manhole'].includes(r.form)) continue; const s = 0.22, c = Math.hypot(1, s); if (/divider/.test(r.what)) continue; P.lids.push({ e, n, kind: r.form === 'grate' ? 'grate' : r.lid === 'round' ? 'round' : 'plate', w: r.width_m, l: r.length_m || r.width_m, dir: [1 / c, -s / c], lay: r.form === 'grate' ? true : 'along', ...(r.form !== 'grate' && r.lid !== 'round' && (/outline/.test(r.what) ? { color: '#847a6e', up: 0 } : { color: '#403a35', up: 0.006 })) }); }
  for (const R of P.roads) { const { l, r } = R.foot; if (l) Object.assign(l, { painted: false /* worn paint: kerbs() in street.js */, look: 'flag', tint: '#a08f7c', block: 0.6 }); if (r) Object.assign(r, { ...(/-[67]$/.test(R.id) && { h: 0.07 /* nearly flush before the market */ }), painted: false, look: 'flag', tint: '#a39a8e', block: 0.6 }); }
  for (const l of P.lamps) { l.heads = [[1.5, 0, 0], [-1.5, 0, 0]]; LAMPS.push([l.e, l.n]); } // one head over each carriageway
  for (const R of P.roads) if (R.median) R.median.own = true; // drawn in street.js block by block
  for (const p of P.poles) p.color = p.map.material === 'steel' ? '#8f9290' : /pale/.test(p.map.note) ? '#aca79c' : /dark/.test(p.map.note) ? '#4f463e' : '#8b8378';
  for (const z of P.zebras) { const R = P.roads.find((q) => q.id === z.road); z.r = /-6$/.test(z.road) ? [0.75, R.right - 0.5] : [0.5 - R.left, -0.75]; z.w = 2.9; } // over one half of the road only
  { const own = (w) => /^(Low brown wall before the cream|Fence of blue-grey sheets|Brown-grey wall of the restaurant|East end of the low wall)/.test(w.map.note || ''); P.drawnWalls = P.walls.filter(own); /* built in street.js, still records */ P.walls = P.walls.filter((w) => !own(w)); }
  for (const w of P.walls) { const t = w.map.note || ''; if (/^Purple wall with/.test(t)) w.piers = { step: 3.2, w: 0.42, up: 0.03, color: '#c47d84' }; if (/^Last piece of the purple/.test(t)) w.piers = { step: 3.4, w: 0.42, up: 0.03, color: '#c47d84' }; }
  for (const t of P.trees) { const note = t.map.note || '', H = t.map.height_m, as = (shape) => Object.assign(t, { shape, s2: H / 5.9 });
    if (/^Bamboo/.test(note)) Object.assign(t, { palm: 'cane', H: H - 1.6, lean: [0.2, 0.1] }); else if (/^Young coconut/.test(note)) Object.assign(t, { palm: 'coconut', H: 1.2, lean: [0.2, 0.1] }); else if (t.kind === 'palm') Object.assign(t, { palm: 'coconut', H: H > 12 ? H - 1.5 : H - 2.4, lean: /leans to the west/.test(note) ? [-1.8, 0.3] : [((Math.abs(t.e * 7) % 10) - 5) * 0.16, 0.4] });
    else if (/^Mango/.test(note)) Object.assign(t, { plant: 'mango', H }); else as(/^Slender/.test(note) ? TALL : /round light/.test(note) ? ROUND : /^Bush/.test(note) ? BUSH : /^(Light green|Thin)/.test(note) ? LIGHT : DENSE); }
  // sand along the edges and the divider, paler strips, cracks, stains
  const R = (a, b, d) => { const o = []; for (let e = a; e <= b + 0.01; e += Math.max(2, (b - a) / 6)) o.push([e, mid(e) + d * 1.03]); return o; }, W = (pts, w, a = 0.85) => M('paint', pts, { w, a, c: 'rgba(222,219,208,.95)' });
  for (const [a, b, d, w, c] of [[84, 114, -6.4, 0.6, '172,140,108'], [114, 163, -6.6, 0.5, '168,140,110'], [163, 190, -6.6, 0.7, '160,134,106'], [198, 240, -6.5, 0.5, '160,140,116'], [84, 124, 6.5, 0.8, '162,134,106'], [125, 140, 7, 0.5, '160,136,110'], [141, 163, 6.4, 0.6, '162,134,106'], [163, 181, 6.8, 0.8, '160,138,112'], [198, 243, 6.8, 0.6, '162,138,110']]) M('silt', R(a, b, d), { w, c });
  for (const d of [-0.55, 0.55]) { M('silt', R(84, 178, d), { w: 0.4, c: '128,112,92' }); M('silt', R(199, 244, d), { w: 0.4, c: '128,112,92' }); } for (const e of [92, 118, 144, 168, 206, 226]) M('patch', [...R(e, e + 14, 3), ...R(e, e + 14, 4.4).reverse()], { c: 'rgba(112,106,98,.2)' });
  for (const [pts, w] of [[R(88, 104, 3.4), 0.05], [R(112, 124, -3.6), 0.05], [R(128, 146, 3.8), 0.05], [R(150, 160, -3), 0.05], [R(166, 178, 4), 0.05], [[[186, 1060], [188.4, 1056], [190, 1052]], 0.05], [R(204, 220, 3.4), 0.05], [R(226, 240, -3.8), 0.05]]) M('crack', pts, { w });
  M('stain', R(90, 150, 3.2), { w: 0.8 }); M('stain', R(150, 176, 3.4), { w: 0.8 }); M('stain', R(200, 240, 3.2), { w: 0.8 }); M('stain', R(90, 240, -2.6), { w: 0.6 });
  M('patch', [[180.6, 1059.6], [182.4, 1061], [185.6, 1060], [187, 1057.8], [184.4, 1057], [181.4, 1057.8]], { c: 'rgba(148,128,104,.42)' }); M('break', [[181, 1059.4], [184, 1057.8], [186.4, 1058.4]], { w: 0.9 }); M('silt', [[182, 1061.4], [186.6, 1059.8]], { w: 1.2, c: '162,140,112' });
  M('silt', [[191.4, 1046.4], [196.6, 1045]], { w: 1.2, c: '164,140,112' }); M('silt', [[192.4, 1043], [193.4, 1034], [198, 1024]], { w: 1, c: '160,136,108' }); M('silt', [[114, 1080], [124, 1077.8]], { w: 1.4, c: '162,138,112' });
  // the two lines beside each row of bars
  for (const [e, w, a, b] of [[158.9, 3.6, 0.5, 6.5], [207.6, 3.9, -0.5, -6.4], [239.8, 3.7, 0.5, 6.8]]) for (const q of [-w / 2, w / 2]) W([[e + q, mid(e + q) + a], [e + q + a * 0.22, mid(e + q) + b]], 0.2);
  // plants: where they grow was seen, how each one stands is made up
  const noise = (i, q) => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }; let i = 0; const B = (e, n, r, kind = 'broad', tone = 1) => { i++; P.shrubs.push({ e, n, r, kind, tone: tone * (0.92 + 0.2 * noise(i, 13)), N: 32 }); }, T = (e, n, s) => { i++; P.tufts.push({ e, n, s }); };
  for (const q of [
    // strip of the cream flats, yard of the restaurant, way behind the black gate
    [98, 1085, 0.4], [101, 1084.4, 0.4, 'fine'], [104.4, 1083.8, 0.45], [107, 1083.4, 0.4, 'fine'], [114.6, 1092, 1], [116.6, 1091, 0.9, 'broad', 0.9], [119.4, 1090.6, 1, 'broad', 1.1], [121.4, 1091.4, 1, 'fine', 1.1], [122.4, 1081, 0.6, 'broad', 1.25], [123.2, 1084, 0.8, 'broad', 1.1], [125.6, 1086, 0.9, 'broad', 0.9], [124.6, 1089, 1, 'broad', 0.9], [125.8, 1080.4, 0.5, 'fine', 1.1], [139.6, 1073.8, 0.3, 'vine'],
    // before the grey flats, at the drive
    [96, 1064.4, 0.9, 'broad', 0.9], [100.6, 1063.6, 0.9, 'broad', 1], [103, 1063, 1, 'fine', 1.15], [106, 1062.6, 1, 'fine', 1.2], [108, 1062.2, 0.8, 'fine', 1.2], [105.4, 1064.7, 0.5, 'vine', 1.1], [107.4, 1064.3, 0.5, 'vine', 1.1], [113.1, 1061.6, 0.5, 'fine', 1.1],
    // beside the white house, behind the purple wall
    [140, 1053.6, 0.35, 'broad', 1.1], [141.4, 1053.4, 0.35, 'fine', 1.2], [138.2, 1054, 0.5, 'broad', 1.1], [146, 1053.4, 0.6, 'broad', 0.9], [167.4, 1048.6, 0.6, 'broad', 1.1], [169, 1048.2, 0.7, 'broad', 0.95], [170.6, 1047.6, 0.6, 'fine', 1.2], [172.6, 1047.4, 0.7, 'broad', 1.1], [174.6, 1046.8, 0.8, 'broad', 1.05], [176.6, 1046.4, 0.7, 'fine', 1.2], [178.6, 1045.8, 0.8, 'broad', 1], [180.2, 1045.4, 0.7, 'broad', 1.25], [182, 1045, 0.6, 'broad', 1.2], [168.4, 1045, 1.1, 'broad', 0.85], [170, 1041.6, 1.3, 'broad', 0.8], [174, 1040, 1.4, 'broad', 0.8], [178, 1041.6, 1.3, 'broad', 0.8], [181, 1039, 1.4, 'broad', 0.75], [184, 1040.6, 1.3, 'broad', 0.75], [187.6, 1041.6, 1, 'broad', 0.85], [167, 1040.6, 1, 'broad', 0.9], [160.6, 1046, 0.7, 'broad', 0.9], [161, 1042, 0.9, 'broad', 0.85],
    // lane beside the market
    [190.2, 1040, 1, 'broad', 0.85], [190.6, 1036, 1.2, 'broad', 0.8], [190.6, 1031, 1.3, 'broad', 0.8], [191, 1026, 1.3, 'broad', 0.8], [195.6, 1022.6, 1.2, 'broad', 0.8], [198.6, 1025.6, 0.9, 'broad', 0.9],
    // before the corner building, the fence of sheets, the slope beside the large flats
    [218, 1057.8, 0.6, 'broad', 1.1], [218.6, 1056.9, 0.5, 'broad', 1.2], [217.6, 1058.6, 0.7, 'fine', 1.1], [218.6, 1059.6, 1, 'broad', 0.9], [239.6, 1057.2, 0.4, 'broad', 1.1], [241.4, 1056, 0.4, 'fine', 1.2], [242.4, 1054.4, 0.35, 'broad', 1.2], [249, 1068, 1.1, 'broad', 0.9], [249.6, 1072, 1.3, 'broad', 0.85], [252, 1075, 1.4, 'broad', 0.8], [250.6, 1064, 0.9, 'broad', 0.95]]) B(...q);
  for (const [a, b, m, w] of [[[113.8, 1082], [113.8, 1092], 60, 1.4], [[114, 1080.4], [124, 1078.2], 40, 0.7], [[121.8, 1080], [125, 1090], 90, 2.4], [[91, 1066.6], [108.4, 1062.9], 120, 1.4], [[90, 1060], [108, 1056], 120, 8], [[166, 1049.6], [189, 1044.6], 240, 1.6], [[166, 1044], [189, 1040], 200, 7], [[166, 1034], [190, 1031], 120, 12], [[161.8, 1049], [164.6, 1048.6], 14, 2], [[191.4, 1042], [192.6, 1024], 90, 0.9], [[196.2, 1036.6], [201.6, 1024.4], 80, 0.8], [[216.6, 1058.6], [222.4, 1056.6], 130, 1.6], [[84, 1078.75], [178, 1056.9], 12, 0.6], [[199, 1052.2], [243, 1042.7], 7, 0.6], [[247.9, 1060], [249, 1074], 90, 1.6]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L, y = (b[0] - a[0]) / L; for (let q = 0; q < m; q++) { const t = (q + noise(q, 1)) / m, d = (noise(q, 2) - 0.5) * w; T(a[0] + (b[0] - a[0]) * t + x * d, a[1] + (b[1] - a[1]) * t + y * d, 0.1 + 0.24 * noise(q, 3) ** 1.5); } }
  return P;
}
