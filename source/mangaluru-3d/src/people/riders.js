// People inside vehicles. A vehicle model stays as it is; crewed() returns the same model with people in it:
//   near model: one extra mesh for everybody (the `crew`), in the people material
//   far model:  the lightest figures, dyed from the vehicle's own strip of flat colours and merged into its body,
//               so they come along in instanced copies without a draw call of their own
// All points are in the vehicle's own metres: z from the nose (0) to the tail, y up, +x the driver's side.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Q, PSW } from '../vehicle/hull.js';
import { lampsOf, INSIDE } from '../vehicle/lights.js';
import { person, figureFor, material, postureOf } from './index.js';
import { skeleton, solve, app } from './pose.js';
import { stream, hex } from './mesh.js';

export const seedOf = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 99991; };
const KEEP = ['position', 'normal', 'uv', 'ca', 'cb'], M = new THREE.Matrix4(), E = new THREE.Euler();
/** One person as triangles without an index, put in place. */
function flat({ rec, pose, at, yaw = 0, level }) {
  const m = figureFor(rec, pose, level), g = m.geometry.toNonIndexed(); m.geometry.dispose(); for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k); if (at) g.applyMatrix4(M.makeRotationFromEuler(E.set(0, -yaw, 0)).setPosition(...at)); return g;
}
const dyes = PSW.map(hex), near = new Map();
/** The closest flat colour: 0-2 are skins, 3 hair, the rest cloth. */
function dyeOf(r, g, b, kind) { const k = `${r},${g},${b},${kind}`; if (near.has(k)) return near.get(k); let best = 4, bd = 1e9; const [a, z] = kind === 1 ? [0, 3] : kind === 2 ? [3, 4] : [3, dyes.length], q = kind === 1 ? 0.97 : 0.88; for (let i = a; i < z; i++) { const [x, y, w] = dyes[i], d = (x - r * q) ** 2 * 0.3 + (y - g * q) ** 2 * 0.5 + (w - b * q) ** 2 * 0.2; if (d < bd) { bd = d; best = i; } } near.set(k, best); return best; }
/** Far figure in the vehicle's own drawing. below: leave out what the body hides. */
function onAtlas(g, atlas, below = -9) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, A = g.attributes.ca.array, n = P.length / 9, p = [], o = [], u = [];
  for (let t = 0; t < n; t++) { const i = t * 9, c = t * 12; if (P[i + 1] < below && P[i + 4] < below && P[i + 7] < below) continue; const s = atlas.swatch('p' + dyeOf(A[c], A[c + 1], A[c + 2], Math.round(A[c + 3] / 50))); for (let k = 0; k < 9; k++) { p.push(P[i + k]); o.push(N[i + k]); } u.push(...s, ...s, ...s); }
  const q = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', o, 3], ['uv', u, 2]]) q.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); return q;
}
const NONE = new THREE.BufferGeometry(); for (const [k, z] of [['position', 3], ['normal', 3], ['uv', 2]]) NONE.setAttribute(k, new THREE.BufferAttribute(new Float32Array(z), z)); for (const k of ['ca', 'cb']) NONE.setAttribute(k, new THREE.BufferAttribute(new Uint8Array(4), 4, true)); NONE.setDrawRange(0, 0);
/** The same vehicle with people. list: [{rec, pose, at, yaw, level, thin (left out of the far model), open (not hidden by the body)}]. below: height under which the body hides them from outside. */
export function crewed(v, list, { below } = {}) {
  if (!list.length) return v; lampsOf(v); // the lamps are found on the empty body, and shared
  if (Q.k < 0.7) return { ...v, body: mergeGeometries([v.body, ...list.filter((o) => !o.thin).map((o) => onAtlas(flat({ ...o, level: 'far' }), v.atlas, o.open ? undefined : below))]), crew: NONE };
  return { ...v, crew: mergeGeometries(list.map((o) => flat({ level: 'mid', ...o }))) };
}
/** The people material with the light inside a bus or an auto at night. idle: standing with the lamps off. */
export const crewMaterial = (type, idle = false) => material({ cab: idle ? null : type === 'bus' || type === 'auto' ? type : null, box: INSIDE[type] });

// ---- who sits where
const sitH = (rec) => 0.8 * rec.H / 1.7;
/** Auto-rickshaw: driver on the front bench, `back` people behind. */
export function inAuto(o, seed) {
  const q = stream(seed), L = []; if (o.driver !== false) L.push({ rec: person(seed + 1, { role: 'auto' }), level: 'near', pose: { pose: 'auto', hip: [0, 0.86, 1.2], hands: [[-0.29, 1.037, 0.745], [0.29, 1.037, 0.745]], feet: [[-0.17, 0.41, 0.86], [0.18, 0.41, 0.84]], ...(o.look && { head: { turn: o.look } }) } });
  const n = o.back || 0, X = n === 1 ? [q() < 0.5 ? 0.27 : -0.26] : n === 2 ? [-0.28, 0.25] : [-0.37, 0.01, 0.38]; for (let i = 0; i < n; i++) { const kid = n === 3 && i === 1, rec = person(seed + 11 + i * 7, { cap: null, ...(kid ? { group: 'child' } : {}) }), x = X[i] + 0.03 * (q() - 0.5), ph = q() < 0.3, hip = [x, 0.915, 2.03 + 0.03 * q()]; L.push({ rec, pose: { pose: ph ? 'sitphone' : 'busseat', hip, lean: -0.1 + 0.08 * q(), feet: [[x - 0.09, 0.41, 1.6 + 0.05 * q()], [x + 0.1, 0.41, 1.63]] } }); } return L;
}
/** Who rides in the traffic, one line for each look; src/fleet.js deals them out in turn. Mostly shirts for men and churidars for women, some kurtas and kurtis, few hoodies; about half with a helmet, as the pictures of the streets show (the shares are by eye).
 *  wear: an outfit of record.js, or 'kurta' (long shirt for men); top, legs: colours; helmet: colour, bare: none; back: the same for who sits behind, side: sideways. */
export const RIDERS = {
  bike: [{ wear: 'office', top: '#b9c9dc', helmet: '#1c1d21' }, { wear: 'shirt', top: '#6f2f35', pat: 'check', bare: true }, { wear: 'kurta', top: '#e3d9c2', helmet: '#8c1b1b' }, { wear: 'shirt', top: '#dfe3e6', helmet: '#3c3f44', back: { woman: true, side: true, hair: 'plait', top: '#a8324a' } }, { wear: 'casual', top: '#b98a2c', bare: true }, { wear: 'shirt', top: '#5f6f63', helmet: '#d0d0cc', back: { wear: 'shirt', top: '#d8cdb8' } }, { wear: 'college', helmet: '#26334d', bag: true }, { wear: 'shirt', top: '#d8cdb8', pat: 'stripe', tuck: true, bare: true, back: { woman: true, top: '#1f5f6b', helmet: '#1c1d21' } }, { wear: 'hoodie', helmet: '#d0d0cc' }, { wear: 'shirt', top: '#8d9aa8', group: 'older', helmet: '#1c1d21' }],
  scooter: [{ woman: true, top: '#c7566b', helmet: '#d0d0cc' }, { wear: 'shirt', top: '#a9b7a4', helmet: '#1c1d21' }, { woman: true, wear: 'kurti', top: '#2f4f86', bare: true }, { wear: 'kurta', top: '#7a8fa6', bare: true }, { woman: true, top: '#3f6b4a', helmet: '#8c1b1b', back: { woman: true, group: 'teen', top: '#d08a2c' } }, { wear: 'shirt', top: '#dfe3e6', pat: 'check', tuck: true, helmet: '#26334d', back: { woman: true, side: true, hair: 'pony', top: '#6a2f63' } }, { woman: true, top: '#e3d3b5', helmet: '#3c3f44' }, { wear: 'casual', top: '#38404e', tuck: true, bare: true, back: { wear: 'shirt', top: '#8fa9c7', group: 'teen' } }],
};
/** Their colours, dealt out alongside. */
export const TONES = { bike: ['#17181b', '#8b1518', '#23407a', '#3b3d40', '#101114'], scooter: ['#6e7378', '#1f3f8c', '#d3d3cf', '#7c1a2a'] };
/** The person behind one of those lines. */
function rider(seed, o, extra = {}) {
  const f = !!o.woman, long = o.wear === 'kurta', rec = person(seed, { role: 'rider', sex: f ? 'f' : 'm', group: o.group || (f ? 'woman' : 'man'), outfit: long ? 'shirt' : o.wear || (f ? 'churidar' : 'shirt'), bag: o.bag ? 'backpack' : null, scarf: null, helmet: o.bare ? null : o.helmet || null, ...extra });
  if (long) { rec.top = { kind: 'kurti', color: o.top, color2: o.top, pat: 'plain', sleeve: 'full', len: 0.5, flare: 0.05, slit: 0.72, full: 0, vee: false }; rec.bottom = { kind: 'trouser', color: '#e4dfd0' }; } else if (o.top) { rec.top.color = o.top; if (rec.top.kind === 'shirt') { rec.top.pat = o.pat || 'plain'; if (!o.pat) rec.top.color2 = o.top; } }
  if (rec.bottom.kind === 'mundu') rec.bottom = { kind: 'trouser', color: '#33302c' }; if (rec.bag && !o.bag) rec.bag = null; rec.drape = null; /* a loose end would get into the wheel: it is tied or left at home */ rec.over = null; if (o.hair) { rec.tail = o.hair; rec.style = 'tied'; rec.fwd = 0; } if (o.tuck) rec.top.tuck = true; if (rec.top.len) { rec.top.len = Math.max(rec.top.len, long ? 0.55 : 0.53); rec.top.flare = Math.max(rec.top.flare || 0, 0.05); } /* long ones are gathered up to ride: hanging to the shin they would be stretched across the knees */ return rec;
}
/** Where a hand and a foot go, metres from the nose: the middle of the grip, the top of the rest. check-clothes.mjs holds the drawn hands and feet against these. */
export const HOLDS = { bike: { grip: [0.293, 1.035, 0.697], rest: [0.2, 0.376, 1.19], back: [0.205, 0.419, 1.42], side: [-0.3, 0.408, 1.5] }, scooter: { grip: [0.267, 1.035, 0.607], rest: [0.12, 0.34, 0.74], back: [0.245, 0.379, 1.35], side: [-0.31, 0.379, 1.4] } };
/** Two-wheelers. o: a line of RIDERS; or who: somebody in particular (you), with helmet: colour. */
export function onTwo(kind, o, seed) {
  if (!o.rider) return []; const sc = kind === 'scooter', y = sc ? 0.9 : 0.925, z = sc ? 1.17 : 1.26, F = HOLDS[kind], [gx, gy, gz] = F.grip, pair = ([x, h, d], w = 0) => [[-x, h, d + w], [x, h, d]], rec = o.who ? { ...o.who, helmet: o.helmet } : rider(seed + 1, o);
  const L = [{ rec, level: 'near', pose: { pose: 'ride', hip: [0, y, z], lean: sc ? 0.05 : 0.2, hands: [[-gx, gy + 0.032, gz + 0.012], [gx, gy + 0.032, gz + 0.012]], feet: pair(F.rest, sc ? 0.02 : 0) } }];
  if (o.back) { const p = rider(seed + 5, { ...o.back, bare: !o.back.helmet }), c = [0, y + 0.055, z + 0.37], bones = (who, pose) => { const J = skeleton(who); return { J, ...solve(J, postureOf(J, who, pose)) }; }, plus = (a, b) => a.map((v, i) => v + b[i]);
    if (o.back.side) { // both feet on the step at the left, one hand on the shoulder in front, the other in the lap
      const q = bones(rec, L[0].pose), s = plus(q.chest, app(q.chestR, plus(q.J.side[0].shoulder, q.J.chest.map((v) => -v)))), [fx, fy, fz] = F.side; L.push({ rec: p, pose: { pose: 'sidesaddle', hip: c, feet: [[fx - 0.02, fy, fz + 0.075], [fx, fy, fz - 0.055]], twist: -0.5, hands: [[-0.3, c[1] + 0.088, c[2] + 0.03], plus(s, [-0.02, 0.042, 0.04])], palm: [[0, -1, 0], [0, -1, 0]], handDir: [[-0.85, -0.12, -0.55], [-0.05, -0.2, -1]], elbow: [[-0.95, -0.5, 0.45], [-0.9, -0.35, -0.2]], curl: ['flat', 'easy'] } }); }
    else { const pose = { pose: 'pillion', hip: c, feet: pair(F.back) }, K = bones(p, pose).knees, on = K.map((k, i) => [0.62 * k[0] + 0.38 * (i ? 0.09 : -0.09), 0.62 * k[1] + 0.38 * (c[1] - 0.03) + 0.1, 0.62 * k[2] + 0.38 * c[2]]); L.push({ rec: p, pose: { ...pose, hands: on, palm: [[0, -1, 0], [0, -1, 0]], handDir: [[0.12, -0.12, -1], [-0.12, -0.12, -1]], curl: ['flat', 'flat'] } }); } } return L; // hands on the thighs
}
const wheelHands = ([x, y, z], tilt = -0.42, r = 0.18) => [-1, 1].map((s) => { const a = s < 0 ? 2.75 : 0.35, u = Math.cos(a) * r, v = Math.sin(a) * r; return [x + u, y + v * Math.cos(tilt) + 0.012, z + v * Math.sin(tilt) + 0.03]; });
/** Cars and vans: someone at the wheel, often someone beside, sometimes a family behind. roof(z) limits how tall one sits. */
export function inCar(v, seed) {
  const d = v.def, q = stream(seed), W = d.W / 2, top = v.fn.T, fz = d.van ? 0.75 : d.ws[1] - 0.12, wh = [0.36 * (W / 0.86), top(d.ws[0]) - 0.03, d.ws[0] + 0.6], L = [], hipAt = (rec, z) => Math.max(0.56, Math.min(0.68, Math.min(top(z + 0.04), top(z + 0.2)) - 0.055 - sitH(rec)));
  const base = { role: 'rider', bag: null, umbrella: null }, dr = person(seed + 1, { ...base, sex: q() < 0.24 ? 'f' : 'm' }), z = fz + 0.09, y = hipAt(dr, z), fy = v.fn.B(d.ws[0] + 0.4) + 0.12; if (dr.group === 'child') dr.H = 1.6;
  L.push({ rec: dr, pose: { pose: 'car', hip: [wh[0], y, z], lean: d.van ? -0.02 : -0.16, hands: wheelHands(wh), feet: [[wh[0] - 0.1, fy, z - (d.van ? 0.42 : 0.6)], [wh[0] + 0.1, fy, z - (d.van ? 0.42 : 0.62)]] } });
  const sit = (rec, x, zz, back) => { const h = hipAt(rec, zz); L.push({ rec, pose: { pose: q() < 0.25 ? 'sitphone' : 'busseat', hip: [x, h, zz], lean: -0.17, feet: [[x - 0.1, fy, zz - (back ? 0.42 : d.van ? 0.42 : 0.58)], [x + 0.1, fy, zz - (back ? 0.45 : d.van ? 0.4 : 0.55)]], head: { turn: (q() - 0.5) * 0.9 } } }); };
  if (q() < 0.62) sit(person(seed + 2, { ...base, cap: null }), -wh[0], z + 0.02, false); const n = q() < 0.45 ? 1 + Math.floor(q() * 2.6) : 0, X = n === 1 ? [-W * 0.42] : n === 2 ? [-W * 0.42, W * 0.42] : [-W * 0.5, 0.02, W * 0.5]; for (let i = 0; i < n; i++) sit(person(seed + 3 + i, { ...base, cap: null, ...(n === 3 && i === 1 ? { group: 'child' } : {}) }), X[i], fz + 1.02, true); return L;
}
/** Goods vehicles: driver, and often a helper on the other side. */
export function inCab(v, o, seed) {
  if (o.driver === false) return []; const q = stream(seed), three = v.type === 'ape' || v.type === 'gas' || v.three, d = v.cab, L = [], hands = [-1, 1].map((s) => [d.dx + s * (three ? 0.26 : 0.17), d.belt + 0.04, d.ws + 0.4]), hip = (x) => [x, d.sy + 0.155, d.sz], feet = (x) => [[x - 0.12, d.floor, d.sz - 0.48], [x + 0.13, d.floor, d.sz - 0.5]];
  L.push({ rec: person(seed + 1, { role: 'rider', sex: 'm', group: 'man', outfit: q() < 0.5 ? 'khaki' : 'casual', bag: null }), level: 'near', pose: { pose: three ? 'auto' : 'car', hip: hip(d.dx), lean: 0.05, pelvis: 0, footPitch: [0, 0], hands, feet: feet(d.dx) } });
  if (!three && q() < 0.65) L.push({ rec: person(seed + 4, { role: 'rider', sex: 'm', group: 'man', bag: null }), pose: { pose: 'busseat', hip: hip(-d.dx), lean: -0.02, feet: feet(-d.dx), head: { turn: -0.5 } } }); return L;
}
/** A town bus: every seat taken, the aisle full, people on the steps of both doors, the conductor among them. Women sit in front, on the seats kept for them, more so on the right;
 *  behind them men and women, and those who stand further back are mostly men: so says someone who knows the city's buses. (Star of Mysore reports the same order, front for women and back for men, for Mysuru.) */
export function inBus(seed, B) {
  const q = stream(seed), L = [], F = B.floor, woman = (p) => (q() < p ? 'f' : 'm'), who = (o = {}) => person(Math.floor(q() * 9e4), { cap: null, umbrella: null, ...o });
  L.push({ rec: person(seed, { role: 'conductor', bag: null, pouch: false }), level: 'near', pose: { pose: 'car', hip: [0.62, 1.46, 1.5], lean: 0.08, pelvis: -0.05, footPitch: [0, 0], hands: [[0.44, 1.6, 1.0], [0.8, 1.6, 1.0]], feet: [[0.5, F, 0.98], [0.75, F, 0.96]] } });
  for (const [s, z] of B.seats) for (const x of [0.965, 0.565]) { const rec = who({ sex: woman(z < 5.6 ? 0.97 : z < 6.4 ? (s > 0 ? 0.75 : 0.35) : 0.24) }); if (rec.bag === 'backpack') rec.bag = null; const X = s * (x + 0.02 * (q() - 0.5)); L.push({ rec, pose: { pose: q() < 0.24 ? 'sitphone' : 'busseat', seat: B.seatY - F, head: { turn: (q() - 0.5) * 1.3 + (x > 0.9 ? s * 0.35 : -s * 0.15), pitch: -0.06 - 0.3 * q() ** 3 } }, at: [X, F, z - 0.015 + 0.03 * q()], thin: x < 0.9 }); }
  // standing: two loose lines back to back, everyone at their own angle, a hand up on the rail in front of them
  for (let z = 2.35, k = 0; z < 9.75; k++) { const s = k % 2 ? 1 : -1, rec = who({ bag: q() < 0.3 ? 'backpack' : null, sex: woman(z < 4.3 ? 0.8 : z < 5.6 ? 0.4 : 0.07) }), away = q() < 0.18, yaw = s * (away ? 0.35 : 1.45 + 0.7 * (q() - 0.5)); const at = [s * (0.155 + 0.05 * q()), F, z], dx = s * 0.36 - at[0], dz = 0.22 * (q() - 0.5), c = Math.cos(yaw), n = Math.sin(yaw); L.push({ rec, pose: { pose: q() < 0.86 ? 'rail' : q() < 0.5 ? 'phone' : 'stand', grab: [dx * c + dz * n, Math.min(B.rail - F + 0.035, rec.H * 1.26), dz * c - dx * n] }, at, yaw }); z += 0.2 + 0.13 * q(); }
  B.doors.forEach(([a, b], i) => { const m = (a + b) / 2;
    L.push({ rec: i === 0 ? person(seed + 7, { role: 'conductor', bag: null }) : who({ sex: 'm', group: 'teen', bag: null }), level: 'near', pose: { pose: 'stand', hands: [[-0.24, 0.98, -0.12], [0.3, 0.98, -0.2]], palm: [null, null], curl: ['grip', 'grip'], elbow: [0.6, -0.5, 0.4], head: { turn: i ? -0.5 : 0.7, pitch: 0 } }, at: [-1.0, B.step[0], m + 0.02], yaw: -1.5, open: true });
    for (const z of i ? [a + 0.17, b - 0.14] : [b - 0.12]) L.push({ rec: who({ sex: woman(i ? 0.08 : 0.7), bag: null }), pose: { pose: 'rail', rail: 1.75 }, at: [-0.76, B.step[1], z], yaw: -1.2 - 0.5 * q(), open: true }); }); return L;
}
