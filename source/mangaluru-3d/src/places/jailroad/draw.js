// What the pictures of Jail Road show and the form of place.json has no word for: the painted lines, the lattice on the wall of the institute, mast trees, the transformer, two boards, and vehicles that stood at the kerb.
// Only for the picture. The lines are recorded in src/data/street/jailroad.json, walls and trees in place.json. Street View, May 2025, looked at 2026-12-24 and 2026-12-25.

import { toMetres } from '../../geo.js';
import RECORDS from '../../data/street/jailroad.json' with { type: 'json' };

/** Grates and lids are drawn from their records, each where it was seen and as large as it was read. Those half hidden by a car or a pot have no size on record; they are drawn as large as the others of their kind. */
const HIDDEN = { width_m: 0.5, length_m: 0.65 }, SHAPE = (r) => (r.form === 'grate' ? 'grate' : r.lid === 'round' ? 'round' : 'plate');

/** How the two boxes hang on the mast at the side road. The records hold their sizes; this was worked out from positions F and G, 42 degrees apart: which way the doors face, how high, and how far to the side. The mast is about 8 m high, with small aerials above it. */
const HANGS = { 'jailroad-s144': { deg: 30, up: 0.45, x: 0.41, z: 0.07, mast: 7.9 }, 'jailroad-s145': { deg: 10, up: 1.25, x: 0.04, z: 0.24, open: true, color: '#c4c6c1' } };

/** The transformer hangs between the two poles by the prison wall (position B, heading 0): uppermost bar 7.4 m, the box 3 to 3.7 m above the road. */
const TRAFO = { H: 7.4 };
/** The words are general ones: the boards carry the name of a public institute. Heights of the lower edge, read from M and L. */
const BOARDS = { 'jailroad-s153': { y: 3.55, foot: 2.9 }, 'jailroad-s154': { y: 2.85 } };
/** Vehicles that stood at the kerb when the pictures were taken (May 2025): [kind, e, n, compass, extras]. For two-wheelers i picks one of the ten paints in src/fleet.js. Read from A, C, D, E, H, J, K and L, each from one position, so the places are ESTIMATED. Where they park is on record as parking places; the single vehicles are only for the picture and are not counted. An auto and two cars by the yellow wall (A) are left out: they stood about 1 m from the kerb, where the lane of the traffic runs here. */
const STANDING = [
  ['tall', -220.4, 246.5, 90, { color: '#e9eaea' }], ['sedan', -216.1, 246.7, 90, { color: '#e6e7e7' }], ['hatch', -210.6, 246.95, 90, { color: '#dfe0e0' }],
  ['suv', -219.3, 236.4, 270, { color: '#eceded' }], ['suv', -213.7, 236.8, 90, { color: '#eceded' }], ['suv', -206.6, 237.2, 270, { color: '#2c2f33' }], ['scooter', -168.6, 239.35, 268, { i: 2 }],
  ['scooter', -153.6, 250, 66, { i: 3 }], ['bike', -151.5, 250.2, 48, { i: 4 }], ['hatch', -144.7, 250.42, 88, { color: '#1f2a3e' }], ['suv', -140.1, 250.68, 268, { color: '#eceded' }], ['van', -131.8, 251, 88, { color: '#7d8287' }],
];
/** Pots with plants along the houses: [e, n, size, kind]. Read from J, K, L and M, each from one position: ESTIMATED, and like the vehicles only for the picture. A few more stood in the road at the kerb; they are left out, because traffic would drive through them. So are two at -118.4 and -119.2: with the street lamp there they closed the footpath; the first of the row stands 0.3 m further east for the same reason. */
const POTS = [
  [-117.3, 239.2, 0.8, 'banana'], [-120, 239.2, 0.8, 'broad'], [-121.4, 239.1, 0.9, 'broad'], [-122.2, 239.2, 0.8, 'flower'], [-123.1, 239.1, 1, 'broad'], [-123.9, 239, 0.8, 'broad'], [-124.8, 239, 1.1, 'flower'], [-125.6, 238.8, 0.9, 'broad'],
  [-131.6, 238.6, 1, 'flower'], [-132.4, 238.4, 0.7, 'broad'], [-133.4, 238.6, 1.5, 'fine'], [-134.6, 238.4, 0.8, 'broad'], [-135.7, 238.6, 0.9, 'flower'], [-136.8, 238.8, 0.9, 'broad'], [-137.7, 238.9, 0.8, 'broad'], [-138.9, 239, 1, 'broad'], [-140.4, 239, 0.8, 'flower'],
];
/** Shrubs, by the strip they fill: from e to e, the line of the wall there, how deep, how many to a metre. The garden east of the bungalow is overgrown up to 3 m (A, C, D, E); the green beside the last two gates hangs over the footpath (N, O). Which kinds and how each stands is made up. */
const GREEN = [{ e: [-223.5, -196.5], n: (e) => (e < -210 ? 233.6 : 234.3) - 1.1, deep: 3.6, per: 1.5, r: [1.1, 1.95] }, { e: [-111.6, -102.4], n: () => 239.5, deep: 1.1, per: 1.7, r: [0.55, 0.95] }, { e: [-97, -93.6], n: () => 240.2, deep: 1.2, per: 1.7, r: [0.6, 1] }];
/** The weeds on the island behind the brick kerb: where they grow was read from F and G; how each tuft stands is made up. */
const WEEDS = { e: [-189.7, -187.8], n: [226.5, 233.2], step: 0.4 };

/** Three broken lines part four lanes. Measured at 10 m (heading 0) and 40 m (heading 90) after the join: dashes of 1 m, gaps of 1 m, 3.2 m from line to line; the line at the kerb runs 0.3 m inside it. Fresh as far as the prison wall goes, worn under the trees. */
const LANE = 3.2, DASH = 1, KERB = 0.3, WHITE = 'rgba(226,225,218,.82)', WORN = 'rgba(214,212,204,.5)';
/** Where the line at the south kerb stops, by metres east: the mouth of the side road. */
const MOUTH = [-195.5, -183.5];

const side = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; }); // d metres to the left
const run = (pts, step, gap) => { const out = []; let s = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]; for (; s + step <= L; s += step + gap) out.push([at(s), at(s + step)]); s = Math.max(0, s - L); } return out; };

/** Takes the place as fromMap() gives it and adds what is drawn on top. */
export function draw(P) {
  P.cleared = [[-233, 224, 15], [-210, 226, 13], [-172, 226, 14], [-150, 226, 14], [-130, 226, 15], [-108, 226, 14]]; /* the south side was looked through tree by tree: no guessed trees of the city map here */ P.standing = STANDING; P.seed = 7300 /* parked vehicles: src/traffic.js */; P.boards = []; P.marks = []; P.lids = []; P.bollards = []; P.cabinets = []; P.tufts = []; P.shrubs = []; P.pots = POTS.map(([e, n, s, kind]) => ({ e, n, s, kind }));
  const line = P.roads.filter((R) => /^jail-\d$/.test(R.id)).flatMap((R) => R.pts.slice(1).map((q, i) => [R.pts[i], q])), alongRoad = (e, n) => { let best = Infinity, dir = null; for (const [i, [a, b]] of line.entries()) { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y))), d = Math.hypot(a[0] + x * t - e, a[1] + y * t - n); if (d < best) { best = d; dir = i === line.length - 1 && t === 1 ? null : [x, y]; } } return dir; }; // null: past the end of what is built
  for (const r of RECORDS) if (r.kind === 'drain' && r.state === 'seen') { const [e, n] = toMetres(r.lon, r.lat), s = r.width_m ? r : HIDDEN, dir = alongRoad(e, n); if (dir) P.lids.push({ e, n, kind: SHAPE(r), w: s.width_m, l: s.length_m, dir }); }
  for (const r of RECORDS) if (r.kind === 'street-furniture' && r.state === 'seen') { const [e, n] = toMetres(r.lon, r.lat); if (r.item === 'bollard') { if (alongRoad(e, n)) P.bollards.push({ e, n, h: r.height_m, w: r.width_m }); } else if (HANGS[r.id]) P.cabinets.push({ e, n, w: r.width_m, d: r.length_m, h: r.height_m, ...HANGS[r.id] }); }
  { const [a, b] = P.poles.filter((q) => /transformer/.test(q.map.note || '')), { src } = a.map; P.transformers = [{ a: [a[0], a[1]], b: [b[0], b[1]], ...TRAFO, map: { basis_position: 'measured', seen: 'yes', note: 'On a shelf between two poles, about 3 m above the road.', src } }]; }
  for (const r of RECORDS) if (BOARDS[r.id] && r.state === 'seen') P.boards.push({ a: toMetres(r.lon, r.lat), b: toMetres(...r.to), h: r.height_m, k: 'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆ', t: 'INSTITUTE', bg: '#2450a6', fg: '#f2f4f6', ...BOARDS[r.id] });
  for (let n = WEEDS.n[0], i = 0; n < WEEDS.n[1]; n += WEEDS.step) for (let e = WEEDS.e[0]; e < WEEDS.e[1]; e += WEEDS.step, i++) { const odd = (q) => ((i * q) % 17) / 17 - 0.5; if (i % 5 !== 3 && !(n > 230.8 && Math.abs(e + 188.8) < 0.65)) P.tufts.push({ e: e + odd(7) * 0.5, n: n + odd(11) * 0.5, s: 0.48 + odd(5) * 0.3 }); }
  for (const G of GREEN) { const N = Math.round((G.e[1] - G.e[0]) * G.per), odd = (i, q) => ((i * q + 3) % 23) / 23; for (let i = 0; i < N; i++) { const e = G.e[0] + (G.e[1] - G.e[0]) * (i + 0.5) / N, d = odd(i, 7) * G.deep; P.shrubs.push({ e, n: G.n(e) - d, r: G.r[0] + (G.r[1] - G.r[0]) * (0.4 * odd(i, 11) + 0.6 * d / G.deep), kind: ['broad', 'fine', 'broad', 'vine', 'banana'][(i * 3) % 5], tone: 0.8 + 0.4 * odd(i, 5) }); } }
  for (const R of P.roads) for (const f of [R.foot.l, R.foot.r]) if (f) f.look = 'chequer'; // red and dark grey blocks in turn, on both sides (all positions)
  // pillars in the walls, by eye from A, B, C, I, J, K; the fence on top of the prison wall is left out on purpose
  for (const w of P.walls) if (w.map.kind === 'wall') { if (w.cap === '#a5472f') w.piers = { step: 3.3, w: 0.3, up: 0.06, color: '#9c4a38' }; else if (w.cap && w.mat === 'plaster') w.piers = { step: 3.5, w: 0.3, up: 0.1, color: '#8f4034' }; else if (w.cap && w.mat === 'laterite') w.piers = { step: 2.8, w: 0.28, up: 0.1, color: '#b9a992', cap: '#8f4034', top: { h: 0.75, color: '#94493c' } }, w.color = '#eab0a6'; else if (w.h > 4) w.color = '#cabdb0'; } // the wall of the institute is painted dark red, the old wall is dark brown
  for (const R of P.roads) {
    if (!/^jail-[1-5]$/.test(R.id)) continue; const pts = R.pts.map((p) => [p[0], p[1]]), worn = /^jail-[45]$/.test(R.id), put = (q, o) => P.marks.push({ k: 'paint', pts: q, w: 0.12, a: worn ? 0.6 : 0.95, c: worn ? WORN : WHITE, ...o });
    for (const d of [-LANE, 0, LANE]) for (const q of run(side(pts, d), DASH, DASH)) put(q);
    for (const q of run(side(pts, R.left - KERB), 2, 0)) put(q);
    for (const q of run(side(pts, KERB - R.right), 2, 0)) if (q[1][0] < MOUTH[0] || q[0][0] > MOUTH[1]) put(q);
  }
  for (const q of run([[MOUTH[0] + 1, 237.5], [MOUTH[1] - 0.5, 238]], 0.6, 0.6)) P.marks.push({ k: 'paint', pts: q, w: 0.12, a: 0.95, c: WHITE });
  // the wall of the institute: cream lattice blocks, 0.7 m high, on the laterite (position I, heading 0)
  for (const w of P.walls) if (w.mat === 'laterite' && w.cap && /lattice/.test(w.map.note || '')) w.band = { h: 0.7, color: '#dccfae', lattice: 0.36 };
  // mast trees by their own shape: 12 to 14 m high and narrow (positions I and M, heading 0)
  for (const t of P.trees) if (/mast tree/.test(t.map.note || '')) Object.assign(t, { plant: 'mast', H: 12 + (Math.round(Math.abs(t.e) * 10) % 5) * 0.5, W: 1.5 });
  return P;
}
