// What the pictures of Kadri Park Road at the gates of the park show and the form of place.json has no word for: red blocks where vehicles stand, painted lines, slopes of the raised crossings, covers, plants, and vehicles that stood there.
// Only for the picture; what counts stands in place.json and in src/data. Street View of May 2025, looked at 2026-12-29.
import { toMetres } from '../../geo.js';
import { shapeOf, landOf } from '../georgefernandeschurch/draw.js';
import { back } from '../kadripark/plan.js';
import { taken } from '../kadripark/grounds.js';
import RECORDS from '../../data/street/kadriparkmiddle.json' with { type: 'json' };

/** The road as one line [east, north, height, metres from the start], filled by draw(). */
export const LINE = [];
/** Rain trees and the trees of the same kind in the rings, filled by draw() and grown in build.js. */
export const GROWN = [];
/** Lamps, and the young trees in square beds: filled by draw(), drawn in build.js. */
export const LAMPS = [], BEDS = [], YOUNG = [];
/** The point s metres along the road and d metres to its right (left: minus), with the direction of the road and its height there. */
export const off = (s, d) => { let i = 1; while (i < LINE.length - 1 && LINE[i][3] < s) i++; const a = LINE[i - 1], b = LINE[i], L = b[3] - a[3], u = (b[0] - a[0]) / L, v = (b[1] - a[1]) / L, t = s - a[3]; return [a[0] + u * t + v * d, a[1] + v * t - u * d, u, v, a[2] + (b[2] - a[2]) * t / L]; };
/** The other way round: metres along the road and to its right. */
export const near = (e, n) => { let best = [1e9]; for (let i = 1; i < LINE.length; i++) { const a = LINE[i - 1], b = LINE[i], L = b[3] - a[3], u = (b[0] - a[0]) / L, v = (b[1] - a[1]) / L, t = Math.max(0, Math.min(L, (e - a[0]) * u + (n - a[1]) * v)), l = Math.hypot(a[0] + u * t - e, a[1] + v * t - n); if (l < best[0]) best = [l, a[3] + t, (e - a[0]) * v - (n - a[1]) * u]; } return [best[1], best[2]]; };
const at = (s, d) => off(s, d).slice(0, 2);
/** Single things from the records: where, along the road, and what the record says. */
export const seen = (kind, re) => RECORDS.filter((r) => r.state === 'seen' && (r.item || r.kind) === kind && re.test(r.what)).map((r) => { const p = toMetres(r.lon, r.lat), q = r.to && toMetres(...r.to); return { ...r, p, q, sd: near(...p), se: q && near(...q) }; });
/** The four raised crossings: start and end of the flat top, length of each slope. */
export const RISES = [[6.5, 9.5, 1.8], [89, 91.4, 1.9], [195.4, 198.2, 1.8], [284.15, 288.25, 2]];
/** Vehicles that stood there. ESTIMATED; not counted. */
const by = (kind, s, d, turn, o) => { const q = off(s, d); return [kind, q[0], q[1], Math.round((Math.atan2(q[2], q[3]) * 57.3 + turn + 720) % 360), ...(o ? [o] : [])]; };
const SHAPE = (r) => (r.form === 'grate' ? 'grate' : r.lid === 'round' ? 'round' : 'plate'), C = ['#c6cac8', '#5a5f63', '#8f9497', '#a5302a', '#c6cac8', '#6f5f4c', '#33373b'];

export function draw(P) {
  P.gates = P.gates.filter((g) => !/^North gate of the park/.test(g.map.note)); // stands open: drawn with the inside of the park (../kadripark/build.js)
  LINE.length = 0; for (const r of P.roads.filter((q) => /^kpm-\d/.test(q.id))) for (const q of r.pts) { const a = LINE.at(-1), l = a ? Math.hypot(q[0] - a[0], q[1] - a[1]) : 0; if (!a || l > 0.05) LINE.push([...q, a ? a[3] + l : 0]); }
  Object.assign(P, { computers: true /* closed on phones: they do not build it */, seed: 7681, cleared: Array.from({ length: 27 }, (_, i) => i * 15).flatMap((s) => [-34, -20, -6, 8, 22, 36].map((d) => [...at(s, d), 12])), boards: [], marks: [], lids: [], bollards: [], cabinets: [], tufts: [], shrubs: [], pots: [],
    standing: [by('suv', 71, -7, 200, { color: '#33373b' }), by('hatch', 76, 8.1, 90, { color: C[0] }), by('suv', 72.3, 8, 90, { color: C[0] }), ...[[256.6, -6.8], [257.7, -5.6], [258.5, -8], [260.6, -8.2], [261.2, -6], [262, -6.6]].map(([s, d], i) => by(i % 3 ? 'scooter' : 'bike', s, d, 80 + i * 9, { i })), ...[301.2, 302.6, 303.8, 305.4, 306.8, 312, 313.4, 315.6, 316.8, 318, 319.2, 320.4].map((s, i) => by(i % 5 === 2 ? 'bike' : 'scooter', s, -5.3, 72 + (i * 7) % 24, { i })),
      ...[[308.4, 'hatch', 6], [311, 'suv', 1], [313.6, 'suv', 5], [315.8, 'hatch', 3], [318, 'hatch', 0], [320.6, 'suv', 6]].map(([s, k, c]) => by(k, s, s === 315.8 ? 8.2 : 8.7, 90, { color: C[c] })), by('auto', 326.4, 5.6, 110), ...[[340.6, 'suv', 0], [347.4, 'auto', 0], [351, 'hatch', 3], [354, 'hatch', 2], [358.4, 'van', 0], [361.4, 'hatch', 5], [364.2, 'van', 2], [367.2, 'suv', 3], [370.2, 'mpv', 0], [373.6, 'van', 1], [379.6, 'mpv', 5], [385.4, 'van', 0], [388.4, 'sedan', 0]].map(([s, k, c], i) => by(k, s, 7.6, 88 + (i * 5) % 8, k === 'auto' ? undefined : { color: C[c] })),
      ...[[1233.4, 1331.4], [1236.2, 1330], [1239, 1328.8], [1242.6, 1327.2], [1245.6, 1325.8]].map(([e, n], i) => [i % 2 ? 'hatch' : 'suv', e, n, 25, { color: C[(i * 2) % 7] }]), ...[0, 1, 2, 3, 4].map((i) => ['scooter', 1250 + i * 0.95, 1329.4 - i * 0.4, 20, { i }])] });
  const M = (k, pts, o) => P.marks.push({ k, pts, ...o }), run = (a, b, d, step = 4) => { const o = []; for (let s = a; s < b; s += step) o.push(at(s, d)); o.push(at(b, d)); return o; };
  for (const r of RECORDS) { if (r.state !== 'seen' || r.kind !== 'drain' || r.to) continue; const [e, n] = toMetres(r.lon, r.lat), q = off(near(e, n)[0], 0); P.lids.push({ e, n, kind: SHAPE(r), w: r.width_m, l: r.length_m || r.width_m, dir: [q[2], q[3]] }); }
  for (const b of P.buildings) if (['kpmpergola', 'kpmpavilion', 'kpmshelter', 'kpmtiled', 'kpmstage'].includes(b.id)) b.onPosts = true; for (const r of P.roads) { r.joins = true; for (const f of [r.foot.l, r.foot.r]) if (f) Object.assign(f, { painted: true, look: 'paver', tint: '#c09c90' }); } { const f = P.roads.find((r) => r.id === 'kpm-1').foot.r; if (f) f.from = 3.2; } // before it a small red bay, level with the road, where two scooters stand
  for (const w of P.walls) if (w.fence) w.fence = '#26282b'; // black bars
  { const L = P.roads.flatMap((r) => r.pts); P.lands = [landOf(L, [960, 1248, 1352, 1546], 8, 0.5), landOf(L, [1015, 1200, 1408, 1594], 8, 44)]; } // level with the road: what lies behind walls and fences was not seen. The second one runs out into the ground of the map
  P.zebras = []; // all four crossings are raised: their blocks and bars are drawn in build.js
  for (const p of P.poles) p.H = p.map.height_m; for (const l of P.lamps) { l.drawn = true; l.heads = /bow/.test(l.map.note || '') ? [[1.5, 0, 0]] : [[0, 0, 0]]; }
  { const own = (w) => /^(Low wall of brown|Old wall of grey)/.test(w.map.note || ''); P.drawnWalls = P.walls.filter(own); P.walls = P.walls.filter((w) => !own(w)); }
  for (const t of P.trees) { if (t.kind === 'palm') Object.assign(t, { palm: 'coconut', H: t.map.height_m, lean: [0.8, 0.4] }); else if (t.kind !== 'rain') Object.assign(t, { shape: shapeOf(t.map.note || ''), s2: t.map.height_m / 6 }); } { const own = (t) => t.kind === 'rain' || /square bed|^Young feathery|^Tall narrow|^Light green|^Slanting light|ring of concrete|crown comes into|gulmohar|many stems behind the wall|Wide feathery tree behind/.test(t.map.note || ''); GROWN.splice(0, GROWN.length, ...P.trees.filter((t) => own(t) && !/square bed|^Young feathery|^Tall narrow|^Light green|^Slanting light/.test(t.map.note || ''))); P.drawnTrees = [...GROWN]; for (const l of P.lamps) l.heads = l.H > 6 ? [[1.5, 0, -0.18]] : [[0, 0, -0.22]]; /* where the light hangs */ LAMPS.splice(0, LAMPS.length, ...P.lamps); BEDS.splice(0, BEDS.length, ...P.trees.filter((t) => /square bed/.test(t.map.note || ''))); YOUNG.splice(0, YOUNG.length, ...P.trees.filter((t) => /^Young feathery|^Tall narrow|^Light green|^Slanting light/.test(t.map.note || ''))); P.drawnTrees.push(...BEDS, ...YOUNG); P.trees = P.trees.filter((t) => !own(t)); }
  // lines, worn; joints of the concrete slabs
  const white = 'rgba(224,223,216,.85)', w = (a, b, d, o = {}) => M('paint', run(a, b, d), { w: 0.13, a: 0.75, c: white, ...o }), dash = (a, b, d, on = 0.95, gap = 1.85) => { for (let s = a; s < b; s += gap) M('paint', [at(s, d), at(s + on, d)], { w: 0.24, a: 0.9, c: white }); };
  w(12, 48, 3.35); w(100, 176, 3.35); w(204, 281, 3.35); w(291, 298, 3.35); w(266, 282, -3.45); w(291, 298, -3.45); w(321.6, 338, -3.6); M('paint', [at(328.7, 6.4), at(332.6, 4.8), at(336.5, 3.4), at(340, 3.3)], { w: 0.2, a: 0.9, c: white }); dash(242, 263, -3.35); dash(341, 389, -3.2); dash(340.6, 389, 3.2); dash(304, 327, 6.3);
  for (const r of P.roads) M('joint', r.pts.map((p) => [p[0], p[1]]), { w: 0.03 }); for (let s = 14; s < 389; s += 4.5) if (!RISES.some(([a, b, z]) => s > a - z - 0.4 && s < b + z + 0.4)) M('joint', [at(s, -3.6), at(s, 3.3)], { w: 0.025 });
  M('stain', run(20, 60, 1.8), { w: 1.2 }); M('stain', run(120, 170, -1.7), { w: 1.2 }); M('stain', run(300, 330, 1.7), { w: 1.4 }); M('silt', run(54, 80, 2.8), { w: 0.8, c: '120,96,74' }); M('silt', run(100, 176, 3.55), { w: 0.4, c: '120,96,74' }); M('silt', run(204, 280, 3.55), { w: 0.5, c: '120,96,74' }); M('silt', run(301, 321, -6.4), { w: 0.6, c: '120,96,74' });
  const odd = (i, q) => ((i * q + 3) % 23) / 23; let i = 0; const B = ([e, n], r, kind = 'broad', tone = 1, N = 26) => { i++; P.shrubs.push({ e, n, r, kind, tone: tone * (0.92 + 0.2 * odd(i, 13)), N }); };
  for (let s = 0; s < 45; s += 2.6) B(at(s, -12.6 - 1.6 * odd(i, 7)), 1.8, 'broad', 0.95); for (let s = 53; s < 82; s += 2.6) B(at(s, -13 - 2 * odd(i, 7)), 1.6, 'broad', 0.85); for (let s = 84; s < 240; s += 5.2) B(at(s, -14.6 - 3 * odd(i, 7)), 0.7 + 0.5 * odd(i, 11), odd(i, 5) > 0.7 ? 'flower' : 'fine', 1, 16); for (let s = 295; s < 389; s += 2.6) { B(at(s, -15.6 - 2 * odd(i, 7)), 1.1, 'fine', 1, 20); B(at(s + 1.2, -20 - 4 * odd(i, 5)), 2.4, 'broad', 0.85, 24); } // behind the wall and the fences: seen as a mass
  for (let s = 356; s < 389; s += 2) if (odd(i, 9) > 0.35) B(at(s, 12.7), 0.45, 'fine', 1.15, 14); else i++; // weeds at the foot of the old wall
  for (const [s, d, r] of [[344.6, -9.8, 0.55], [346, -9.6, 0.45], [352.4, -9.9, 0.5], [353.6, -9.7, 0.4], [364.6, -10.4, 0.5], [366.4, -10.2, 0.4], [378.6, -10.2, 0.5], [387.6, -10.4, 0.5]]) B(at(s, d), r, 'fine', 1.25, 16);
  P.shrubs = P.shrubs.filter((b) => !taken(...back(b.e, b.n), b.r * 0.8)); // the inside of the park is drawn from pictures: no made-up bush on its paths, its track, before its stage
  return P;
}
