// Kotekani Road, from Urva Store over Kotekani to the road past the old campus: its line, and how marks, vehicles, boards and land are laid along it. All places of this road use it.
// s = metres along its middle from Kulur Ferry Road at Urva Store, t = metres to the right of it as one leaves its start; the left side has t below 0.
// The line is from OpenStreetMap (ODbL), smoothed; where there is a divider it runs along the middle of it. ESTIMATED, about 2 m. Metres of the scene: [e, n].
const A = [[-959.18, 2390.5], [-951.99, 2393.67], [-945.04, 2397.35], [-938.43, 2401.63], [-932.21, 2406.48], [-926.41, 2411.85], [-920.88, 2417.52], [-915.31, 2423.15], [-909.44, 2428.45], [-903.21, 2433.33], [-896.69, 2437.83], [-889.92, 2441.97], [-882.93, 2445.72], [-875.76, 2449.09], [-868.45, 2452.21], [-861.06, 2455.12], [-853.57, 2457.8], [-846.02, 2460.31], [-838.45, 2462.73], [-830.87, 2465.16], [-823.33, 2467.67], [-815.85, 2470.34], [-808.46, 2473.26], [-801.14, 2476.36], [-793.82, 2479.46], [-786.44, 2482.43], [-779.0, 2485.21], [-771.5, 2487.85], [-763.99, 2490.45], [-756.5, 2493.14], [-749.1, 2496.03], [-741.81, 2499.19], [-734.67, 2502.67], [-727.68, 2506.43], [-720.85, 2510.47], [-714.11, 2514.69], [-707.42, 2518.99], [-700.75, 2523.32], [-694.08, 2527.66], [-687.45, 2532.05], [-680.88, 2536.53], [-674.41, 2541.14], [-668.02, 2545.88], [-661.71, 2550.71], [-655.45, 2555.61], [-649.22, 2560.54], [-642.99, 2565.5], [-636.77, 2570.44], [-630.57, 2575.42], [-624.43, 2580.48], [-618.4, 2585.67], [-612.47, 2590.95], [-606.52, 2596.21], [-600.41, 2601.27], [-594.09, 2606.07], [-587.62, 2610.69], [-581.08, 2615.21], [-574.53, 2619.72], [-567.97, 2624.22], [-561.36, 2628.63], [-554.64, 2632.87], [-547.75, 2636.79], [-540.71, 2640.46], [-533.57, 2643.95], [-526.37, 2647.34], [-519.1, 2650.53], [-511.72, 2653.45], [-504.22, 2656.09], [-496.65, 2658.54], [-489.07, 2660.94], [-481.49, 2663.36], [-473.96, 2665.9], [-466.46, 2668.56], [-459.02, 2671.33]];
/** How far the road is built, in metres of s. */
export const END = 579.5;
const PARTS = A.slice(1).map((q, i) => { const p = A[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, l, u: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; }); PARTS.reduce((s, q) => (q.from = s, s + q.l), 0);
const part = (s) => PARTS.find((q) => s <= q.from + q.l) || PARTS.at(-1);
export const place = (s, t) => { const { p, u, from } = part(s), d = s - from; return [p[0] + u[0] * d + u[1] * t, p[1] + u[1] * d - u[0] * t]; };
/** Turn of the scene that makes -z look along the road at s, and the same as a compass direction. */
export const ahead = (s) => { const { u } = part(s); return Math.atan2(-u[0], u[1]); };
export const compass = (s) => { const { u } = part(s); return (Math.atan2(u[0], u[1]) * 180 / Math.PI + 360) % 360; };
const round = ([e, n]) => [+e.toFixed(2), +n.toFixed(2)], cut = (a, b, d) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]); };
export const EARTH = 'rgba(158,112,82,.85)', DUST = 'rgba(158,122,94,.6)', GREEN = 'rgba(92,104,56,.62)', DRY = 'rgba(140,132,84,.6)', DARK = 'rgba(58,58,60,.34)', GREY = 'rgba(150,143,132,.8)', CEMENT = 'rgba(176,170,158,.8)', BLOCKS = 'rgba(146,128,116,.8)';
/** Long strip from a to b between l and r, in pieces so that it follows the bends, its edge a little uneven. */
export const strip = (c, a, b, l, r) => cut(a, b, 42).map(([p, q]) => { const S = cut(p, q, 8).map((x) => x[0]).concat(q); return ['patch', [...S.map((s, i) => [s, l + (i % 2) * 0.35]), ...S.slice().reverse().map((s, i) => [s, r - (i % 2) * 0.35])], { c }]; });
/** White line from a to b at t; dash, gap: broken line. */
export const paint = (a, b, t, { w = 0.15, o = 0.7, dash = 20, gap = 0.8 } = {}) => { const L = []; for (let s = a; s < b - 0.6; s += dash + gap) { const e = Math.min(b, s + dash); L.push(['paint', [[s, t], [(s + e) / 2, t], [e, t]], { w, a: o }]); } return L; };
/** Bars of a crossing for people over the road at s, from t0 to t1. */
export const bars = (s, t0, t1, long = 3, o = 0.7) => { const L = []; for (let t = t0; t < t1; t += 1.1) L.push(['paint', [[s - long / 2, t], [s, t], [s + long / 2, t]], { w: 0.5, a: o }]); return L; };
/** One carriageway from a to b between its kerb (t = k) and its outer edge (t = x): lines, dust at the edge, mends. */
export const lane = (a, b, k, x, { lanes = 2, o = 0.7, mends = 0.02 } = {}) => {
  const d = Math.sign(x - k), L = [...paint(a, b, k + d * 0.45, { o }), ...paint(a, b, x - d * 0.75, { o: o - 0.1 })];
  for (let i = 1; i < lanes; i++) L.push(...paint(a + 3, b, k + (x - k) * i / lanes, { dash: 3, gap: 6, w: 0.13, o: o - 0.25 }));
  for (const [p, q] of cut(a, b, 50)) L.push(['silt', [[p, x - d * 0.35], [(p + q) / 2, x - d * 0.35], [q, x - d * 0.35]], { w: 0.9, c: '152,118,90' }], ['silt', [[p, k + d * 0.25], [(p + q) / 2, k + d * 0.25], [q, k + d * 0.25]], { w: 0.5, c: '140,112,84' }]);
  for (let i = 0; i < (b - a) * mends; i++) { const s = a + 6 + ((i * 47.3) % Math.max(1, b - a - 18)), t = k + (x - k) * (0.2 + ((i * 0.37) % 0.5)), l = 5 + (i * 3) % 7; L.push(['patch', [[s, t], [s + l, t + 0.2 * d], [s + l - 0.6, t + 1.9 * d], [s + 0.4, t + 2.2 * d]], { c: DARK }]); }
  return L;
};
/** Things of a place along this road, written in s and t, put on top of what place.json says.
 * from, to: where the place begins and ends. marks: [kind, [[s, t] ...], more]. vehicles: [kind, s, t, turn, colour]; turn 0 looks along the road, away from its start. boards: [s0, t0, s1, t1, y, h, words, ground, letters, second words], left to right as one reads it.
 * hoardings: [s0, t0, s1, t1, lower edge, height, art]. signs: { building: [{ x, y, w, h, t, bg, fg }] } on the front of that house. names: { building: { general word: words(...) } }: boards of shops that may show a real name. tufts: [s0, s1, t0, t1, how many]. land: the ground around it. */
export function dress(p, { from, to, seed, wide = 60, marks = [], vehicles = [], boards = [], hoardings = [], signs = {}, names = {}, tufts = [], land = [] }) {
  const own = new RegExp(`^${p.id}-\\d+$`), main = p.roads.filter((R) => own.test(R.id)); for (const R of p.roads) if (R.median) Object.assign(R.median, { turf: true }); /* turf: grass between low plain kerbs; */ for (const R of main) Object.assign(R, { flatL: wide, flatR: wide, blend: wide });
  const own2 = (w) => /^(Pier|Edge)/.test(w.map?.note || ''), pillars = p.walls.filter(own2); if (pillars.length) { p.drawnWalls = pillars; p.walls = p.walls.filter((w) => !own2(w)); } /* piers of bridges: span.js; guard rails and walls at the edge of the road: kit.js; the models of buildings near them call these */
  for (const b of p.buildings) if (signs[b.id]) b.signs = signs[b.id].map((s) => ({ unlit: true, bg2: s.bg, ...s }));
  for (const b of p.buildings) if (names[b.id]) b.shops = b.shops.map((s) => { const q = names[b.id][s.t]; return q ? { ...s, t: q.en, ...(q.kn ? { k: q.kn } : {}) } : s; });
  const rnd = ((q) => () => ((q = Math.imul(q ^ (q >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296)(seed), T = tufts.flatMap(([a, b, l, r, n]) => Array.from({ length: n }, () => { const [e, q] = round(place(a + (b - a) * rnd(), l + (r - l) * rnd())); return { e, n: q, s: +(0.2 + rnd() * 0.35).toFixed(2) }; }));
  /* no grass on a road, only on its divider */
  const lanes = p.roads.map((R) => { const P = R.pts, w = Math.max(R.left, R.right) + 0.2; return { P, R, w, E: [Math.min(...P.map((q) => q[0])) - w, Math.max(...P.map((q) => q[0])) + w], N: [Math.min(...P.map((q) => q[1])) - w, Math.max(...P.map((q) => q[1])) + w] }; });
  const onRoad = ({ e, n }) => lanes.some(({ P, R, w, E, N }) => { if (R.level || e < E[0] || e > E[1] || n < N[0] || n > N[1]) return false; let d = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], x = b[0] - a[0], y = b[1] - a[1], u = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(a[0] + x * u - e, a[1] + y * u - n)); } return d < w && !(R.median && d < R.median.w / 2 - 0.3); });
  /* The survey of heights ends 800 m from the middle of the city (see ../honnakatte/street.js). So the land beside the road lies in squares of 40 m, each as high as the nearest point of the road (land: [column, row, height], counted from the zero of the scene); the roads hold their own ground and pass softly into it. */
  for (const R of p.roads) Object.assign(R, own.test(R.id) ? { holds: true } : { flatL: 3, flatR: 3, blend: 9, holds: true });
  const pads = land.map(([x, y, h]) => ({ p: [[x * 40, y * 40], [x * 40 + 40, y * 40], [x * 40 + 40, y * 40 + 40], [x * 40, y * 40 + 40]], h }));
  return Object.assign(p, {
    seed, pads, tufts: T.filter((t) => !onRoad(t)),
    marks: marks.map(([k, pts, o = {}]) => ({ k, pts: pts.map(([s, t]) => place(s, t)), ...o })),
    standing: vehicles.map(([k, s, t, turn, color]) => [k, ...round(place(s, t)), Math.round((compass(s) + turn + 720) % 360), ...(color ? [{ color }] : [])]),
    boards: boards.map(([s0, t0, s1, t1, y, h, w, bg, fg, word2]) => ({ a: round(place(s0, t0)), b: round(place(s1, t1)), y, h, art: 'word', word: w, bg, bg2: bg, fg, unlit: true, ...(word2 ? { word2 } : {}) })),
    hoardings: hoardings.map(([s0, t0, s1, t1, h0, h, art]) => ({ a: round(place(s0, t0)), b: round(place(s1, t1)), h0, h, art })),
  });
}
