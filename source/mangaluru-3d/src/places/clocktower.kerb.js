// What stands and lies at the kerbs of the clock tower road, besides clocktower.street.js: long-armed lamps, wires, gratings and plates of the drain, the cream fence on the red wall, boards in the rails,
// the blue direction board, barricades, sellers' sheets. Each line of film-out/survey-statebank/ (s4, s6, s7, s8) that names one of them is given behind it.
// Places: read off those lines (picture of May 2025), good to about 1 m along the road. Estimated: where a wire is tied, how many mouths the drain has, how the goods lie.
import { rr, rnd, pick, setSeed } from '../textures.js';
import { road } from '../route/roads.js';
import { bush, kerb } from '../route/shape.js';
import { on, ball } from '../route/parts.js';
import { board, cyl, near } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import DATA, { PARK } from './clocktower.data.js';
import { edge } from './clocktower.standing.js';
import { g, BAL, beside, wire, bundle, coil, tarp, hung, heaps, curved, grating, plates, mouths, barricade } from './clocktower.things.js';

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Steps of about `step` metres along a line: f(a, b, length, number), the kit standing at a, x towards b. */
const along = (k, pts, step, f) => { let i = 0; for (let q = 1; q < pts.length; q++) { const [a, b] = [pts[q - 1], pts[q]], n = Math.max(1, Math.round(len(a, b) / step)); for (let j = 0; j < n; j++) { const p = (t) => [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n], A = p(j), B = p(j + 1); f(on(k, A, B, Math.max(g(...A), g(...B))), i++, A, B); } } };
/** The long-armed lamps of `lamps` that stand between two latitudes (and two longitudes). */
const lamps = (k, n0, n1, e0 = -1e9, e1 = 1e9) => { for (const l of DATA.lamps) if (l.bent && l.n >= n0 && l.n < n1 && l.e >= e0 && l.e < e1) curved(k, l); };
/** Small plain boards hung in the rails, white with a dark line of writing, some bare (J16, heading 120; J17, heading 190). */
const whites = (k, S, pts, every = 5) => along(k, pts, every, (l, i) => { if (rnd() < 0.16) return; const x = rr(0.3, l - 1.3), w = rr(0.75, 1.05), y = rr(0.2, 0.3); k.box('paint', x, y, 0.032, w, 0.58, 0.014, pick(['#a8a396', '#b5b0a3', '#979286'])); if (i % 3 !== 2) S.add(k.m, x + 0.02, y + 0.02, 0.05, w - 0.04, 0.54, { art: 'ctlittle', bg: '#b9b4a7', fg: pick(['#2b3a63', '#8c2a2a', '#1f5a4a']), word: pick(['ರಸ್ತೆ ಸುರಕ್ಷತೆ', 'ಸ್ವಚ್ಛ ಮಂಗಳೂರು', 'ಉದ್ಯಾನ']), word2: pick(['ROAD SAFETY', 'KEEP IT CLEAN', 'MIND THE STEP']), unlit: true, sharp: 0.7 }); });

/** Wall of the college: a line of cream letters under the tiled cap (J9, heading 130); in the texts only the college's own name, as on its gate. */
const capline = (k, S, i) => along(k, DATA.walls[i].pts, 5, (l, j) => S.add(k.m, 0.3, 1.77, 0.172, l - 0.6, 0.15, { art: 'word', word: j % 2 ? 'UNIVERSITY COLLEGE · MANGALURU' : 'ವಿಶ್ವವಿದ್ಯಾನಿಲಯ ಕಾಲೇಜು · ಮಂಗಳೂರು', clear: true, fg: '#e0d3ae', unlit: true, sharp: 1.6 }));

/** Foot of the ornate lamps: four gold fruits and a small lion on each side of the plinth (J3, heading 290; E7, heading 130). */
const lionfeet = (k, s0, s1) => { const R = BAL; for (const l of DATA.lamps) { if (!l.ornate) continue; const s = R.near(l.e, l.n).s; if (s < s0 || s >= s1) continue; stand(k, l.e, l.n, 222, 0.3); for (let i = 0; i < 4; i++) near(k, 0, 0, 0, i * Math.PI / 2 + 0.4, () => { ball(k, 'paint', 0, 0.74, 0.21, 0.062, '#b58a35'); k.tube('paint', [[0, 0.66, 0.19], [0, 0.45, 0.3], [0, 0.18, 0.27]], 0.055, '#1d1e21', 6, 0.075); ball(k, 'paint', 0, 0.5, 0.32, 0.075, '#26272a'); k.box('paint', -0.06, 0.1, 0.24, 0.12, 0.09, 0.17, '#1d1e21'); }); } };

/** Balustrade on the low red wall: white posts with a cap, cream bars between them (J14, heading 215; J16, heading 120); further south grey posts and no fence (U3, heading 100). */
function balustrade(k) {
  const [a, b, c, d, e] = DATA.walls[3].pts; along(k, [a, b, [c[0] + 0.4, c[1] + 3]], 2.6, (l) => { k.box('plaster', -0.17, -0.2, -0.17, 0.34, 1.95, 0.34, '#e6e3d8'); k.box('plaster', -0.23, 1.75, -0.23, 0.46, 0.09, 0.46, '#d6d2c4'); for (const y of [0.92, 1.52]) k.box('metal', 0.17, y, -0.02, l - 0.34, 0.045, 0.04, '#d8c594'); for (let x = 0.32; x < l - 0.24; x += 0.16) k.box('metal', x, 0.9, -0.011, 0.03, 0.72 + rr(0, 0.02), 0.022, '#decfa6'); });
  along(k, [[c[0], c[1]], d, e], 3.1, () => { k.box('conc', -0.16, -0.2, -0.18, 0.32, 1.28, 0.36, pick(['#8f8b82', '#9a968c', '#85817a'])); k.box('conc', -0.2, 1.08, -0.22, 0.4, 0.07, 0.44, '#a29d92'); });
}

/** Two college gate leaves of dark green sheet, standing open against the yard (J5, heading 110). The frames are those of route/props.js gate(). */
function greengate(k) { const q = DATA.gates[0], w = len(q.a, q.b), y = Math.max(g(...q.a), g(...q.b)), L = w / 2 - 0.25; for (const s of [0, 1]) { k.frame(q.a[0], y, q.a[1], Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0])); near(k, s ? w - 0.12 : 0.12, 0, 0, s ? -1.35 + Math.PI : 1.2, () => { k.box('paint', 0.02, 0.17, 0.034, L - 0.04, 1.5, 0.014, '#1f4a35'); k.box('paint', 0.02, 0.17, -0.03, L - 0.04, 1.5, 0.014, '#1c4431'); for (const x of [0, L - 0.07]) k.box('metal', x, 0.1, -0.035, 0.07, 2.15, 0.09, '#173b2a'); k.box('metal', 0, 2.17, -0.035, L, 0.07, 0.09, '#173b2a'); k.box('metal', 0, 1.62, -0.036, L, 0.06, 0.092, '#173b2a'); }); } }

/** From the last pole of the row before the shops over the road to the two poles with the transformer (J8, J16). That the two are joined is estimated: the row has to be fed from somewhere. */
function feed(k) {
  const T = [[-490.1, -1149.5], [-491.4, -1151.7]].map(([e, n]) => [e, g(e, n), n]), P = DATA.poles[2], y = g(...P); for (let i = 0; i < 3; i++) wire(k, [P[0] + (i - 1) * 0.5, y + 8.2, P[1] - 0.2 + (i - 1) * 0.3], [T[0][0] + (T[1][0] - T[0][0]) * i / 2, T[0][1] + 7.85, T[0][2] + (T[1][2] - T[0][2]) * i / 2], 0.95 + i * 0.07, 0.0105);
  wire(k, [T[1][0], T[1][1] + 6.4, T[1][2]], [-487.5, g(-487.5, -1155.8), -1155.8], 0, 0.013, '#5b5d5e'); // stay
  k.frame(); for (const [e, h, n] of T) { k.tube('dark', [[e + 0.1, h + 5.4, -n + 0.1], [e + 0.16, h + 2.6, -n + 0.17], [e + 0.13, h - 0.1, -n + 0.16]], 0.03, '#18191a', 5); } bundle(k, [T[0][0], T[0][1] + 5.9, T[0][2]], [-473.4, g(-472, -1156) + 6.2, -1156.6], 2, 0.9); // to the public hall
  stand(k, -489.2, -1153.4, 262); k.box('metal', -0.45, 0.12, -0.2, 0.9, 1.15, 0.42, '#7f8a86'); k.box('conc', -0.55, -0.3, -0.3, 1.1, 0.42, 0.62, '#938b7d'); k.box('paint', 0.02, 0.7, 0.222, 0.24, 0.24, 0.008, '#d9b83a'); k.box('dark', -0.01, 0.16, 0.221, 0.02, 1.07, 0.006, '#222'); // switch box; its yellow plate stands for the danger sign
}
/** Telephone and cable television along the fronts of the west side: from house to house below the roofs, thick bundles with spare coils. Estimated, no line names them. */
const FRONTS = [['ctochre', 0, 5.4], ['ctshoes', 0.9, 6.3], ['ctshoes', 0.1, 6.5], ['ctglamzy', 0.15, 5.2], ['ctoldwhite', 0.96, 7.4], ['ctoldwhite', 0.5, 7.3], ['ctoldwhite', 0.04, 7.2], ['ctglassy', 0.98, 6], ['ctglassy', -0.02, 6], ['ctgable', 0.98, 5], ['ctgable', 0.02, 5], ['cttowngate', 0.98, 5.6], ['cttowngate', 0.02, 5.6], ['ctkrk', 1.02, 6.4], ['ctkrk', -0.03, 6.4], ['ctpink', 0.99, 8.4], ['ctpink', 0.02, 8.4], ['ctstrip', 0.5, 6.9], ['ctsagar', 0.98, 6.4], ['ctsagar', 0.02, 6.4], ['ctdark', 0.98, 6.8], ['ctdark', 0.02, 6.8]];
function strung(k, from, to) { const P = FRONTS.map(([id, t, y]) => { const b = DATA.buildings.find((q) => q.id === id), [p, q] = b.p, L = len(p, q), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], z = 0.32; /* a little before the wall: [u, -] turned to the road */ const e = p[0] + u[0] * L * t + u[1] * z, n = p[1] + u[1] * L * t - u[0] * z; return { id, e, n, y: g(p[0], p[1]) + y }; }); for (let i = from + 1; i <= to; i++) { const [a, b] = [P[i - 1], P[i]], d = Math.hypot(a.e - b.e, a.n - b.n); if (d > 40) continue; bundle(k, [a.e, a.y, a.n], [b.e, b.y, b.n], a.id === b.id ? 3 : 2 + i % 3, 0.12 + d * 0.022); if (i % 3 === 1) { k.frame(b.e, b.y - 0.35, b.n, 0.7); coil(k, 0, 0, 0, rr(0.16, 0.24)); } } }

/** Blue direction board on a pole painted yellow and black, for those who come round the tower (U3, heading 100). What it says is estimated: the places the road leads to. */
function direction(k, S) { const p = beside('ct-maidan', 35, -12.1); stand(k, p.e, p.n, 354); for (let i = 0; i < 11; i++) cyl(k, 'paint', 0, i * 0.42 - 0.3, 0, 0.062, 0.42, i % 2 ? '#d9b02e' : '#1f1f20', 9); k.tube('metal', [[0, 4.2, 0], [0, 5.9, 0]], 0.055, '#8f9294', 8); for (const y of [4.55, 5.5]) k.box('metal', -1.15, y, -0.07, 2.3, 0.05, 0.04, '#77797a'); k.box('metal', -1.25, 4.3, -0.03, 2.5, 1.45, 0.03, '#d5d7d6'); S.add(k.m, -1.22, 4.33, 0.012, 2.44, 1.39, { art: 'ctway', unlit: true, sharp: 1.3 }); }

/** Creepers and seedlings on the cream fence of the park (U3, heading 280). */
const creepers = (P, pts, n) => { for (let i = 0; i < n; i++) { const q = Math.floor(rr(0, pts.length - 1.001)), t = rnd(), [a, b] = [pts[q], pts[q + 1]], e = a[0] + (b[0] - a[0]) * t, m = a[1] + (b[1] - a[1]) * t, h = rr(0.7, 1.4); for (let j = 0, s = Math.floor(rr(1, 4)); j < s; j++) bush(P, e + rr(-0.8, 0.8), g(e, m) + rr(0.1, h), m + rr(-0.3, 0.3), rr(0.3, 0.6), { h: rr(0.5, 1), N: 13, size: 0.3, kind: rnd() < 0.22 ? 'flower' : 'vine', tone: rr(0.85, 1.25) }); } };

/** Goods of a seller on the footpath: a cloth on the ground with heaps, a low rack, now and then a sheet over it. */
function seller(k, e, n, face, c, { over = false, rack = true } = {}) { stand(k, e, n, face); const w = rr(2.3, 3.1); k.box('paint', -w / 2, 0.012, -0.8, w, 0.014, 1.5, pick(['#3b6ea8', '#5a5f66', '#7d3a5a', '#2f6d62']), [0, rr(-0.05, 0.05), 0]); heaps(k, -w / 2, 0.03, -0.7, w, 1.3, 13); if (rack) { for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) k.tube('metal', [[x, 0, -0.95], [x, 1.62, -0.95]], 0.017, '#8f9294', 5); hung(k, -w / 2 + 0.1, w / 2 - 0.1, 1.62, -0.95); } if (over) tarp(k, -w / 2 - 0.3, w / 2 + 0.3, [2.55, -1.25], [2.2, 1.05], c, { posts: 2, sag: 0.24 }); }

const gullies = (k, side, a, b, step) => side > 0 && b > 94 ? BAL.each(Math.max(a, 94), Math.min(b, 222), (R, id, x, y, from) => { for (let s = x; s < y - 2; s += step) mouths(k, id, 1, s, Math.min(y, s + step), edge(from + s), step); }) : BAL.each(a, b, (R, id, x, y) => { const f = side < 0 ? R.foot.l : R.foot.r; mouths(k, id, side, Math.max(x, f.from || 0), Math.min(y, f.to ?? 1e9), side < 0 ? R.left : R.right, step); });
/** The groups, by the house whose square of the map they lie in. */
export const KERB = {
  ctochre(k, S, P) { setSeed(9811); lionfeet(k, 0, 62); strung(k, 0, 3); gullies(k, 1, 40, 78, 13); gullies(k, -1, 4, 76, 15); capline(k, S, 0); void P; },
  ctoldwhite(k) { setSeed(9812); lionfeet(k, 62, 124); strung(k, 3, 6); gullies(k, 1, 80, 126, 13); },
  ctgable(k) { setSeed(9813); strung(k, 6, 14); gullies(k, 1, 130, 176, 13); },
  ctpink(k) { setSeed(9814); lionfeet(k, 124, 400); strung(k, 14, 21); gullies(k, 1, 178, 222, 12); },
  ctcollege2(k, S) { setSeed(9815); greengate(k); kerb(k, [[95.4, -10.5], [98.6, -11.1], [102.4, -12.2]].map(([s, r]) => BAL.at(s, r).slice(0, 2)), { h: 0.2, w: 0.2, len: 0.7, colors: ['#a77c38', '#3b362f', '#b98a3b', '#35312b'] }); /* the kerb steps out here */ gullies(k, -1, 84, 128, 14); void S; },
  ctcollege(k, S) { setSeed(9816); capline(k, S, 2); gullies(k, -1, 148, 222, 14); lamps(k, -1120, -1080); feed(k); plates(k, [-497.2, -1144.4], [-501.8, -1157.4], 0.72); balustrade(k); whites(k, S, DATA.rails[3].pts, 4.6); direction(k, S); for (const [s, r, d] of [[159.4, -14.2, 6], [206.7, -14.3, -9], [221, -14, 14]]) { const p = beside('bal', s, r); barricade(k, p.e, p.n, p.face + d); } },
  cttower(k, S, P) { setSeed(9817); lamps(k, -1200, -1120, -600, -480); lamps(k, -1200, -1160, -600, -480 - 200); for (const [a, b] of [[[-522.5, -1169.7], [-522, -1168.4]], [[-522.8, -1167.6], [-521.9, -1166.5]]]) grating(k, a, b, 0.9); /* two square gratings one behind the other on the south-east side, crossed from (-514.8, -1161.6) heading 190 and (-534.8, -1158.4) heading 100 */ for (const [s, r] of [[62, -10.05], [88, -10.05], [80, 10.05]]) { const p = beside('ct-bunder', s, r), R = road('ct-bunder'), q = R.at(s + 0.8, r); grating(k, [p.e, p.n], [q[0], q[1]], 0.5); } void S; void P; },
  ctrams(k, S, P) { setSeed(9818); creepers(P, PARK.slice(1, 7), 34); void k; void S; },
  ctgate1(k) { setSeed(9819); lamps(k, -1200, -1080, -720, -600); mouths(k, 'ct-bunder', 1, 64, 126, 10.4, 15); },
  cttownhall(k, S, P) { setSeed(9820); lamps(k, -1320, -1200); mouths(k, 'ct-bunder', -1, 58, 126, 10.4, 16); mouths(k, 'ct-maidan', -1, 20, 70, 11.4, 13); mouths(k, 'ct-maidan', 1, 24, 70, 11.2, 13); creepers(P, [PARK[9], PARK[10], PARK[11]], 26); // clothes sold on the footpath along the park (U3, heading 280)
    for (const [s, c, over] of [[27.4, '#2f66a8', true], [32.6, '#d9d2bd', false], [37.8, '#e0a42a', true], [47.2, '#d9d2bd', false]]) { const p = beside('ct-maidan', s, 14.6 + rr(-0.1, 0.1)); void p; const q = beside('ct-maidan', s, 15.4); seller(k, q.e, q.n, q.face + rr(-5, 5), c, { over, rack: over }); } },
};
