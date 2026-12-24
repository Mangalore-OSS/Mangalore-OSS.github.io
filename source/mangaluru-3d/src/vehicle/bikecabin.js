// The motorbike and the scooter you ride: bar, dials, levers, cables and mirrors as the rider sees them, and the rider. Metres from the front (z), +x = right. Invented words and numbers only.
//
// Sizes (looked up 2026-12-24). Motorbike, the common commuter of about 100 cc: 2000 x 720 x 1052 mm, wheelbase 1236 mm, seat 785 mm, 112 kg
//   https://www.autocarindia.com/bikes/hero-motocorp/splendor-plus/specifications
//   https://www.team-bhp.com/new-bikes/hero/splendor-plus/specifications/
// Scooter of about 110 cc: 1833 x 697 x 1156 mm, wheelbase 1260 mm, seat 764 mm, 106 kg
//   https://www.zigwheels.com/honda-bikes/activa-6g/specifications
//   https://www.bikedekho.com/honda/activa/specifications
// The outsides in bikes.js have a wheelbase of 1.32 m and 1.23 m. Everything on the bar is estimated from how such machines are usually laid out,
// and held against photographs looked at on 2026-12-24: a rider's view over a scooter's bar (levers, switches, mirrors) and a scooter from Rajasthan (black plastic towards the rider, ribbed mat). The motorbike was held against one from outside only (chrome bar, black grips, mirrors on stalks, wire wheels).
//   https://commons.wikimedia.org/wiki/File:Hero_Honda_Splendor_Plus_2004_Model.jpg, by Sonachalam 2k Ramalingame, CC BY-SA 4.0
//   https://commons.wikimedia.org/wiki/File:Honda_Zoomer_50cc_2008_Handlebar.JPG, by Khaosaming, CC BY-SA 3.0
//   https://commons.wikimedia.org/wiki/File:Honda_Activa_6G.jpg, by Alka, CC BY-SA 4.0
import * as THREE from 'three';
import { Q } from './hull.js';
import { twoWheeler } from './bikes.js';
import { assemble } from './index.js';
import { figureFor } from '../people/index.js';
import { ME } from '../people/me.js';
import { AIR } from '../reveal.js';
import { Cab, dial, steerTo } from './cabin.js';
import { surfaces, gauge, tellTales, mirror, pipe, pad, bar, sheet } from './cabparts.js';

const BLACK = '#17181a', CHROME = '#c3c8c9', STEEL = '#8f9596', AMBER = '#e08a1a', damp = (k, dt) => 1 - Math.exp(-k * dt);
/** An oval housing, round behind, open in front (+z). */
function shell(k, mat, w, h, d, c, at, rot, n = 3) { const g = new THREE.SphereGeometry(1, 28, 16), P = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** (2 / n); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, y), a = Math.atan2(y, x), q = r ** 0.7; P.setXYZ(i, w / 2 * q * f(Math.cos(a)), h / 2 * q * f(Math.sin(a)), z < 0 ? z * d : z * 0.002); } g.computeVertexNormals(); return k.add(mat, g, c, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot, 'YXZ')).setPosition(...at)); }
/** The rider, with a head as seen from outside and without one as seen by himself. Shapes to blend: hands with the bar to the left and to the right (steerTo), feet on the ground (stand). */
export function rider(C, rec, base, hands, range, ground) {
  return [false, true].map((headless) => {
    const at = (a, o) => ({ ...base, headless, ...hands(a), ...o }), m = figureFor(rec, at(0), 'near'), A = m.geometry.attributes, take = (p) => { m.userData.pose(p); return [A.position.array.slice(), A.normal.array.slice()]; }, L = [take(at(-range)), take(at(range)), take(at(0, ground))]; m.userData.pose(at(0));
    m.geometry.morphAttributes.position = L.map((q) => new THREE.BufferAttribute(q[0], 3)); m.geometry.morphAttributes.normal = L.map((q) => new THREE.BufferAttribute(q[1], 3)); m.updateMorphTargets(); m.userData.pose = undefined; m.frustumCulled = false; C.add(m); if (headless) { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10).scale(0.064, 0.018, 0.062), new THREE.MeshStandardMaterial({ color: '#1d232b', roughness: 0.95 })); q.position.set(0, base.hip[1] + 0.475, base.hip[2] - 0.012 - base.lean * 0.45); m.add(q); } /* a dark shirt fills the collar when you look down at yourself */ return m;
  });
}
/** Both hands closed round the grips at angle a of the bar. head, ax: the point and the line the bar turns about; g: as for ends(); at: how far in from the end of the bar the middle of the hand is. */
export const clasp = (head, ax, { gx, gy, gz, slope }, at, a) => { const L = [-1, 1].map((s) => { const run = new THREE.Vector3(s, -slope[0], slope[1]).normalize(), fwd = new THREE.Vector3(s * slope[1], 0, -1).normalize().multiplyScalar(0.94).add(new THREE.Vector3(0, -0.34, 0)).normalize(), n = run.clone().cross(fwd).multiplyScalar(-s).normalize(), p = new THREE.Vector3(s * (gx - at), gy + slope[0] * at, gz - slope[1] * at).addScaledVector(fwd, 0.004).addScaledVector(n, -0.032).sub(new THREE.Vector3(...head)); for (const q of [p, fwd, n]) q.applyAxisAngle(ax, -a); return { p: p.add(new THREE.Vector3(...head)).toArray(), fwd: fwd.toArray(), n: n.toArray() }; }); return { hands: L.map((q) => q.p), handDir: L.map((q) => q.fwd), palm: L.map((q) => q.n) }; };
/** What both have: the shell, everything that turns with the bar in one group, and a group that leans. */
function frame(kind, color, head, axis, key) {
  Q.k = 1; const v = twoWheeler(kind, { split: true }), G = assemble(v, { color }), z0 = v.L / 2, body = G.userData.body, tip = new THREE.Group(), C = new THREE.Group(), turn = new THREE.Group(); tip.name = 'tip'; while (G.children.length) tip.add(G.children[0]); G.add(tip); G.userData.tip = tip; // tip leans about the line where the tyres stand
  C.position.z = -z0; body.add(C); turn.position.set(...head); C.add(turn); const skin = new THREE.Mesh(v.fork, G.userData.mats.body); skin.position.set(-head[0], -head[1], -head[2]); skin.castShadow = skin.receiveShadow = true; turn.add(skin);
  // the front wheel turns with the fork, about the same raked line: what the street gives it (an angle about the upright) is not used
  const W = G.userData.wheels[0], spin = W.spin; turn.add(spin); spin.position.set(-head[0], v.r - head[1], v.wb[0] - head[2]); W.steer = new THREE.Group();
  const own = surfaces(G.userData.lit, { key, dash: [0, 1.1, 0.58], low: 0, high: 1.3, open: true }), cab = (g) => { const q = new Cab(g); q.mats = own; return q; }, ax = new THREE.Vector3(...axis).normalize();
  return { v, G, C, turn, cab, o: (x, y, z) => [x - head[0], y - head[1], z - head[2]], set: (a) => turn.quaternion.setFromAxisAngle(ax, -a), held: (b, at, a) => clasp(head, ax, b, at, a) };
}
/** Grips, switches, levers and mirrors, on both machines. gx, gy, gz: the outer end of the bar; in_: how far in the grip ends. Returns the two levers. */
export function ends(F, k, { gx, gy, gz, slope, mir, tall }) {
  const { o, cab, turn } = F, on = (s, t, up = 0, fwd = 0) => o(s * (gx - t), gy + slope[0] * t + up, gz - slope[1] * t - fwd), yaw = Math.atan(slope[1]), L = [];
  for (const s of [-1, 1]) {
    pipe(k, 'rubber', [on(s, -0.012), on(s, 0.118)], 0.0172, '#121314', 16); for (let i = 0; i < 17; i++) k.ring('rubber', ...on(s, 0.004 + i * 0.0068), 0.0172, 0.0016, '#1d1e20', [0, Math.PI / 2 + s * yaw, 0]); k.cyl('rubber', ...on(s, -0.013), 0.0215, 0.007, '#151617', [Math.PI / 2, Math.PI / 2 + s * yaw, 0, 'YXZ'], 0.0215, 20); k.cyl('rubber', ...on(s, 0.122), 0.023, 0.007, '#151617', [Math.PI / 2, Math.PI / 2 + s * yaw, 0, 'YXZ'], 0.023, 20);
    // switches: on the left dipper, turn lamps and horn; on the right the starter
    const r = [0, -s * yaw, 0], w = (x, up, back) => { const p = on(s, 0.152 + x, up, -back); return p; }; k.soft('plastic', ...w(0, 0, 0.002), 0.05, 0.043, 0.046, BLACK, 0.012, r); pipe(k, 'plastic', [w(-0.0255, 0, 0), w(-0.0262, 0, 0)], 0.0185, '#0d0e0f', 14);
    if (s < 0) { k.soft('plastic', ...w(0, 0.013, 0.026), 0.018, 0.009, 0.008, '#b9bcbd', 0.002, r); k.soft('plastic', ...w(0, 0, 0.027), 0.022, 0.008, 0.009, '#a9acad', 0.002, r); k.cyl('paint', ...w(0, -0.0125, 0.026), 0.0062, 0.008, '#d9a51c', [Math.PI / 2, 0, 0], 0.0062, 14); } else k.cyl('paint', ...w(0, -0.007, 0.026), 0.0075, 0.008, '#c9281e', [Math.PI / 2, 0, 0], 0.0075, 14);
    // the lever, bent out in front of the grip, with a ball at its end; its clamp and the adjuster of the cable
    k.soft('steel', ...on(s, 0.178, 0.002, 0.018), 0.03, 0.024, 0.04, '#33363a', 0.006, r); const g = new THREE.Group(), p = on(s, 0.168, 0.002, 0.036); g.position.set(...p); turn.add(g); { const q = cab(g), z = (t, up, fwd) => { const b = on(s, t, up, fwd); return [b[0] - p[0], b[1] - p[1], b[2] - p[2]]; }; q.cyl('steel', 0, 0, 0, 0.009, 0.013, '#4a4d50', [0, 0, 0], 0.009, 12); pipe(q, 'steel', [[0, 0, 0], z(0.13, -0.004, 0.054), z(0.06, -0.01, 0.055), z(0.006, -0.012, 0.047), z(-0.004, -0.012, 0.044)], 0.0052, CHROME, 8); q.ball('steel', ...z(-0.007, -0.012, 0.043), 0.0088, 0.0088, 0.0088, CHROME); q.done(g); } L.push({ g, s });
    k.cyl('steel', ...on(s, 0.2, 0.004, 0.038), 0.0055, 0.022, STEEL, [0, 0, Math.PI / 2], 0.0055, 10);
    // the mirror on its stalk; a three-wheeler has its mirrors on the body
    if (!mir) continue; const [mx, my, mz] = mir, rot = [-0.2, -s * 0.24, 0]; pipe(k, 'steel', [on(s, 0.176, 0.012, 0.004), on(s, 0.176, 0.05, 0.006), o(s * (mx - 0.05), my - 0.075, mz - 0.012), o(s * mx, my - 0.015, mz - 0.02)], 0.0055, '#16171a', 8); k.cyl('steel', ...on(s, 0.176, 0.024, 0.004), 0.0095, 0.012, '#4a4d50', [0, 0, 0], 0.0095, 6); shell(k, 'plastic', tall[0] + 0.012, tall[1] + 0.012, 0.028, '#151618', o(s * mx, my, mz), rot, 3.2); mirror(turn, ...o(s * mx + s * -0.0009, my + 0.0008, mz + 0.004), tall[0], tall[1], [s * 0.2, 0.44, 0.28, -0.05], { turn: rot[1], tip: rot[0], n: 3.2 });
  } return L;
}
const me = (more) => ({ ...ME, fine: true, helmet: '#1c1d21', ...more });
/** What moves: bar, hands, needles, levers, and the feet that come down when it stands. */
function live(F, { whole, self, levers, range, sp, more, stand, eye, pitch }) {
  let down = 1; F.G.userData.cabin = { open: true, seats: { front: { eye, yaw: 0, pitch } }, whole, self, group: F.C, /** Left standing: on its side stand, leaning to the left. */ park(on) { stand.visible = on; F.G.userData.tip.rotation.z = on ? 0.13 : 0; if (on) F.set(0.4); },
    update({ v, steer, brake = 0, gas = 0, revs, dt = 1 / 60 }) { const a = Math.max(-range, Math.min(range, steer)), n = AIR.night.value, w = Math.abs(v); stand.visible = false; F.set(a); down += ((w < 1.1 ? 1 : 0) - down) * damp(7, dt); for (const m of [whole, self]) { steerTo(m, a / range); m.morphTargetInfluences[2] = down; } for (const { g, s } of levers) g.rotation.y = s * 0.16 * brake * (s > 0 || F.v.type === 'scooter' ? 1 : 0); sp.set(w * 3.6, n); more?.(n, w, revs); } }; self.visible = false; return F.G;
}

export function heroBike() {
  const F = frame('bike', '#8f1d1f', [0, 0.92, 0.6], [0, 0.92, 0.393], 'bike'), { C, turn, cab, o, G } = F, c = cab(C), k = cab(turn);
  // ---- the bar, its clamps on the fork, and what is bolted to it
  pipe(k, 'steel', [o(-0.345, 1.028, 0.724), o(-0.235, 1.044, 0.672), o(-0.15, 1.056, 0.628), o(0, 1.054, 0.622), o(0.15, 1.056, 0.628), o(0.235, 1.044, 0.672), o(0.345, 1.028, 0.724)], 0.0112, CHROME, 12, 0.05); k.soft('steel', ...o(0, 1.0, 0.604), 0.215, 0.026, 0.066, '#2b2e31', 0.01, [0.4, 0, 0]); for (const s of [-1, 1]) { k.soft('steel', ...o(s * 0.045, 1.035, 0.618), 0.03, 0.05, 0.036, '#3a3d40', 0.008, [0.4, 0, 0]); k.cyl('chrome', ...o(s * 0.08, 1.018, 0.608), 0.015, 0.012, CHROME, [0.4, 0, 0], 0.013, 16); }
  const B = { gx: 0.345, gy: 1.028, gz: 0.724, slope: [0.145, 0.47], mir: [0.335, 1.235, 0.585], tall: [0.128, 0.084] }, L = ends(F, k, B);
  // ---- two round dials in black pods with bright rings, lamps between them, the key below
  const R = [-0.72, 0, 0], P = (x, y, z) => { const s = Math.sin(R[0]), q = Math.cos(R[0]); return o(x, 1.112 + y * q - z * s, 0.558 + y * s + z * q); };
  for (const s of [-1, 1]) { const x = s * 0.064; k.cyl('plastic', ...P(x, 0, -0.028), 0.04, 0.056, '#141517', [Math.PI / 2 + R[0], 0, 0], 0.0535, 32); k.ring('chrome', ...P(x, 0, 0.001), 0.0515, 0.0036, CHROME, R); } k.soft('plastic', ...P(0, 0.004, -0.014), 0.06, 0.07, 0.03, '#1b1c1f', 0.008, R); k.soft('plastic', ...P(0, -0.01, -0.05), 0.12, 0.05, 0.03, '#141517', 0.008, R);
  const sp = dial(turn, 0.049, 120, 'km/h', ...P(-0.064, 0, 0.0005), R), fuel = gauge(turn, 0.049, 'FUEL', ['E', 'F'], ...P(0.064, 0, 0.0005), R), tell = tellTales(turn, ['#2fae4a', '#2f7fd0', '#e08a1a'], ...P(0, 0.004, 0.001), [R[0], 0, Math.PI / 2], 0.019, 0.0052);
  k.cyl('chrome', ...o(0, 1.068, 0.598), 0.0155, 0.014, CHROME, [0.5, 0, 0], 0.0155, 18); k.soft('steel', ...o(0, 1.09, 0.61), 0.022, 0.03, 0.003, '#b7babb', 0.001, [0.5, 0, 0]); k.soft('plastic', ...o(0, 1.106, 0.618), 0.026, 0.018, 0.007, BLACK, 0.003, [0.5, 0, 0]); k.ring('steel', ...o(0.005, 1.115, 0.627), 0.01, 0.0012, CHROME, [0.4, 0.5, 0]); pipe(k, 'fabric', [o(0.008, 1.106, 0.632), o(0.016, 1.078, 0.646), o(0.018, 1.05, 0.652)], 0.004, '#9b2f28', 6);
  // ---- cables: clutch, front brake, throttle, speedometer; turn lamps on short stalks
  for (const pts of [[[-0.15, 1.05, 0.62], [-0.115, 1.13, 0.47], [-0.06, 1.05, 0.4], [-0.045, 0.86, 0.5]], [[0.15, 1.05, 0.62], [0.12, 1.12, 0.46], [0.098, 0.98, 0.39], [0.1, 0.62, 0.4], [0.06, 0.36, 0.33]], [[0.16, 1.035, 0.65], [0.1, 1.08, 0.5], [0.05, 1.0, 0.44], [0.035, 0.85, 0.56]], [[-0.064, 1.06, 0.52], [-0.1, 0.98, 0.42], [-0.1, 0.62, 0.4], [-0.06, 0.34, 0.33]]]) pipe(k, 'rubber', pts.map((p) => o(...p)), 0.0042, '#0f1011', 7);
  for (const s of [-1, 1]) { pipe(k, 'rubber', [o(s * 0.09, 0.93, 0.52), o(s * 0.165, 0.93, 0.5)], 0.008, '#121314', 8); shell(k, 'plastic', 0.062, 0.05, 0.03, BLACK, o(s * 0.18, 0.93, 0.505), [0, 0, 0], 2.6); k.add('petal', new THREE.SphereGeometry(1, 14, 8).scale(0.029, 0.023, 0.014), AMBER, new THREE.Matrix4().makeTranslation(...o(s * 0.18, 0.93, 0.477))); }
  k.done(turn);
  // ---- on the frame: filler cap with its lock, seams and pads of tank and seat, gear and brake pedals, kick start, side stand
  c.cyl('chrome', 0, 0.981, 0.86, 0.037, 0.016, CHROME, [0, 0, 0], 0.034, 28); c.ring('rubber', 0, 0.973, 0.86, 0.042, 0.004, '#101113', [Math.PI / 2, 0, 0]); c.soft('steel', 0, 0.9905, 0.86, 0.026, 0.005, 0.014, '#6d7173', 0.002); c.soft('plastic', 0, 0.9935, 0.86, 0.004, 0.001, 0.009, '#0b0b0c', 0);
  const seatY = (z) => 0.822 + 0.02 * Math.min(1, Math.max(0, (z - 1.2) / 0.18)) + 0.053 * Math.min(1, Math.max(0, (z - 1.38) / 0.14)), across = (z, w) => [-1, -0.7, 0, 0.7, 1].map((u) => [u * w, seatY(z) + 0.002 - 0.028 * u ** 4, z]); for (const [z, w] of [[1.2, 0.105], [1.3, 0.118], [1.56, 0.1]]) pipe(c, 'vinyl', across(z, w), 0.0022, '#0c0c0d', 5);
  pipe(c, 'steel', [[-0.14, 0.36, 1.12], [-0.175, 0.34, 1.0], [-0.178, 0.345, 0.9]], 0.0075, STEEL, 8); c.cyl('rubber', -0.195, 0.352, 0.9, 0.0095, 0.045, BLACK, [0, 0, Math.PI / 2], 0.0095, 12); pipe(c, 'steel', [[0.16, 0.33, 1.13], [0.18, 0.31, 1.0], [0.19, 0.325, 0.93]], 0.0075, STEEL, 8); c.soft('rubber', 0.2, 0.335, 0.92, 0.045, 0.009, 0.04, BLACK, 0.003); pipe(c, 'steel', [[0.15, 0.42, 1.12], [0.19, 0.5, 1.16], [0.2, 0.62, 1.17]], 0.0085, STEEL, 8); c.cyl('rubber', 0.225, 0.625, 1.17, 0.0095, 0.05, BLACK, [0, 0, Math.PI / 2], 0.0095, 12); c.done(C);
  const stand = new THREE.Group(); { const q = cab(stand); pipe(q, 'steel', [[-0.08, 0.3, 1.1], [-0.2, 0.03, 1.02]], 0.0105, '#2a2c2f', 8); q.soft('steel', -0.206, 0.03, 1.02, 0.05, 0.007, 0.03, '#2a2c2f', 0.002, [0, 0, 0.13]); q.done(stand); } C.add(stand);
  const [whole, self] = rider(C, me(), { pose: 'ride', hip: [0, 0.915, 1.27], lean: 0.17, feet: [[-0.2, 0.39, 1.12], [0.2, 0.39, 1.12]] }, (a) => F.held(B, 0.062, a), 0.6, { feet: [[-0.3, 0.015, 1.1], [0.3, 0.015, 1.1]], knee: [0.45, 0.4, -1] });
  return live(F, { whole, self, levers: L, range: 0.6, sp, stand, eye: [0, 1.56, 1.13], pitch: -0.26, more: (n, w) => { fuel.set(0.66, n); tell(0, w < 0.4); tell(1, n > 0.4); } });
}

export function heroScooter() {
  const F = frame('scooter', '#5b6f86', [0, 1.0, 0.56], [0, 0.944, 0.332], 'scooter'), { C, turn, cab, o, G } = F, c = cab(C), k = cab(turn);
  for (const s of [-1, 1]) pipe(k, 'steel', [o(s * 0.19, 1.03, 0.598), o(s * 0.33, 1.026, 0.642)], 0.0112, '#3a3d40', 12); const B = { gx: 0.33, gy: 1.026, gz: 0.642, slope: [0.03, 0.31], mir: [0.33, 1.235, 0.53], tall: [0.128, 0.09] }, L = ends(F, k, B);
  // ---- one oval panel in the painted cowl: big speedometer, fuel gauge, lamps. The side of the cowl that faces the rider is black plastic
  { const g = new THREE.SphereGeometry(1, 40, 24), P0 = g.attributes.position; for (let i = 0; i < P0.count; i++) P0.setXYZ(i, ...[0.124, 0.071, 0.056].map((r, j) => r * Math.sign(P0.getComponent(i, j)) * Math.abs(P0.getComponent(i, j)) ** 0.68)); g.computeVertexNormals(); k.add('plastic', g, '#26282b', new THREE.Matrix4().makeRotationX(-0.25).setPosition(...o(0, 0.974, 0.609))); }
  const R = [-0.78, 0, 0], P = (x, y, z) => { const s = Math.sin(R[0]), q = Math.cos(R[0]); return o(x, 1.074 + y * q - z * s, 0.566 + y * s + z * q); };
  k.cyl('plastic', ...P(0, 0, -0.034), 0.05, 0.05, '#15161a', [Math.PI / 2 + R[0], 0, 0], 0.06, 32); shell(k, 'plastic', 0.228, 0.118, 0.045, '#17181b', P(0, 0, 0), R, 2.7); { const g = new THREE.TorusGeometry(1, 0.045, 8, 48); g.scale(0.113, 0.058, 0.06); k.add('chrome', g, CHROME, new THREE.Matrix4().makeRotationX(R[0]).setPosition(...P(0, 0, 0.001))); }
  const sp = dial(turn, 0.047, 100, 'km/h', ...P(-0.03, 0, 0.003), R), fuel = gauge(turn, 0.027, 'FUEL', ['E', 'F'], ...P(0.055, 0.006, 0.003), R), tell = tellTales(turn, ['#e08a1a', '#2f7fd0'], ...P(0.055, -0.031, 0.003), R, 0.018, 0.0042); k.done(turn);
  // ---- behind the apron: key, hook with a cloth bag, two open pockets, ribbed mat on the floor
  c.cyl('chrome', 0.075, 0.862, 0.562, 0.0165, 0.018, CHROME, [Math.PI / 2 - 0.25, 0, 0], 0.0165, 18); c.cyl('plastic', 0.075, 0.862, 0.56, 0.024, 0.016, BLACK, [Math.PI / 2 - 0.25, 0, 0], 0.022, 20); c.soft('steel', 0.075, 0.866, 0.585, 0.003, 0.022, 0.03, '#b7babb', 0.001); c.soft('plastic', 0.075, 0.87, 0.604, 0.006, 0.026, 0.02, BLACK, 0.003); pipe(c, 'fabric', [[0.075, 0.862, 0.612], [0.077, 0.8, 0.61]], 0.004, '#2559a5', 6);
  for (const s of [-1, 1]) { c.soft('plastic', s * 0.092, 0.668, 0.588, 0.115, 0.11, 0.05, '#1c1d20', 0.016, [0.05, 0, 0]); c.soft('plastic', s * 0.092, 0.716, 0.59, 0.098, 0.02, 0.034, '#08090a', 0.004); } c.soft('fabric', -0.09, 0.735, 0.588, 0.06, 0.05, 0.012, '#c9b26a', 0.004, [0.1, 0, 0.12]);
  pipe(c, 'steel', [[0, 0.77, 0.565], [0, 0.77, 0.6], [0, 0.75, 0.618], [0, 0.735, 0.61], [0, 0.735, 0.598]], 0.0055, '#26282b', 8); for (const s of [-1, 1]) pipe(c, 'fabric', [[0, 0.748, 0.614], [s * 0.035, 0.68, 0.632], [s * 0.05, 0.6, 0.638]], 0.0045, '#a8552e', 6); c.soft('fabric', 0, 0.505, 0.642, 0.2, 0.2, 0.062, '#9c4f33', 0.012, [0.03, 0, 0.02]);
  c.soft('rubber', 0, 0.343, 0.775, 0.3, 0.008, 0.42, '#232427', 0.003); for (let i = 0; i < 15; i++) for (const s of [-1, 1]) c.soft('rubber', s * 0.075, 0.3485, 0.6 + i * 0.026, 0.12, 0.005, 0.009, '#17181a', 0.001); 
  for (const [z, w, y] of [[1.12, 0.14, 0.8215], [1.24, 0.15, 0.823], [1.46, 0.128, 0.863]]) pipe(c, 'vinyl', [-1, -0.7, 0, 0.7, 1].map((u) => [u * w, y - 0.026 * u ** 4, z]), 0.0022, '#0c0c0d', 5); c.done(C);
  const stand = new THREE.Group(); { const q = cab(stand); pipe(q, 'steel', [[-0.1, 0.28, 1.06], [-0.2, 0.03, 0.99]], 0.0105, '#2a2c2f', 8); q.done(stand); } C.add(stand);
  const [whole, self] = rider(C, me(), { pose: 'ride', hip: [0, 0.9, 1.2], lean: 0.03, feet: [[-0.1, 0.355, 0.79], [0.1, 0.355, 0.78]] }, (a) => F.held(B, 0.062, a), 0.6, { feet: [[-0.29, 0.015, 0.98], [0.29, 0.015, 0.98]], knee: [0.45, 0.4, -1] });
  return live(F, { whole, self, levers: L, range: 0.6, sp, stand, eye: [0, 1.56, 1.13], pitch: -0.26, more: (n) => { fuel.set(0.58, n); tell(1, n > 0.4); } });
}
