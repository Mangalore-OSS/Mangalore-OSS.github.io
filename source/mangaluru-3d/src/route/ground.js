// The ground along the routes, in 80 m tiles. Each tile is a 1 m height grid with two small painted pictures:
// what the surface is made of, and the marks of use on it. Everything is painted from the road data, so a new road needs no new code here.
import { LEAN, flatten } from '../lean.js';
import * as THREE from 'three';
import { canvas, rr, rnd, setSeed } from '../textures.js';
import { place } from '../reveal.js';
import { groundMaterial, waterFieldSteps } from '../water.js';
import { terrainHeight as withHumps, without } from '../terrain.js';
import { raise } from './raise.js';
import { AREA } from '../ground.js';
import { road, roads, SIDE, around, alongside } from './roads.js';
import { PLACES, BUILDINGS } from '../places/index.js';
import { DECKS } from './decks.js';

const terrainHeight = without(withHumps);
export const TILE = 80, REACH = 24; const key = (i, j) => i + ',' + j, tiles = new Map();
const need = (i, j) => { const k = key(i, j); if (!tiles.has(k)) tiles.set(k, { i, j, e0: i * TILE, n0: j * TILE }); };
for (let i = -2; i < 2; i++) for (let j = -2; j < 1; j++) need(i, j); // all round the first junction
for (const R of roads) for (let s = 0; s <= R.length; s += 6) { const [e, n] = R.at(Math.min(s, R.length - 0.1), 0), d = R.half + REACH; for (const x of [-d, 0, d]) for (const y of [-d, 0, d]) need(Math.floor((e + x) / TILE), Math.floor((n + y) / TILE)); }
for (const R of SIDE) for (let s = 0; s <= R.length; s += 3) for (const x of [-9, 9]) { const [e, n] = R.at(s, x); need(Math.floor(e / TILE), Math.floor(n / TILE)); } // placeholders: only what lies under the street itself
for (const b of BUILDINGS) for (const [e, n] of b.p) if (around(e, n)[0]?.gap < 45) need(Math.floor(e / TILE), Math.floor(n / TILE));
const inArea = (e, n) => e >= AREA.e0 && e < AREA.e1 && n >= AREA.n0 && n < AREA.n1, has = (e, n) => tiles.has(key(Math.floor(e / TILE), Math.floor(n / TILE)));
/** Is this spot covered by detailed ground? The distant ground leaves it out. */
export const covered = (e, n) => inArea(e, n) || has(e, n);
export const TILES = [...tiles.values()];

// ---- marks of use. Worked out for one tile when it is laid, never for the whole city at once: that was 128 MB of small things, and every cleaning of the memory had to go through them.
const span = (R) => (R.span ||= R.line.reduce((q, [e, n]) => [Math.min(q[0], e), Math.max(q[1], e), Math.min(q[2], n), Math.max(q[3], n)], [1e9, -1e9, 1e9, -1e9]));
/** Does the middle line of this road come within `by` metres of a tile? Rough: by its box. */
const beside = (R, T, by) => { const [a, b, c, d] = span(R); return b > T.e0 - by && a < T.e0 + TILE + by && d > T.n0 - by && c < T.n0 + TILE + by; };
/** Every road and every tree keeps its own run of random numbers, so a mark that lies across two tiles is the same on both. */
function marksOf(T) {
  const L = [], put = (m, r) => { if (T.i >= Math.floor((m.e - r) / TILE) && T.i <= Math.floor((m.e + r) / TILE) && T.j >= Math.floor((m.n - r) / TILE) && T.j <= Math.floor((m.n + r) / TILE)) L.push(m); };
  let q = 0; for (const R of roads) {
    const seed = 7000 + q++ * 13; if (R.id === 'court-1' || R.surveyedMarks || !beside(R, T, Math.max(R.left, R.right) + 14)) continue; setSeed(seed); const dark = R.surface !== 'concrete';
    for (let s = 1; s < R.length; s += rr(1.6, 4)) { const [e, n, , h] = R.at(s, rr(-R.left, R.right) * 0.94), t = rnd(); if (t < 0.5) put({ k: 'stain', e, n, h, r: rr(0.2, 1.3), c: rnd() < 0.55 ? '46,38,32' : '196,178,152', a: rr(0.05, 0.22) }, 3); else if (t < 0.62) put({ k: 'oil', e, n, h, r: rr(0.1, 0.4) }, 2); else if (t < 0.8) put({ k: 'crack', e, n, a: h + rr(-1.6, 1.6), l: rr(1, 4.5), z: rnd() }, 5); else if (t < 0.88) put({ k: 'patch', soft: R.soft, e, n, h: h + rr(-0.05, 0.05), w: rr(0.5, 1.6), l: rr(0.8, 5), d: dark ? rr(0.25, 0.5) : rr(0.12, 0.3) }, 6); }
    for (const [side, w] of [[-1, R.left], [1, R.right]]) { const f = side < 0 ? R.foot.l : R.foot.r; for (let s = 0; s < R.length; s += rr(1.2, 3.4)) { const [e, n, , h] = R.at(s, side * (w + rr(-0.7, f ? 0.05 : 1.3))); put({ k: 'silt', e, n, h, r: rr(0.5, 2), a: rr(0.12, 0.4) * (R.grey ? 0.6 : 1), c: R.grey ? '104,92,82' : '142,96,66' }, 4); } }
    // utility cut filled back badly, and an inspection cover now and then
    for (let s = rr(20, 60); s < R.length - 4; s += rr(35, 90)) { const [e, n, , h] = R.at(s, rr(-0.8, 0.8) * R.left); put({ k: 'cover', e, n, h, r: rr(0.3, 0.36) }, 1); if (rnd() < 0.5) { const [a, b] = R.at(s + 5, 0); put({ k: 'cut', soft: R.soft, e: a, n: b, h, w: rr(0.5, 0.8), l: R.left + R.right }, 12); } }
  }
  for (const p of PLACES) for (const t of p.trees || []) { const k = t.s || 1, far = 6.5 * k + 0.2; if (t.kind === 'palm' || t.kind === 'royal' || t.e < T.e0 - far || t.e > T.e0 + TILE + far || t.n < T.n0 - far || t.n > T.n0 + TILE + far) continue; setSeed(17 + Math.floor(Math.abs(t.e * 53 + t.n * 911) * 10) % 1000003); for (let i = 0; i < 46 * k; i++) { const a = rr(0, 6.283), d = Math.sqrt(rnd()) * 6.5 * k; put({ k: 'leaf', e: t.e + Math.cos(a) * d, n: t.n + Math.sin(a) * d, a: rr(0, 6.3), c: `hsla(${rr(18, 48)},${rr(28, 55)}%,${rr(22, 50)}%,.9)`, z: rr(0.8, 1.3) }, 0.2); } }
  return L;
}

/** How grey a road is s metres along. fade {to, over}: it goes over into the grey of the next road on its last metres, so that two stretches surveyed one after the other do not meet in a line. */
const greyAt = (R, s) => { const f = R.fade; if (!f || !R.grey) return R.grey; const t = Math.max(0, Math.min(1, (s - R.length + f.over) / f.over)); return R.grey + (f.to - R.grey) * t * t * (3 - 2 * t); };
const COL = { concrete: 'rgb(255,0,0)', asphalt: 'rgb(0,255,0)', worn: 'rgb(70,185,0)', cobble: 'rgb(255,0,255)', grass: '#000', soil: 'rgb(0,0,255)' /* bare earth */ }, SOIL = COL.soil;
/** A line between points, wandering a little: rough = how far, in metres. */
const wander = (P, rough, step = 0.25) => { const out = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(L / step)), u = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; let d = 0; for (let q = 1; q <= n; q++) { d = q === n ? 0 : (d + rr(-rough, rough)) * 0.86; out.push([a[0] + (b[0] - a[0]) * q / n + u[0] * d, a[1] + (b[1] - a[1]) * q / n + u[1] * d]); } } return out; };
/** k: joint, crack, drain (dark lines), paint (worn white or c), silt (soft brown), stain (soft dark), patch (filled shape, c), break (broken surface with loose edge), cover (round lid). */
function handMark(y, m, blob) {
  const path = (P, close) => { y.beginPath(); P.forEach(([e, n], i) => (i ? y.lineTo(e, n) : y.moveTo(e, n))); if (close) y.closePath(); }, line = (P, w, c) => { y.strokeStyle = c; y.lineWidth = w; path(P); y.stroke(); }, ring = m.pts.concat([m.pts[0]]);
  if (m.k === 'joint') line(wander(m.pts, 0.012), m.w || 0.055, `rgba(34,31,29,${m.a ?? 0.5})`); /* a: a joint that has worn away */ else if (m.k === 'drain') line(m.pts, m.w || 0.4, 'rgba(26,23,20,.85)');
  else if (m.k === 'crack') { const P = wander(m.pts, 0.09); line(P, m.w || 0.06, 'rgba(30,26,23,.6)'); for (let i = 3; i < P.length - 3; i += 5) if (rnd() < 0.4) line(wander([P[i], [P[i][0] + rr(-0.8, 0.8), P[i][1] + rr(-0.8, 0.8)]], 0.08), 0.045, 'rgba(30,26,23,.45)'); }
  else if (m.k === 'paint') { const [a, b] = [m.pts[0], m.pts[m.pts.length - 1]]; void a; void b; const P = wander(m.pts, 0.004, 0.12); y.lineCap = 'butt'; for (let i = 1; i < P.length; i++) if (rnd() < (m.a ?? 0.6)) line([P[i - 1], P[i]], (m.w || 0.12) * rr(0.7, 1), m.c || `rgba(214,212,204,${rr(0.25, 0.65)})`); y.lineCap = 'round'; }
  else if (m.k === 'silt' || m.k === 'stain') for (let i = 1; i < m.pts.length; i++) { const [a, b] = [m.pts[i - 1], m.pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 0.35) blob(a[0] + (b[0] - a[0]) * s / L + rr(-0.12, 0.12), a[1] + (b[1] - a[1]) * s / L + rr(-0.12, 0.12), (m.w || 0.6) * rr(0.5, 1), m.c || (m.k === 'silt' ? '104,91,80' : '40,36,33'), rr(0.1, 0.34)); }
  else if (m.k === 'patch') { path(wander(ring, 0.03), true); y.fillStyle = m.c || 'rgba(58,56,55,.55)'; y.fill(); line(wander(ring, 0.02), 0.06, 'rgba(32,30,28,.5)'); for (let i = 0; i < 14; i++) { const a = m.pts[Math.floor(rr(0, m.pts.length))], b = m.pts[Math.floor(rr(0, m.pts.length))], t = rnd(); blob(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, rr(0.1, 0.35), rnd() < 0.5 ? '30,28,27' : '150,142,130', 0.16); } }
  else if (m.k === 'break') { path(wander(ring, 0.07, 0.15), true); y.fillStyle = m.c || 'rgba(112,88,68,.72)'; y.fill(); line(wander(ring, 0.06, 0.15), 0.07, 'rgba(36,30,26,.6)'); const c = [0, 1].map((j) => m.pts.reduce((s, p) => s + p[j], 0) / m.pts.length); for (const p of m.pts) line(wander([c, p], 0.08, 0.15), 0.05, 'rgba(40,33,28,.5)'); for (let i = 0; i < 40; i++) { const p = m.pts[Math.floor(rr(0, m.pts.length))], t = rr(0.1, 1.1); blob(c[0] + (p[0] - c[0]) * t + rr(-0.2, 0.2), c[1] + (p[1] - c[1]) * t + rr(-0.2, 0.2), rr(0.04, 0.12), rnd() < 0.5 ? '160,148,132' : '58,48,40', 0.6); } }
  else if (m.k === 'cover') { const [e, n] = m.pts[0], r = m.w || 0.33; blob(e, n, r * 1.6, '50,44,40', 0.4); y.fillStyle = m.c || 'rgba(62,60,58,.95)'; y.beginPath(); y.arc(e, n, r, 0, 7); y.fill(); }
}
function* pictures(T, sharp) {
  const A = Math.round(320 * sharp), B = Math.round(720 * sharp), sc = canvas(A), dc = canvas(B), near = [...SIDE, ...roads].filter((R) => { if (!beside(R, T, 41)) return false; for (let s = 0; s <= R.length; s += 8) { const [e, n] = R.at(s, 0); if (e > T.e0 - 40 && e < T.e0 + TILE + 40 && n > T.n0 - 40 && n < T.n0 + TILE + 40) return true; } return false; });
  const prep = (c, N) => { const x = c.getContext('2d'), k = N / TILE; x.setTransform(k, 0, 0, -k, -T.e0 * k, (T.n0 + TILE) * k); x.lineCap = 'round'; x.lineJoin = 'round'; return x; }, x = prep(sc, A), y = prep(dc, B);
  const poly = (c, P) => { c.beginPath(); P.forEach(([e, n], i) => (i ? c.lineTo(e, n) : c.moveTo(e, n))); c.closePath(); }, band = (R, l, r, a = 0, b = R.length, st = 2) => { const P = [], Q = []; for (let s = a; s < b + st; s += st) { const v = Math.min(s, b); P.push(R.at(v, -l)); Q.push(R.at(v, r)); if (v === b) break; } return P.concat(Q.reverse()); };
  // ---- what it is made of
  x.fillStyle = '#000'; x.fillRect(T.e0, T.n0, TILE, TILE); setSeed(900 + T.i * 31 + T.j * 7); const seedOf = (i, j) => (Math.abs(i * 7919 + j * 104729) % 9973) + 11;
  for (let i = Math.floor(T.e0 / 8) - 1; i <= (T.e0 + TILE) / 8 + 1; i++) for (let j = Math.floor(T.n0 / 8) - 1; j <= (T.n0 + TILE) / 8 + 1; j++) { setSeed(seedOf(i, j)); const e = i * 8 + rr(0, 8), n = j * 8 + rr(0, 8), q = alongside(e, n)[0], town = q && !/^court/.test(q.R.id), p = town ? (q.gap < 34 ? 1.6 : 0.4) : 0.3; if (rnd() > p) continue; const r = town && q.gap < 34 ? rr(6, 9.5) : rr(3.5, 7.5), g = x.createRadialGradient(e, n, 0, e, n, r), c = town && (q.R.grey ? q.gap < 18 && rnd() < 0.86 : rnd() < 0.5 && q.gap < 16) ? '255,0,0' : '0,0,255'; g.addColorStop(0, `rgba(${c},.95)`); g.addColorStop(0.55, `rgba(${c},.8)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(e, n, r, 0, 7); x.fill(); }
  // where a place says that grass, weeds and fallen leaves cover the ground (`turf`: outlines), no bare earth shows between the roads and the houses
  for (const p of PLACES) for (const q of p.turf || []) { x.fillStyle = '#000'; x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 3; poly(x, q); x.stroke(); x.fill(); }
  // bare earth at the road edge, trodden and driven over; then a cement strip in front of the shops
  for (const R of near) { const g = R.verge ?? (/^court/.test(R.id) ? 0.9 : 3.2); if (R.grey) { x.fillStyle = 'rgb(255,0,0)'; poly(x, band(R, R.left + 6, R.right + 6)); x.fill(); continue; } for (const [m, a] of [[g + 1, 0.4], [g, 0.75], [g * 0.4, 1]]) { x.globalAlpha = a; x.fillStyle = SOIL; poly(x, band(R, R.left + m, R.right + m)); x.fill(); } x.globalAlpha = 1; }
  for (const b of BUILDINGS) { const [p, q] = b.p; if (!b.shops && !b.porch) continue; if (Math.max(p[0], q[0]) < T.e0 - 8 || Math.min(p[0], q[0]) > T.e0 + TILE + 8 || Math.max(p[1], q[1]) < T.n0 - 8 || Math.min(p[1], q[1]) > T.n0 + TILE + 8) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], v = [u[1], -u[0]]; for (const [d, a] of [[4.6, 0.35], [3.4, 0.6], [2.2, 0.9]]) { x.globalAlpha = a; x.fillStyle = 'rgb(255,0,0)'; poly(x, [[p[0] - u[0], p[1] - u[1]], [q[0] + u[0], q[1] + u[1]], [q[0] + u[0] + v[0] * d, q[1] + u[1] + v[1] * d], [p[0] - u[0] + v[0] * d, p[1] - u[1] + v[1] * d]]); x.fill(); } x.globalAlpha = 1; }
  yield null;
  for (const f of ['l', 'r']) for (const R of near) { const F = R.foot[f]; if (!F) continue; x.fillStyle = 'rgb(255,0,0)'; const a = F.from || 0, b = Math.min(F.to ?? R.length, R.length); poly(x, f === 'l' ? band(R, R.left + F.w, -R.left, a, b) : band(R, -R.right, R.right + F.w, a, b)); x.fill(); }
  for (const R of near) { x.fillStyle = COL[R.surface]; poly(x, band(R, R.left, R.right)); x.fill(); if (R.surface === 'worn') { x.globalAlpha = 0.4; x.fillStyle = COL.asphalt; poly(x, band(R, R.left * 0.7, R.right * 0.7)); x.fill(); x.globalAlpha = 1; } }
  for (const p of PLACES) for (const a of p.areas || []) { x.fillStyle = COL[a.surface]; poly(x, a.p); x.fill(); }
  yield null;
  // ---- marks of use
  for (const R of near) { if (R.id === 'court-1') continue; const lanes = R.left > 5 ? [-0.72, -0.44, -0.2, 0.2, 0.44, 0.72] : [-0.62, -0.2, 0.2, 0.62]; for (const f of lanes) for (let k = 0; k < 2; k++) { y.strokeStyle = R.surface === 'concrete' ? 'rgba(84,68,54,.07)' : 'rgba(48,43,40,.1)'; y.lineWidth = 0.4 + k * 0.35; y.beginPath(); for (let s = 0; s <= R.length; s += 3) { const [e, n] = R.at(Math.min(s, R.length), f * (f < 0 ? R.left : R.right) + Math.sin(s * 0.11 + f * 9 + k) * 0.18); s ? y.lineTo(e, n) : y.moveTo(e, n); } y.stroke(); } }
  const blob = (e, n, r, c, a) => { const g = y.createRadialGradient(e, n, 0, e, n, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.6, `rgba(${c},${a * 0.8})`); g.addColorStop(1, `rgba(${c},0)`); y.fillStyle = g; y.beginPath(); y.arc(e, n, r, 0, 7); y.fill(); };
  const box = (m, w, l, c) => { y.save(); y.translate(m.e, m.n); y.rotate(-m.h); y.fillStyle = c; y.fillRect(-w / 2, -l / 2, w, l); y.restore(); };
  /** Roads marked `soft`: what was mended has worn into the road, so there is no straight edge. Uses no random number, everything after it stays where it was. */
  const smear = (m) => { const cut = m.k === 'cut', W = cut ? m.l : m.w, L = cut ? m.w : m.l, r = Math.min(W, L) * 0.62, z = Math.max(W, L), n = Math.max(3, Math.ceil(z / r * 1.6)), v = (q) => Math.sin(m.e * 12.9 + m.n * 78.2 + q * 37.7); y.save(); y.translate(m.e, m.n); y.rotate(-m.h - (W > L ? Math.PI / 2 : 0)); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n * 2 - 1; blob(v(i) * r * 0.45, f * z * 0.46 + v(i + 40) * r * 0.3, r * (0.75 + 0.35 * v(i + 80)) * Math.sqrt(1.15 - f * f), cut ? '104,92,80' : '42,38,36', (cut ? 0.2 : m.d * 0.5)); } y.restore(); };
  for (const m of marksOf(T)) {
    if (m.k === 'stain') { /* never a round disc: a few long spots drawn along the road, each somewhere else, pale ones fainter */ const pale = m.c[0] === '1', w = (q) => Math.sin(m.e * 12.9 + m.n * 78.2 + q * 37.7); for (let q = 0; q < 4; q++) { y.save(); y.translate(m.e + w(q) * m.r * 0.6, m.n + w(q + 9) * m.r * 0.6); y.rotate(w(q + 5) * 0.7 - (m.h || 0)); y.scale(0.45 + 0.25 * Math.abs(w(q + 3)), 1); blob(0, 0, m.r * (0.55 + 0.3 * w(q + 7)), m.c, m.a * (pale ? 0.3 : 0.55)); y.restore(); } } else if (m.k === 'oil') { blob(m.e, m.n, m.r, '22,20,20', 0.42); blob(m.e + Math.sin(m.h) * m.r * 1.6, m.n + Math.cos(m.h) * m.r * 1.6, m.r * 0.5, '22,20,20', 0.3); } else if (m.k === 'silt') { y.save(); y.translate(m.e, m.n); y.rotate(-m.h); y.scale(0.42, 1); blob(0, 0, m.r, m.c, m.a); y.restore(); }
    else if (m.soft) smear(m); else if (m.k === 'patch') { box(m, m.w, m.l, `rgba(38,35,33,${m.d})`); box(m, m.w * 0.86, m.l * 0.94, `rgba(66,60,56,${m.d * 0.5})`); } else if (m.k === 'cut') { const g = { ...m, h: m.h + Math.PI / 2 }; box(g, m.w, m.l * 0.94, 'rgba(120,104,88,.4)'); box(g, m.w * 0.12, m.l * 0.94, 'rgba(40,34,30,.35)'); }
    else if (m.k === 'cover') { blob(m.e, m.n, m.r * 1.7, '60,52,46', 0.35); y.fillStyle = 'rgba(58,55,53,.95)'; y.beginPath(); y.arc(m.e, m.n, m.r, 0, 7); y.fill(); y.strokeStyle = 'rgba(124,116,106,.8)'; y.lineWidth = 0.05; y.stroke(); }
    else if (m.k === 'crack') { setSeed(Math.floor(m.z * 1e6)); y.strokeStyle = 'rgba(30,25,22,.55)'; y.lineWidth = 0.07; y.beginPath(); let e = m.e, n = m.n, a = m.a; y.moveTo(e, n); for (let i = 0; i < m.l / 0.18; i++) { a += rr(-0.5, 0.5); e += Math.sin(a) * 0.18; n += Math.cos(a) * 0.18; y.lineTo(e, n); } y.stroke(); }
    else if (m.k === 'leaf') { y.save(); y.translate(m.e, m.n); y.rotate(m.a); y.fillStyle = m.c; y.beginPath(); y.ellipse(0, 0, 0.1 * m.z, 0.05 * m.z, 0, 0, 7); y.fill(); y.restore(); }
  }
  yield null;
  // marks put down by hand from the photographs
  for (const p of PLACES) for (const m of p.marks || []) { if (!m.pts.some(([e, n]) => e > T.e0 - 12 && e < T.e0 + TILE + 12 && n > T.n0 - 12 && n < T.n0 + TILE + 12)) continue; setSeed(Math.floor(Math.abs(m.pts[0][0] * 91 + m.pts[0][1] * 577)) + 3); handMark(y, m, blob); }
  return [sc, dc];
}

/** One tile. sharp = size of its pictures (1 full, .5 for a phone). */
export function* tileSteps(scene, S, T, sharp = 1, heights = null) {
  const W = TILE + 1, m = 5, B = W + m * 2, pos = new Float32Array(B * B * 3); let k = 0;
  for (let j = 0; j < B; j++) { if (j % 6 === 5 && !heights) yield null; for (let i = 0; i < B; i++) { const e = T.e0 - m + i, n = T.n0 + TILE + m - j; pos[k++] = e; pos[k++] = heights?.length === B * B ? heights[j * B + i] : terrainHeight(e, n); pos[k++] = -n; } }
  // Where the distant ground (10 m squares) begins, follow its straight edges so no gap opens.
  const at = (i, j) => ((j + m) * B + i + m) * 3 + 1, side = (free, ix) => { if (!free) return; for (let a = 0; a < TILE; a += 10) { const p = pos[ix(a)], q = pos[ix(a + 10)]; for (let u = 1; u < 10; u++) pos[ix(a + u)] = p + (q - p) * u / 10; } };
  const out = (di, dj) => !tiles.has(key(T.i + di, T.j + dj)); side(out(-1, 0), (a) => at(0, a)); side(out(1, 0), (a) => at(TILE, a)); side(out(0, 1), (a) => at(a, 0)); side(out(0, -1), (a) => at(a, TILE));
  const big = new THREE.BufferGeometry(); big.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  yield* waterFieldSteps(big, B, B, 1, (e, n) => { const Q = alongside(e, n), q = Q.find((c) => c.gap < 0 && c.over <= 0.5) || Q[0]; if (!q) return { s: e, r: n, heading: 0, edge: -20, tone: 1, joint: 0, line: 0 }; const R = q.R, h = R.at(q.s, 0)[3]; return { s: R.base + q.s, r: q.r, heading: h, edge: q.over > 0.5 ? -q.over : -q.gap, tone: R.grey && q.gap < 16 ? 0.5 - 0.5 * greyAt(R, q.s) : 0.86, joint: q.over > 0.5 ? 0 : R.slab ? 1.5 + 0.5 * Math.min(1, R.joints ?? 1) : R.surface === 'concrete' ? R.joints ?? 1 : 0, line: DECKS?.dry(e, n) ? -1 /* dry, under a bridge: src/water.js */ : R.edge && !(q.s < R.unmarked) ? 1 : 0 }; });
  yield null; const g = new THREE.BufferGeometry(), N = W * W, nor = new Float32Array(N * 3), H = (i, j) => pos[at(i, j)];
  for (const name of ['position', 'run', 'flo', 'way', 'edg']) { const a = big.attributes[name], z = a.itemSize, o = new Float32Array(N * z); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) for (let q = 0; q < z; q++) o[(j * W + i) * z + q] = a.array[((j + m) * B + i + m) * z + q]; g.setAttribute(name, new THREE.BufferAttribute(o, z)); }
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = (H(i - 1, j) - H(i + 1, j)) / 2, z = (H(i, j - 1) - H(i, j + 1)) / 2, l = Math.hypot(x, 1, z); nor.set([x / l, 1 / l, z / l], (j * W + i) * 3); } g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  let idx = []; if (LEAN.on) idx = flatten(W, W, H, (i, j) => (inArea(T.e0 + i + 0.5, T.n0 + TILE - j - 0.5) ? false : Math.abs(H(i, j) - H(i + 1, j + 1)) <= Math.abs(H(i + 1, j) - H(i, j + 1)) ? 2 : true)); else for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) { if (inArea(T.e0 + i + 0.5, T.n0 + TILE - j - 0.5)) continue; const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (Math.abs(H(i, j) - H(i + 1, j + 1)) <= Math.abs(H(i + 1, j) - H(i, j + 1))) idx.push(a, c, d, a, d, b); else idx.push(a, c, b, b, c, d); } if (!idx.length) return null; g.setIndex(idx); raise(g, { e0: T.e0, e1: T.e0 + TILE, n0: T.n0, n1: T.n0 + TILE });
  const z = []; for (const p of PLACES) for (const c of p.zebras || []) { const R = road(c.road), [e, n] = R.at(c.s, 0); if (e > T.e0 - 14 && e < T.e0 + TILE + 14 && n > T.n0 - 14 && n < T.n0 + TILE + 14) z.push([R.base + c.s - c.w / 2, R.base + c.s + c.w / 2, ...(c.r || [0.4 - R.left, R.right - 0.4]), c.bar ?? 1.05, c.fresh ? 0.3 : 0]); }
  yield null; const [sc, dc] = yield* pictures(T, sharp); yield null; const mesh = place(new THREE.Mesh(g, groundMaterial(S, { e0: T.e0, e1: T.e0 + TILE, n0: T.n0, n1: T.n0 + TILE }, sc, dc, z)), 'ground', { cast: false }); mesh.name = 'groundtile'; if (!LEAN.on) mesh.userData.grid = { W, D: W, box: [T.e0, T.e0 + TILE, T.n0, T.n0 + TILE], hole: (i, j) => inArea(T.e0 + i + 0.5, T.n0 + TILE - j - 0.5) }; /* for src/faraway.js */ scene.add(mesh); return mesh;
}
/** One whole tile at once. tileSteps is the same with places to pause. */
export function groundTile(scene, S, T, sharp = 1) { for (const _ of tileSteps(scene, S, T, sharp)) void _; }
