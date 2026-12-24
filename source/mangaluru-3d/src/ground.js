// One continuous ground surface. A painted map decides what each square metre is made of.
import * as THREE from 'three';
import { COURT, COURT_JOINT, KRR, SOUTH_WALL, SOUTH_KERB, EDGE, RAMP, height, meshHeight, courtPoint, courtFrame, krrCentre, southBoundary, range } from './site.js';
import { canvas, rr, rnd, setSeed } from './textures.js';
import { LEAN, flatten, half } from './lean.js';
import { place, AIR } from './reveal.js';
import { groundMaterial, waterFieldSteps } from './water.js';
import { raise } from './route/raise.js';
import JUNCTION from './places/junction.data.js'; // marks and paved patches read off the photographs

export const AREA = { e0: -112, e1: 60, n0: -98, n1: 74 };
const N = 4096 * LEAN.part, K = N / (AREA.e1 - AREA.e0);
const X = (e) => (e - AREA.e0) * K, Y = (n) => (AREA.n1 - n) * K;

function path(x, pts) { x.beginPath(); pts.forEach(([e, n], i) => (i ? x.lineTo(X(e), Y(n)) : x.moveTo(X(e), Y(n)))); }
function soft(x, pts, width, color, edge = 1) { for (let k = 4; k >= 0; k--) { x.globalAlpha = k ? 0.28 : 1; x.strokeStyle = color; x.lineWidth = (width + k * edge * 0.3) * K; path(x, pts); x.stroke(); } x.globalAlpha = 1; }
function blob(x, e, n, r, color, a = 1) { const g = x.createRadialGradient(X(e), Y(n), 0, X(e), Y(n), r * K); g.addColorStop(0, color); g.addColorStop(0.55, color); g.addColorStop(1, color.replace('rgb(', 'rgba(').replace(')', ',0)')); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(X(e), Y(n), r * K, 0, 7); x.fill(); x.globalAlpha = 1; }
const shift = (pts, d) => pts.map(([e, n]) => [e, n + d]);

function splat() { // red = concrete, green = asphalt, blue = soil, black = verge
  const c = canvas(N), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = 'butt'; x.lineJoin = 'round';
  const C = 'rgb(255,0,0)', A = 'rgb(0,255,0)', S = 'rgb(0,0,255)';
  soft(x, shift(KRR, 7), 9, S, 2); soft(x, shift(KRR, -9.5), 3, S, 1.5);
  for (const p of [[-13, 15, 16], [-28, 13, 12], [18, 13, 9], [40, 12, 9]]) blob(x, p[0], p[1], p[2], S);
  x.fillStyle = S; x.beginPath(); [[-30, -8], [6, -8], [4, -19], [-12, -29], [-32, -22]].forEach(([e, n], i) => (i ? x.lineTo(X(e), Y(n)) : x.moveTo(X(e), Y(n)))); x.fill();
  soft(x, COURT, 15.4, S, 1.6);
  soft(x, shift(KRR, -0.6), 14.6, C, 0.8);                       // concrete shoulders of KRR
  soft(x, shift(KRR, -2.2), 10.4, A, 0.7);                       // worn darker lanes
  const lane = (r, a = 0, b = 172) => range(a, b, 2).map((s) => courtPoint(s, r)); // a line r metres right of Court Road
  soft(x, lane(5.4, 20, 28), 1.7, S, 0.6); soft(x, lane(5.55, 27, 58), 1.5, 'rgb(0,0,0)', 0.7); for (const s of [28, 31, 45, 57]) blob(x, ...courtPoint(s, 5.2).slice(0, 2), rr(0.4, 0.8), S, 0.6); soft(x, lane(5.6, 70, 108), 2, S, 0.6);   // thin grass with bare patches, then the red cut bank
  soft(x, lane((EDGE.kerbR + EDGE.kerbL) / 2), EDGE.kerbR - EDGE.kerbL + 0.5, C, 0.2);
  soft(x, lane(4.15, 20, 60), 1.25, C, 0.25); soft(x, lane(4.1, 68), 1, C, 0.4); soft(x, lane(-6.25, 22), 1.3, C, 0.2); // concrete footpaths, thin and broken at the back
  for (const s of [27, 33, 38.5, 47, 51, 56, 76, 81, 90, 104, 112]) blob(x, ...courtPoint(s, rr(4.6, 4.95)).slice(0, 2), rr(0.35, 0.7), S, 0.85);
  x.fillStyle = A; x.beginPath();                                // asphalt mouth, up to the end of the crossing's ramp (src/route/rises.js)
  const mouth = [[13, -8.4], [6, -13.6], [1.8, -18.4], [-4, -22.6], courtPoint(23.85, -5.6), courtPoint(23.85, 3.4), courtPoint(16, 5.6), [-12.6, -11.4], [-22, -8.2], [-22, -3], [13, -3]];
  mouth.forEach(([e, n], i) => (i ? x.lineTo(X(e), Y(n)) : x.moveTo(X(e), Y(n)))); x.fill();
  soft(x, RAMP, 7.4, 'rgb(255,0,255)', 0.1); // cobbled ramp: red and blue together
  blob(x, -19, -13, 6.5, S, 0.95); blob(x, -15.5, -9.6, 3.6, S, 0.9); // island under the banyan
  for (const [e, n, r, a] of [[-10.5, -9.8, 2.9, 0.7], [-7, -9.6, 2.4, 0.6], [-3.6, -8.8, 2.2, 0.42], [-0.5, -7.6, 1.8, 0.25], [-13, -10.6, 2.4, 0.85]]) blob(x, e, n, r, S, a); // spilled red soil
  x.fillStyle = 'rgba(255,0,0,.9)'; x.fillRect(X(-34), Y(17), 33 * K, 7 * K);  // parking apron
  // raised walk under the south wall, tiled walk on the north side, then the paved patches of src/places/junction.data.js
  const fill = (P, col) => { x.fillStyle = col; path(x, P); x.closePath(); x.fill(); }; fill([...SOUTH_KERB, ...SOUTH_WALL.slice(6, 15).reverse()], C); fill([[24.4, 7.2], [58.4, 7.9], [58.4, 9.8], [45, 9.6], [26, 9.6]], C);
  const COL = { concrete: C, asphalt: A, worn: 'rgb(70,185,0)', cobble: 'rgb(255,0,255)' }; for (const a of JUNCTION.areas) fill(a.p, COL[a.surface]);
  return c;
}
/** A mark from the place data, drawn in metres. Same kinds as on the route tiles: joint, crack, drain, paint, silt, stain, patch, break, cover. */
function mark(x, m) {
  const P = m.pts, sm = (Q, j) => { const o = [Q[0]]; for (let i = 1; i < Q.length; i++) { const [a, b] = [Q[i - 1], Q[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.25)); for (let q = 1; q <= n; q++) o.push([a[0] + (b[0] - a[0]) * q / n + (q < n ? rr(-j, j) : 0), a[1] + (b[1] - a[1]) * q / n + (q < n ? rr(-j, j) : 0)]); } return o; };
  const ln = (Q, w, col, close) => { x.strokeStyle = col; x.lineWidth = w * K; path(x, Q); if (close) x.closePath(); x.stroke(); }, puff = (e, n, r, c, a) => { const g = x.createRadialGradient(X(e), Y(n), 0, X(e), Y(n), r * K); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.6, `rgba(${c},${a * 0.8})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(X(e), Y(n), r * K, 0, 7); x.fill(); };
  if (m.k === 'joint') ln(sm(P, 0.008), m.w || 0.05, 'rgba(40,33,29,.6)'); else if (m.k === 'crack') { const Q = sm(P, 0.06); ln(Q, m.w || 0.045, 'rgba(30,25,22,.72)'); for (let i = 3; i < Q.length; i += 5) if (rnd() < 0.4) ln(sm([Q[i], [Q[i][0] + rr(-0.7, 0.7), Q[i][1] + rr(-0.7, 0.7)]], 0.05), 0.03, 'rgba(30,25,22,.5)'); }
  else if (m.k === 'drain') ln(P, m.w || 0.4, 'rgba(26,23,20,.85)'); else if (m.k === 'paint') { const Q = sm(P, 0.004); for (let i = 1; i < Q.length; i++) if (rnd() < (m.a ?? 0.6)) ln([Q[i - 1], Q[i]], (m.w || 0.12) * rr(0.7, 1), m.c || `rgba(214,212,204,${rr(0.25, 0.65)})`); }
  else if (m.k === 'silt' || m.k === 'stain') for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 0.35) puff(a[0] + (b[0] - a[0]) * s / L + rr(-0.12, 0.12), a[1] + (b[1] - a[1]) * s / L + rr(-0.12, 0.12), (m.w || 0.6) * rr(0.5, 1), m.c || (m.k === 'silt' ? '104,91,80' : '40,36,33'), rr(0.1, 0.32)); }
  else if (m.k === 'patch' || m.k === 'break') { const Q = sm(P.concat([P[0]]), m.k === 'break' ? 0.05 : 0.02); x.fillStyle = m.c || (m.k === 'break' ? 'rgba(112,88,68,.72)' : 'rgba(58,54,51,.5)'); path(x, Q); x.fill(); ln(Q, 0.05, 'rgba(34,30,27,.55)'); if (m.k === 'break') for (let i = 0; i < 46; i++) { const p = P[Math.floor(rr(0, P.length))], q = P[Math.floor(rr(0, P.length))], t = rnd(); puff(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, rr(0.03, 0.1), rnd() < 0.5 ? '160,148,132' : '58,48,40', 0.6); } }
  else if (m.k === 'cover') { puff(P[0][0], P[0][1], (m.w || 0.33) * 1.6, '50,44,40', 0.4); x.fillStyle = m.c || 'rgba(62,60,58,.95)'; x.beginPath(); x.arc(X(P[0][0]), Y(P[0][1]), (m.w || 0.33) * K, 0, 7); x.fill(); }
}
function* decalSteps() {
  setSeed(42);
  const c = canvas(N), x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round';
  const ln = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w * K; path(x, pts); x.stroke(); };
  const wob = (a, b, j = 0.03) => range(0, 1, 0.08).concat([1]).map((t) => [a[0] + (b[0] - a[0]) * t + rr(-j, j), a[1] + (b[1] - a[1]) * t + rr(-j, j)]);
  yield null; // tyre-darkened tracks
  yield null; for (const r of [-3.4, -1.7, 1.3, 2.8]) for (let k = 0; k < 3; k++) ln(range(22, 150, 3).map((s) => courtPoint(s, r + rr(-0.25, 0.25))), rr(0.35, 0.7), 'rgba(92,76,60,.05)');
  yield null; for (const d of [-5, -3.4, -0.4, 1.4]) for (let k = 0; k < 3; k++) ln(shift(KRR, d + rr(-0.3, 0.3)), rr(0.4, 0.8), 'rgba(58,52,48,.09)');
  yield null; // Court Road slab joints as read from the pictures: a long joint left of our line, cross joints 3.4 to 4.9 m apart that do not meet across it
  const JR = [27.2, 31.4, 35.3, 39.1, 42.3, 45.7, 50.1, 54.2, 58.6, 63.4, 68.3, 73.6, 77.5, 81.9, 86.4, 91.2, 95.9, 100, 104.5, 109.2, 113.8, 118.5, 123, 127.4, 131.8], JL = [25.4, 29.6, 33.8, 37.4, 41, 44.6, 48.7, 52.6, 57, 61.3, 65.9, 70.8, 75.4, 79.8, 84.2, 88.9, 93.6, 98.1, 102.6, 107, 111.5, 116.3, 120.9, 125.2, 129.8], cj = COURT_JOINT;
  ln(range(23.5, 160, 1).map((s) => courtPoint(s, cj + 0.012 * Math.sin(s * 0.8))), 0.03, 'rgba(52,42,34,.85)'); ln(range(23.5, 160, 1).map((s) => courtPoint(s, cj + 0.05)), 0.09, 'rgba(120,104,84,.16)');
  const cross = (s, a, b) => { ln(wob(courtPoint(s, a), courtPoint(s + rr(-0.05, 0.05), b), 0.008), 0.024, 'rgba(48,39,32,.85)'); for (let i = 0; i < 3; i++) { const r = a + (b - a) * rnd(); ln([courtPoint(s, r), courtPoint(s, r + rr(0.1, 0.5) * Math.sign(b - a))], rr(0.04, 0.075), 'rgba(58,47,38,.55)'); } }; for (const s of JR) cross(s, cj, EDGE.kerbR); for (const s of JL) cross(s, cj, EDGE.kerbL);
  yield null; // Broom marks across the slabs, slabs of slightly different grey, and three short saw cuts by the foot of the climb
  JR.forEach((s, i) => { const b = JR[i + 1] ?? s + 4.4; x.fillStyle = ['rgba(210,196,172,.10)', 'rgba(90,76,62,.09)', 'rgba(180,164,140,.05)', 'rgba(70,60,50,.05)'][i * 7 % 4]; path(x, [courtPoint(s, cj), courtPoint(b, cj), courtPoint(b, EDGE.kerbR), courtPoint(s, EDGE.kerbR)]); x.fill(); }); JL.forEach((s, i) => { const b = JL[i + 1] ?? s + 4.4; x.fillStyle = ['rgba(80,68,56,.08)', 'rgba(205,190,166,.10)', 'rgba(70,60,50,.04)', 'rgba(190,176,150,.05)'][i * 5 % 4]; path(x, [courtPoint(s, cj), courtPoint(b, cj), courtPoint(b, EDGE.kerbL), courtPoint(s, EDGE.kerbL)]); x.fill(); });
  yield null; for (let s = 25; s < 134; s += 0.11) ln([courtPoint(s, EDGE.kerbL + 0.1), courtPoint(s, EDGE.kerbR - 0.1)], 0.012, `rgba(${rnd() < 0.5 ? '96,82,68' : '206,192,168'},${rr(0.03, 0.1)})`); for (const s of [28.1, 28.35, 28.6]) ln([courtPoint(s, 1.5), courtPoint(s, 2.6)], 0.02, 'rgba(60,50,42,.6)');
  yield null; // Cracks that cross a corner of a slab, and the footpath's own joints and breaks
  yield null; for (const [s, r, a] of [[44.2, 3.1, 2.3], [60.8, -1.4, 0.7], [79.4, 2.6, 2.6], [93, -3.8, 0.5], [112.4, 1.2, 2.2]]) { let p = [s, r], an = a; const q = []; for (let i = 0; i < 16; i++) { q.push(courtPoint(...p)); an += rr(-0.4, 0.4); p = [p[0] + Math.cos(an) * 0.14, p[1] + Math.sin(an) * 0.14]; } ln(q, 0.022, 'rgba(50,41,34,.7)'); }
  yield null; for (let s = 23; s < 150; s += rr(1.7, 2.5)) { if (s < 59 || s > 70) ln([courtPoint(s, EDGE.kerbR + 0.15), courtPoint(s + rr(-0.05, 0.05), EDGE.pathR - (s > 60 ? 0.3 : 0))], 0.022, 'rgba(46,38,30,.75)'); ln([courtPoint(s + 0.8, EDGE.kerbL - 0.15), courtPoint(s + 0.8, EDGE.wallL + 0.05)], 0.022, 'rgba(46,38,30,.75)'); }
  yield null; for (let i = 0; i < 70; i++) { const s = rr(24, 150), left = rnd() < 0.5; if (!left && s > 58 && s < 71) continue; let p = [s, left ? rr(EDGE.wallL + 0.2, EDGE.kerbL - 0.3) : rr(EDGE.kerbR + 0.3, EDGE.pathR - 0.1)], an = rr(0, 6); const q = []; for (let j = 0; j < 7; j++) { q.push(courtPoint(...p)); an += rr(-0.7, 0.7); p = [p[0] + Math.cos(an) * 0.13, Math.max(left ? EDGE.wallL : EDGE.kerbR + 0.2, Math.min(left ? EDGE.kerbL - 0.2 : EDGE.pathR, p[1] + Math.sin(an) * 0.13))]; } ln(q, 0.018, 'rgba(48,40,32,.6)'); }
  yield null; for (let i = 0; i < 1500; i++) { const e = -20.5 + rr(-1, 1) * rr(1, 9), n = -15.5 + rr(-1, 1) * rr(0.5, 6); if (courtFrame(e, n).r < 4.9) continue; x.globalAlpha = rr(0.12, 0.4); x.fillStyle = ['#5d4a36', '#6f5a42', '#4c3e2f', '#86705a'][i % 4]; x.beginPath(); x.ellipse(X(e), Y(n), rr(0.15, 0.8) * K, rr(0.1, 0.4) * K, rr(0, 3), 0, 7); x.fill(); } // trodden brown earth and leaf mould below the banyan, not raw red soil
  yield null; for (let i = 0; i < 900; i++) { const s = rnd() < 0.4 ? rr(24, 58) : rr(70, 108), p = courtPoint(s, rr(4.7, 6.2)); x.globalAlpha = rr(0.1, 0.34); x.fillStyle = ['#5d4630', '#6d523a', '#4a3a2a', '#7a5f45'][i % 4]; x.beginPath(); x.ellipse(X(p[0]), Y(p[1]), rr(0.1, 0.5) * K, rr(0.06, 0.25) * K, rr(0, 3), 0, 7); x.fill(); } x.globalAlpha = 1; // brown leaf mould over the red earth
  yield null; // Damp dark foot of the left wall, silt along both kerbs
  yield null; for (const [r, c, w] of [[EDGE.wallL + 0.08, 'rgba(38,33,26,.4)', 0.3], [EDGE.kerbR - 0.12, 'rgba(92,66,44,.38)', 0.24], [EDGE.kerbL + 0.12, 'rgba(92,66,44,.34)', 0.22], [EDGE.pathR, 'rgba(110,66,42,.45)', 0.35]]) for (let s = 23; s < 150; s += 1.2) if (rnd() < 0.8 && !(r > 0 && s > 58 && s < 70)) ln([courtPoint(s, r), courtPoint(s + 0.6, r + rr(-0.06, 0.06)), courtPoint(s + 1.3, r)], w * rr(0.5, 1.3), c);
  yield null; // KRR: longitudinal joints and grooved panels
  yield null; // West of e -18 the seams are laid out by eye; from there eastwards every one comes from the photographs (junction.data.js, below).
  yield null; for (const d of [-6.9, -2.1, 2.7]) ln([[-112, krrCentre(-112) + d], [-73, krrCentre(-73) + d], [-18, krrCentre(-18) + d]], 0.05, 'rgba(40,34,30,.62)');
  yield null; for (let e = -108; e < -18; e += rr(3.8, 6.6)) ln(wob([e, krrCentre(e) - 7], [e + 0.4, krrCentre(e) + 5.6], 0.02), 0.045, 'rgba(44,38,34,.5)');
  yield null; for (const [e, n, w, h] of [[6, 2, 8, 3], [3, -3.6, 7, 3.2], [-36, 1, 8, 3.4], [-34, -4.5, 7, 3]]) for (let k = 0; k <= w / 0.75; k++) ln(wob([e + k * 0.75, n], [e + k * 0.75 + 0.5, n + h], 0.02), 0.03, 'rgba(214,190,156,.42)');
  yield null; // Cracks
  yield null; for (const [e, n, a] of [[-9, -4, 2.9], [-24, -6, 0.4]]) { let p = [e, n], an = a; const q = [p]; for (let i = 0; i < 26; i++) { an += rr(-0.45, 0.45); p = [p[0] + Math.cos(an) * 0.16, p[1] + Math.sin(an) * 0.16]; q.push(p); } ln(q, 0.05, 'rgba(30,25,22,.8)'); }
  yield null; // Zebra on the last strip of asphalt before the concrete starts, bars pointing up the road, badly worn in the wheel tracks
  yield null; for (let r = -5.3; r < 3.3; r += 0.98) { const a = courtPoint(19.9, r), b = courtPoint(19.9, r + 0.5), d = courtPoint(23, r + 0.5), f = courtPoint(23, r); x.fillStyle = `rgba(226,222,212,${Math.abs(r + 1) < 2 ? 0.55 : 0.85})`; path(x, [a, b, d, f]); x.fill(); }
  x.globalCompositeOperation = 'destination-out';
  yield null; for (let i = 0; i < 1700; i++) { const r = rr(-5.5, 3.5), [e, n] = courtPoint(rr(19.8, 23.1), r); x.globalAlpha = rr(0.2, 0.9) * (Math.abs(r + 1) < 2.2 ? 1 : 0.45); x.beginPath(); x.arc(X(e), Y(n), rr(0.02, 0.15) * K, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  { const [a, b, c, d] = [courtPoint(23, 2.6), courtPoint(23, 3.35), courtPoint(23.9, 3.35), courtPoint(23.9, 2.6)]; x.fillStyle = 'rgba(40,36,32,.95)'; path(x, [a, b, c, d]); x.fill(); for (let i = 0; i < 9; i++) ln([courtPoint(23.05 + i * 0.1, 2.66), courtPoint(23.05 + i * 0.1, 3.3)], 0.045, 'rgba(112,104,94,.95)'); } // iron grate over the drain, right kerb
  yield null; // Patches, oil and damp stains
  yield null; for (let i = 0; i < 260; i++) { const on = rnd() < 0.62, p = on ? courtPoint(rr(4, 140), rr(-5.5, 5.5)) : [rr(-105, -4), 0]; if (!on) p[1] = krrCentre(p[0]) + rr(-7, 5); blob(x, p[0], p[1], rr(0.15, 1.1), rnd() < 0.5 ? 'rgb(46,38,32)' : 'rgb(196,176,150)', rr(0.04, 0.2)); }
  yield null; for (const m of JUNCTION.marks) { setSeed(Math.floor(Math.abs(m.pts[0][0] * 91 + m.pts[0][1] * 577)) + 3); if (m.pts.some(([e]) => e < AREA.e1 + 3)) mark(x, m); } setSeed(43);
  yield null; // Leaf litter collects against the kerbs and below the banyan
  const leaf = (e, n) => { x.save(); x.translate(X(e), Y(n)); x.rotate(rr(0, 6.3)); x.fillStyle = `hsla(${rr(18, 38)},${rr(22, 46)}%,${rr(20, 48)}%,.95)`; x.beginPath(); x.ellipse(0, 0, rr(0.05, 0.11) * K, rr(0.025, 0.05) * K, 0, 0, 7); x.fill(); x.restore(); };
  const deep = [[24, 34, 0.5], [40, 52, 1], [66, 74, 1], [78, 104, 1.4], [104, 135, 0.5]]; // where the pictures show leaves lying thick at the right kerb
  yield null; for (let i = 0; i < 1500; i++) { const q = deep[Math.floor(rnd() * 5)]; if (rnd() > q[2]) continue; const [e, n] = courtPoint(rr(q[0], q[1]), EDGE.kerbR - 0.06 - Math.abs(rr(-1, 1) * rnd()) * 0.6); leaf(e, n); }
  yield null; for (let i = 0; i < 1500; i++) { const [e, n] = courtPoint(rr(24, 135), EDGE.kerbL + 0.06 + Math.abs(rr(-1, 1) * rnd()) * 0.7); leaf(e, n); }
  yield null; for (let i = 0; i < 3000; i++) { const s = rr(24, 135); if (s > 57 && s < 71) continue; const [e, n] = courtPoint(s, s < 60 ? rr(4.2, 6) : rr(4.3, 6.2)); leaf(e, n); } for (let i = 0; i < 1600; i++) { const [e, n] = courtPoint(rr(82, 102), rr(4.4, 6.1)); leaf(e, n); }
  yield null; for (let i = 0; i < 700; i++) { const [e, n] = courtPoint(rr(24, 135), rr(-5.2, 3.2)); leaf(e, n); }
  yield null; for (let i = 0; i < 1500; i++) leaf(-20 + rr(-1, 1) * rr(0, 13), -11 + rr(-1, 1) * rr(0, 8));
  yield null; for (let i = 0; i < 900; i++) { const e = rr(-10, 55); leaf(e, krrCentre(e) + (rnd() < 0.5 ? rr(6, 11) : rr(-10, -8))); }
  return c;
}

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function* groundSteps(scene, S) {
  const st = 0.5, W = Math.round((AREA.e1 - AREA.e0) / st), D = Math.round((AREA.n1 - AREA.n0) / st);
  const pos = new Float32Array((W + 1) * (D + 1) * 3), idx = new Uint32Array(W * D * 6);
  let k = 0; for (let j = 0; j <= D; j++) { if (j % 30 === 29) yield null; for (let i = 0; i <= W; i++) { const e = AREA.e0 + i * st, n = AREA.n1 - j * st; pos[k++] = e; pos[k++] = meshHeight(e, n); pos[k++] = -n; } }
  k = 0; for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i, b = a + 1, c = a + W + 1, d = c + 1; idx.set([a, c, b, b, c, d], k); k += 6; }
  yield null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); if (LEAN.on) g.setIndex(flatten(W + 1, D + 1, (i, j) => pos[(j * (W + 1) + i) * 3 + 1], () => true));
  yield null; // For the water: metres along and across the nearer road, the way that road points, and how far its edge is.
  yield* waterFieldSteps(g, W + 1, D + 1, st, (e, n) => { const c = courtFrame(e, n), on = n < -14, [, , h] = on ? courtPoint(c.s) : [0, 0, Math.PI / 2], r = on ? c.r : krrCentre(e) - n; return { s: on ? c.s : e, r, heading: h, edge: (on ? EDGE.kerbR : 7) - Math.abs(r), tone: 0.74 + 0.26 * ss(8, 17, -n), joint: 0, line: 0 }; }); raise(g, AREA);
  yield null; const sp = half(splat()); yield null; const dc = yield* decalSteps(); yield null; const mesh = place(new THREE.Mesh(g, groundMaterial(S, AREA, sp, dc)), 'ground', { cast: !LEAN.on }); if (!LEAN.on) mesh.userData.grid = { W: W + 1, D: D + 1, box: [AREA.e0, AREA.e1, AREA.n0, AREA.n1], hole: () => false }; /* for src/faraway.js */ scene.add(mesh);
}
/** All of it at once. groundSteps is the same with places to pause. */
export function buildGround(scene, S) { for (const _ of groundSteps(scene, S)) void _; }
