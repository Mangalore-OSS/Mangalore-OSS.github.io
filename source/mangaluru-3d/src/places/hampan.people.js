// People at Hampankatta Junction: waiting at the crossings and going over them, before the corner shops, by the rickshaws, at the stalls, a policeman by the stand of the traffic police.
// Lines s3 (B16 to T7), s15 and s16 (survey/statebank, Street View of May 2025, https://www.google.com/maps/@?api=1&map_action=pano&pano=hWKct_213DqC8tjezjDi0g&heading=20; night film https://www.youtube.com/watch?v=v--gZPzMwf0, 13:15 and 13:45, looked at 24 December 2026):
// people at the crossings, a seller of newspapers under the ficus, a seller of clothes under a blue sheet, stalls at Market Road, a tea stall. How many, where each one stands, what they wear and do is ESTIMATED, also that a policeman is there; nobody is a picture of a real person.
// Bodies, clothes and walking: src/people. Made after the first picture, only when somebody is near; phones load none of it.
import { LEAN } from '../lean.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { Crossing } from '../people/cross.js';
import { town } from './clocktower.people.js';
import { ROADS } from './hampan.signal.js';
import DATA, { LEAF, TONGUE, SMALL, CORNER, PALMS, WALK, TURN, BED } from './hampan.data.js';

const SIZE = { suv: [4.4, 1.8], auto: [2.7, 1.3], scooter: [1.9, 0.75], bike: [2, 0.8] }, inside = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const gap = (a, b, e, n) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * t - e, a[1] + y * t - n); };
/** Things with a round foot: [e, n, metres round the middle]. Ficus and its ring, two stalls, grey cabinet, poles, stand of the police, palms. */
const ROUND = [[-256.5, -861, 2.35], [-258.8, -858.8, 0.95], [-311.9, -847.5, 1.7], [-338.6, -846.4, 1.7], [-299.4, -857.9, 0.7], [-310.75, -848.35, 0.3], [-285, -849, 0.45], [-278.6, -858.1, 0.55], [-293.7, -891.3, 0.55], [-311.1, -910.8, 0.45], [-255.4, -858, 0.3], [-253.6, -863.4, 0.3], [-252.8, -867.4, 0.3], [-253, -870.6, 0.3], [-258.6, -856, 0.3], [-256.8, -879.6, 0.45], [-253.6, -877.4, 0.45]];
const near = (p, e, n) => Math.hypot(p[0][0] - e, p[0][1] - n) < 90, HOUSES = DATA.buildings.map((b) => b.p).filter((p) => near(p, -300, -875)), RAILS = [...DATA.rails, ...DATA.walls].map((r) => r.pts).filter((p) => near(p, -300, -875));
/** Nobody stands or walks in a vehicle, a house, a rail, a flower bed or a pole. */
export const taken = (e, n, m = 0.3) => DATA.standing.some(([k, x, y, deg]) => { const [L, W] = SIZE[k] || [4.4, 1.8], h = deg * Math.PI / 180, a = e - x, b = n - y; return Math.abs(a * Math.sin(h) + b * Math.cos(h)) < L / 2 + m && Math.abs(a * Math.cos(h) - b * Math.sin(h)) < W / 2 + m; }) || HOUSES.some((p) => inside(p, e, n) || p.some((q, i) => gap(q, p[(i + 1) % p.length], e, n) < m)) || RAILS.some((p) => p.some((q, i) => i && gap(p[i - 1], q, e, n) < m)) || [LEAF, TONGUE, SMALL, CORNER, PALMS, BED].some((p) => inside(p, e, n)) || ROUND.some(([x, y, r]) => Math.hypot(x - e, y - n) < r + m - 0.1);
/** The flagged corners round the lodge and before the old restaurant are slabs of their own on the ground. */
const height = (e, n) => (inside(WALK, e, n) || inside(TURN, e, n) ? terrainHeight(e, n) + 0.09 : groundHeight(e, n));
const random = (seed) => { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

/** Everybody who stands. face: compass degrees. */
export function spots() {
  const r = random(6211), out = [], auto = { role: 'auto' }, shop = { role: 'shop' }; let gid = 0; const D = Math.PI / 180;
  const put = (e, n, pose, face, o = {}) => { for (let d = 0; d < 1.5; d += 0.3) for (let k = 0; k < (d ? 8 : 1); k++) { const x = e + Math.sin(k * 0.785 + d) * d, y = n + Math.cos(k * 0.785 + d) * d; if ((!o.here && taken(x, y)) || out.some((q) => Math.hypot(q.e - x, q.n - y) < 0.62)) continue; const { here, ...rest } = o; void here; out.push({ e: x, n: y, pose, ...(face === undefined ? {} : { h: (face + (r() - 0.5) * 34) * D }), ...rest }); return; } };
  const knot = (e, n, c, o = {}) => { const group = 'hp' + gid++, a0 = r() * 6; for (let i = 0; i < c; i++) { const a = a0 + i * 6.283 / c + (r() - 0.5) * 0.8, d = c < 3 ? 0.45 : 0.58 + r() * 0.24; put(e + Math.sin(a) * d, n + Math.cos(a) * d, r() < 0.62 ? 'talk' : r() < 0.6 ? 'stand' : 'phone', undefined, { group, ...o }); } };
  const many = (list, f) => { for (const [e, n, p] of list) typeof p === 'number' ? knot(e, n, p) : put(e, n, p, f); }, along = (a, b, c, w, f, P = ['stand', 'stand', 'phone', 'talk', 'stand', 'call']) => { for (let i = 0; i < c; i++) { const t = (i + 0.15 + r() * 0.7) / c, d = (r() - 0.5) * w, L = Math.hypot(b[0] - a[0], b[1] - a[1]); put(a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * d, P[Math.floor(r() * P.length)], f); } };
  // at the ends of the four rows of bars, waiting to go over
  along([-283.6, -848.4], [-285.6, -850.6], 3, 1, 138); along([-269, -859.8], [-268, -862.6], 4, 1.2, 318); along([-298.6, -859.2], [-302, -858], 4, 0.7, 228); along([-320.8, -872.4], [-321, -875.4], 3, 0.6, 60); along([-321.6, -887], [-323, -889.2], 4, 0.9, 140); along([-304.6, -902.6], [-307.6, -904], 4, 1.1, 322); put(-305.6, -904.2, 'talk', 330);
  // the policeman on the small island before his stand, looking over the junction: white shirt, khaki trousers, white cap, no badge or name
  put(-299.9, -870.5, 'stand', 188, { here: true, y: 0.26, opts: { sex: 'm', group: 'man', age: 41, top: { kind: 'shirt', color: '#eceae3', color2: '#e8e8e4', pat: 'plain', sleeve: 'half', tuck: true }, bottom: { kind: 'trouser', color: '#8b7751' }, over: null, shoe: { kind: 'black', color: '#17181b' }, cap: '#f0eee7', bag: null, carry: null, badge: false, style: 'short', tail: null } });
  // round the lodge at the corner: before the shutters and the shops, both sides
  many([[-294.4, -856.6, 2], [-302.4, -857, 'phone']], 200); along([-292.4, -853.6], [-282.4, -843.2], 7, 1, 316, ['stand', 'stand', 'phone', 'stand', 'talk']); knot(-289.4, -851, 3); knot(-284.8, -845.6, 2); along([-279, -839.4], [-270, -829.6], 4, 1, 316, ['stand', 'phone']); knot(-275.6, -835.8, 2);
  // tea stall, corner house towards KS Rao Road
  put(-306, -853, 'stand', 223, { here: true, opts: shop }); put(-306.4, -855, 'talk', 43); put(-305.5, -855.7, 'stand', 40); put(-308.3, -852.4, 'phone', 80); many([[-316.2, -833.6, 'stand'], [-316, -837.6, 2], [-316.6, -822.6, 'phone']], 88);
  // before the old restaurant and the clothes shops, and where Market Road begins
  many([[-321, -878.2, 2], [-321.2, -883.6, 'phone']], 90); along([-324.6, -890.6], [-335.2, -902], 7, 0.5, 316, ['stand', 'stand', 'phone', 'talk']); knot(-329, -895.2, 2); many([[-338.4, -906, 3], [-341, -905.6, 2], [-345.4, -905.9, 'stand'], [-352, -906.3, 2]], 10); put(-340.4, -909.4, 'phone', 150, { opts: auto }); knot(-343, -909.8, 2, { opts: auto });
  // the torn-down plot: the seller of clothes under the blue sheet and two who look, the front of dark glass
  put(-337.4, -847.4, 'stand', 98, { opts: shop }); put(-335.9, -845.8, 'stand', 278); put(-335.6, -847.4, 'talk', 282); many([[-331.8, -833.4, 2], [-332.6, -838.6, 'stand'], [-332.4, -828.4, 'phone']], 98);
  // under the ficus: drivers, those who look at the newspapers, people before the jeweller and the hotel
  knot(-262.6, -868.8, 3, { opts: auto }); put(-261, -865.4, 'phone', 250, { opts: auto }); put(-260.6, -859.6, 'stand', 115); put(-259.8, -857.4, 'stand', 160); put(-261.4, -857.8, 'talk', 130); many([[-262.6, -855.4, 2], [-258, -852.6, 'stand'], [-257, -868.6, 2], [-258.6, -873.4, 'call'], [-254.6, -873.2, 3], [-249.6, -873, 'stand'], [-248.2, -878.2, 2]], 300);
  // footpath along the painted wall
  many([[-299.6, -903.6, 'stand'], [-291.4, -903.2, 2], [-281.6, -903, 'phone'], [-274, -903.2, 2], [-264.4, -904, 'stand'], [-312.6, -910.2, 2], [-318.8, -916.8, 'phone']], 0);
  return out;
}
/** Lines tried on foot by scripts/check-loop.mjs ("Hampankatta"). */
export const WALKS = [
  { pts: [[-271.6, -835], [-280.6, -844.9], [-284.8, -850], [-288.6, -852.2], [-294.4, -855.9], [-298.4, -859.2], [-300.8, -859.3], [-302.2, -857.7], [-305.4, -855]], count: 7, width: 1.1 }, { pts: [[-309.6, -853.4], [-313.2, -851], [-315, -847.4], [-315.7, -843], [-316, -836], [-316.4, -833]], count: 5, width: 0.8 },
  { pts: [[-320.8, -872.6], [-320.8, -882], [-321.6, -887], [-323.4, -889.2], [-329.6, -895.6], [-335.8, -903.6], [-338.8, -908]], count: 9, width: 0.9 }, { pts: [[-334, -825.6], [-332.8, -834], [-331.4, -841.6], [-328.4, -845], [-325.6, -856], [-324, -866], [-321.8, -871]], count: 7, width: 0.8 },
  { pts: [[-324.6, -923.6], [-314, -911.6], [-308.5, -906.6], [-303.4, -903.6], [-291, -903], [-277, -902.8], [-266, -903.6], [-258, -904.6]], count: 10, width: 1.2 }, { pts: [[-262, -853.4], [-261.4, -858], [-260, -864.6], [-260.4, -871], [-256.6, -875.4], [-252.6, -875]], count: 5, width: 1.3 },
];
/** The bars that are gone over: [line, metres along it where the road begins and ends, how many go to and fro]. The ones of Balmatta Road before the signal are in src/people/join.js. */
export const OVER = [
  { pts: [[-296.4, -857.6], [-300.2, -858.9], [-301.2, -860.4], [-307, -865.2], [-313.4, -870.4], [-318.8, -871.8], [-320.9, -872.6], [-320.9, -879]], road: [2, 6], count: 6 },
  { pts: [[-326.4, -892.2], [-322.6, -888.6], [-319.4, -886.3], [-312.4, -893.7], [-306.9, -901.2], [-304.8, -903.2], [-297, -903.4]], road: [2, 4], count: 7 },
];
/** Walkers over the bars against the real traffic; nothing without it. */
export function crossers(T) {
  if (!T) return []; return OVER.map(({ pts, road: [a, b], count }) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const at = (m) => { let i = 1; while (i < cum.length - 1 && cum[i] < m) i++; const [p, q] = [pts[i - 1], pts[i]], L = cum[i] - cum[i - 1] || 1, t = (m - cum[i - 1]) / L; return { e: p[0] + (q[0] - p[0]) * t, n: p[1] + (q[1] - p[1]) * t, de: (q[0] - p[0]) / L, dn: (q[1] - p[1]) / L }; }; return { pts, count, width: 1.5, cross: new Crossing(T, at, cum[a], cum[b]), speed: 1.3, blocked: () => false }; });
}
/** Called at the end of buildSouth (hampan.far.js), beside the far things and not among them: the joining files expect nothing but meshes there. */
export function junctionPeople(far) { if (!LEAN.on) town(far.parent, 'hampankatta junction', 3907, [-300, -875], 150, spots(), WALKS, { height, blocked: (e, n) => taken(e, n, 0.1), get: () => ROADS.traffic && crossers(ROADS.traffic) }); }
