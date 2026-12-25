// What moves on Market Road: two-wheelers, auto rickshaws and goods carriers riding slowly through the crowd, handcarts with somebody pushing them, porters with a sack on the back. Lanes, speeds and loads: RING, MOVERS and PORTERS in statebank.market.road.js.
// The city's own traffic (src/traffic.js) has no way through this road, so these keep to a ring of their own: up the road on the left, round at the end, back on the other side. They slow down behind each other, stop for whoever walks in front of them and give the player room.
//
//   const M = movers({ scene, height, traffic });   for (const _ of M.steps()) ...   M.spots -> for the crowd (statebank.market.stalls.js)   M.join(people)   M.update(dt, camera, on)   M.bodies() -> points walkers go round   M.over(e, n) -> true inside one of them
// For the player they are solid, and the city's traffic brakes for them: each has a box in traffic.still and in traffic.guests, moved along with it. No way of the city's traffic comes nearer than 100 m so far (24 December 2026); one laid through this road needs nothing more.
// In the turns at both ends nobody goes past another; whoever wants to go round somebody waits until nobody comes the other way.
import * as THREE from 'three';
import { lodVehicle, seat } from '../fleet.js';
import { boxOf } from '../traffic.js';
import { coarse } from '../lean.js';
import { LEVEL } from '../quality.js';
import { AIR } from '../reveal.js';
import { person } from '../people/record.js';
import { POSES, gait } from '../people/pose.js';
import { Lot, tone } from './market.lot.js';
import { Market } from './market.draw.js';
import { cart } from './market.things.js';
import { bag, crate } from './market.goods.js';
import { mr, RING, MOVERS, PORTERS } from './statebank.market.road.js';

const SIZE = { bike: [2.02, 0.74], scooter: [1.78, 0.74], auto: [2.66, 1.3], ape: [3.25, 1.34], ace: [3.8, 1.5], cart: [2.1, 1.1] }, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- postures for src/people: p.u = place in the stride, p.v = metres a second, p.load = 0..1 -------------------------------------------------------
/** Behind a handcart: leaning into it, both hands on the bar. */
POSES.push = (J, t, r, p = {}) => { const s = J.s, v = p.v || 0, o = v > 0.12 ? gait(J, p.u || 0, Math.max(0.5, v), r) : { ...POSES.stand(J, t, r, 0) }; o.lean = 0.2 + 0.06 * Math.min(1, v); o.hunch = 0.06; o.twist = 0; o.side = 0; o.hands = [[-0.24, 0.84, -0.42 * s], [0.24, 0.84, -0.42 * s]]; o.palm = [[0, -1, -0.15], [0, -1, -0.15]]; o.handDir = [[0, -0.15, -1], [0, -0.15, -1]]; o.elbow = [[-0.55, -0.7, 0.4], [0.55, -0.7, 0.4]]; o.curl = ['grip', 'grip']; o.head = { turn: 0.18 * Math.sin(t * 0.4 + r[2] * 6), pitch: 0.02 }; return o; };
/** A sack along the back: bent forward, both hands up at its upper corners. */
POSES.sack = (J, t, r, p = {}) => { const s = J.s, v = p.v || 0, o = v > 0.12 ? gait(J, p.u || 0, Math.max(0.5, v), r) : { ...POSES.stand(J, t, r, 0) }; if (!p.load) return o; o.lean = 0.5; o.pelvis = 0.3; o.hunch = 0.12; o.twist = 0; o.side = 0; o.hip = [o.hip[0], o.hip[1] - 0.03 * s, o.hip[2] + 0.1 * s]; o.hands = [[-0.23 * s, 1.5 * s, -0.4 * s], [0.23 * s, 1.5 * s, -0.4 * s]]; o.palm = [[0.3, 0.2, 1], [-0.3, 0.2, 1]]; o.handDir = [[0.15, 0.85, 0.5], [-0.15, 0.85, 0.5]]; o.elbow = [[-0.5, -0.6, -0.7], [0.5, -0.6, -0.7]]; o.curl = ['grip', 'grip']; o.head = { turn: 0.1 * Math.sin(t * 0.5 + r[2] * 6), pitch: -0.12 }; return o; };

// ---- things carried and pushed, made of the pieces of the market kit --------------------------------------------------------------------------------------
/** A few pieces of the kit as one thing that can be moved: its own small Market, asked for its near or far version by where the camera is seen from the thing. */
function* prop(seed, w, d, make) {
  const lot = new Lot(seed); make(lot); const M = new Market({ height: () => 0 }); M.set({ kind: 'moved', seed, w, d, list: lot.list, people: [], bulbs: [], roofed: false }, 0, -d / 2, 0); for (const _ of M.build()) yield null;
  const tick = M.root.children.find((m) => m.name === 'market tick'); if (tick) M.root.remove(tick); M.root.name = 'market carried'; const eye = new THREE.Vector3(); return { M, root: M.root, look(camera) { M.root.worldToLocal(camera.getWorldPosition(eye)); M.update(eye); } };
}
const LOADS = {
  crates(lot, y, z) { const r = lot.r; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let k = 0, h = r.int(2, 4); k < h; k++) crate(lot, (i - 1) * 0.58 + r.near(0, 0.012), y + k * 0.3, z + (j - 0.5) * 0.4 + r.near(0, 0.01), k === h - 1 ? '#d0641a' : r.pick(['#d0641a', '#1f2e26', '#2458a0']), { ry: r.near(0, 0.04) }); },
  sacks(lot, y, z) { const r = lot.r; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < (i ? 3 : 4); k++) bag(lot, (i - 0.5) * 0.84 + r.near(0, 0.02), y + k * 0.18, z + (j - 0.5) * 0.46 + r.near(0, 0.015), { ry: r.near(0, 0.08), plastic: j === 1, w: 0.8, h: 0.21, d: 0.45 }); },
};

// ---- the ring ------------------------------------------------------------------------------------------------------------------------------------------------
/** Points every half metre along the way up and back, both ends drawn wide enough for a rickshaw to turn. */
function ring() {
  const [a, b, up, down] = RING, m = (up + down) / 2, K = []; for (let s = a + 14; s <= b - 14; s += 6) K.push([s, up]); K.push([b - 8, up - 0.7], [b - 2.6, m - 2.9], [b + 2, m - 1.9], [b + 3.6, m], [b + 2, m + 1.9], [b - 2.6, m + 2.9], [b - 8, down + 0.7]); for (let s = b - 14; s >= a + 14; s -= 6) K.push([s, down]); K.push([a + 8, down + 0.7], [a + 2.6, m + 2.9], [a - 2, m + 1.9], [a - 3.6, m], [a - 2, m - 1.9], [a + 2.6, m - 2.9], [a + 8, up - 0.7]);
  const P = K.map(([s, x]) => mr(s, x)), n = P.length, fine = []; for (let i = 0; i < n; i++) { const [p, q, u, v] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]]; for (let k = 0; k < 12; k++) { const t = k / 12; fine.push([0, 1].map((j) => 0.5 * (2 * q[j] + (u[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * u[j] - v[j]) * t * t + (3 * q[j] - p[j] - 3 * u[j] + v[j]) * t ** 3))); } }
  const out = [fine[0]]; let acc = 0; for (let i = 1; i <= fine.length; i++) { const p = fine[i - 1], q = fine[i % fine.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let at = 0; while (acc + l - at >= 0.5) { at += 0.5 - acc; acc = 0; out.push([p[0] + (q[0] - p[0]) * at / l, p[1] + (q[1] - p[1]) * at / l]); } acc += l - at; }
  const N = out.length, L = N * 0.5, dir = (i) => { const p = out[(i + N) % N], q = out[(i + N + 1) % N]; return Math.atan2(q[0] - p[0], q[1] - p[1]); }, bend = out.map((_, i) => { const a = dir(i + 4) - dir(i - 4); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.3; }), narrow = bend.map((_, i) => { for (let k = -6; k <= 22; k++) if (bend[(i + k + N) % N]) return true; return false; });
  return { L, /** in the turn at either end, or up to 11 m before it: no room to go past each other */ tight: (d) => narrow[Math.floor(((d % L) + L) % L / 0.5) % N], at(d) { const f = ((d % L) + L) % L / 0.5, i = Math.floor(f) % N, t = f - Math.floor(f), p = out[i], q = out[(i + 1) % N]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } };
}
export const ringPoints = () => { const R = ring(); return Array.from({ length: Math.floor(R.L) }, (_, i) => R.at(i)); };

const ROUGH = new WeakMap(); // coarse copies, one for each shape
const man = (seed) => { const rec = person(seed, { sex: 'm', group: 'adult' }); rec.bag = rec.carry = null; return rec; };
export function movers({ scene, height, traffic = null }) {
  const R = ring(), root = new THREE.Group(), spots = []; root.name = 'market movers'; root.visible = false; let ready = false, frame = 0;
  const list = MOVERS.map(([kind, k, v0, o], i) => { const [L, W] = SIZE[kind], c = { i, kind, L: kind === 'cart' ? 3.9 : L, W, two: kind === 'bike' || kind === 'scooter', d: k * R.L, v0, v: 0, off: kind === 'cart' ? -0.75 : 0, home: kind === 'cart' ? -0.75 : 0, roll: 0, held: 0, steer: 0, lean: 0, o, e: 0, n: 0, h: 0 }; if (kind === 'cart') { c.spot = { e: 0, n: 0, h: 0, pose: 'push', rec: man(81000 + i * 7), shelter: true, u: 0, v: 0 }; spots.push(c.spot); } return c; });
  const porters = PORTERS.map(([a, b], i) => { const S = Math.hypot(b[0] - a[0], b[1] - a[1]), c = { a, b, S, t: (0.17 + i * 0.31) % 1 * S, dir: i % 2 ? -1 : 1, wait: 0, v: 0, W: 0.7, spot: { e: 0, n: 0, h: 0, pose: 'sack', rec: man(82000 + i * 11), shelter: true, u: 0, v: 0, load: i % 2 ? 0 : 1 } }; spots.push(c.spot); return c; });
  /** Rear and front axle on the line, as the traffic does it. off: metres to the right of the line. */
  const place = (c) => { const w = c.kind === 'cart' ? 0.7 : c.L * 0.32, f = R.at(c.d + w), b = R.at(c.d - w), h = Math.atan2(f[0] - b[0], f[1] - b[1]); c.h = h; c.e = (f[0] + b[0]) / 2 + Math.cos(h) * c.off; c.n = (f[1] + b[1]) / 2 - Math.sin(h) * c.off; }; list.forEach(place);
  const setPorter = (c) => { const q = c.t / c.S, s = c.a[0] + (c.b[0] - c.a[0]) * q, x = c.a[1] + (c.b[1] - c.a[1]) * q + (c.aside || 0), [e, n, deg] = mr(s, x), up = (c.b[0] > c.a[0]) === (c.dir > 0); c.e = e; c.n = n; const want = deg * Math.PI / 180 + (up ? 0 : Math.PI); c.h = c.h === undefined ? want : c.h + clamp(Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)), -0.09, 0.09); }; porters.forEach(setPorter);
  const settle = (c, e = c.e, n = c.n) => { Object.assign(c.spot, { e, n, h: c.h, v: c.v }); const x = c.who; if (x) { x.e = e; x.n = n; x.h = c.h; x.y = height(e, n); } }; for (const c of [...list, ...porters]) if (c.spot) settle(c);

  // ---- solid for the player (still) and seen by the city's traffic, which brakes for them (guests, with their speed v). A handcart's box holds whoever pushes it.
  const T = () => (typeof traffic === 'function' ? traffic() : traffic), boxes = list.map((c) => Object.assign(boxOf(1e6, 1e6, 0, c.L, c.W), { v: 0, who: c })); let known = null;
  const solid = (on) => {
    const t = T(); if (known && (known !== t || !on)) { known.still = known.still.filter((b) => !boxes.includes(b)); known.guests = known.guests.filter((b) => !boxes.includes(b)); known = null; } if (!t || !on) return;
    if (!known) t.still = t.still.concat(boxes); known = t; if (!t.guests.includes(boxes[0])) t.guests.push(...boxes); // others make that list anew now and then
  };
  const follow = (b) => { const c = b.who, back = c.kind === 'cart' ? 0.75 : 0; if (!c.g?.visible) { b.e = b.n = 1e6; return; } b.c = Math.sin(c.h); b.s = Math.cos(c.h); b.e = c.e - b.c * back; b.n = c.n - b.s * back; b.v = c.v; };
  const others = () => { const t = T(); return t ? [...t.guests.filter((g) => g.e !== undefined && !boxes.includes(g)), ...t.cars.filter((q) => !q.out).map((q) => q.box)] : []; };
  function* steps() {
    for (const c of list) {
      if (c.kind === 'cart') { c.prop = yield* prop(910 + c.i, 2.4, 1.2, (lot) => { const y = cart(lot, 0, -0.6, { w: 1.95, c: c.i % 2 ? '#7d4a32' : '#2f6fb0', band: '#5f3a2a' }); LOADS[c.o.load](lot, y + 0.005, -0.6); void tone; }); c.g = c.prop.root; } else { c.g = lodVehicle(c.kind, c.o); c.lod = 1; }
      c.g.visible = false; root.add(c.g); yield null;
    }
    for (const [i, c] of porters.entries()) { c.prop = yield* prop(940 + i, 1.2, 0.6, (lot) => bag(lot, 0, 0, -0.3, { plastic: true, w: 1.16, h: 0.33, d: 0.5 })); const tilt = new THREE.Group(); tilt.rotation.set(0.96, Math.PI / 2, 0); tilt.position.set(0, 1.36, -0.02); tilt.add(c.prop.root); c.g = new THREE.Group(); c.g.add(tilt); root.add(c.g); yield null; }
    scene.add(root); ready = true;
  }
  /** Who is in front: people, others on the ring, the player on foot or in a vehicle. Whoever rides looks for a gap to pass through, nearest to the own line, rather on the left; where there is none, they stand and wait. Nobody is pushed aside. */
  const LEFT = -1.75, RIGHT = 0.75, AHEAD = [];
  function drive(c, dt, live, eye, near) {
    let want = c.v0; const tight = R.tight(c.d), x = Math.sin(c.h), y = Math.cos(c.h), nose = c.L / 2, tail = c.kind === 'cart' ? 2.7 : nose; AHEAD.length = 0; // [across, metres from the own line; half its width; ahead of the nose, 0 alongside; how much it counts]
    for (const q of list) { // coming towards me: the middle of the road belongs to whoever is there first
      if (q === c || Math.abs(q.e - c.e) > 18 || Math.abs(q.n - c.n) > 18 || Math.cos(q.h - c.h) > -0.6) continue; const f = (q.e - c.e) * x + (q.n - c.n) * y - (q.L + c.L) / 2, a = (q.e - c.e) * y - (q.n - c.n) * x, w = (q.W + c.W) / 2 + 0.12, tails = q.L + c.L + 0.75; if (f < -tails || f > 14 || Math.abs(a) > 4) continue;
      AHEAD.push([c.off + a, w, Math.max(0, f - 5), 3]); if (Math.abs(a) < w && f > -0.5 && f < 5) want = Math.min(want, Math.max(0, (f - 1) * 0.6));
    }
    for (const q of list) { if (q === c) continue; const gap = (((q.d - c.d) % R.L) + R.L) % R.L, back = R.L - gap; if (gap > 14 && back > 5) continue; const w = (q.W + c.W) / 2 + 0.14; if (gap > 14) { if (back < (q.L + c.L) / 2 + 0.3 && Math.abs(q.off - c.off) > w - 0.1) AHEAD.push([q.off, w, 9]); continue; } const free = gap - (q.L + c.L) / 2 - (q.kind === 'cart' ? 0.75 : 0); if (!tight && c.kind !== 'cart' && (q.kind === 'cart' || q.held > 5) && gap < 11) AHEAD.push([q.off, w, Math.max(0, free)]); if ((tight || R.tight(q.d) || Math.abs(q.off - c.off) < w) && free < 6) want = Math.min(want, Math.max(0, (q.kind === 'cart' || q.held < 5 ? q.v : 0) + (free - 1.1) * 0.8)); }
    const seen = (e, n, half, gap) => { const f = (e - c.e) * x + (n - c.n) * y - nose, r = (e - c.e) * y - (n - c.n) * x, side = c.W / 2 + half; if (f < -nose - tail - 0.3 || f > 2.4 + c.v * 1.6 || Math.abs(r) > 3) return; AHEAD.push([c.off + r, side + gap, Math.max(0, f)]); if (f > -0.4 && f < 1 + c.v * 1.5 && Math.abs(r) < side) want = Math.min(want, Math.max(0, (f - 0.45) * 1.1)); };
    if (near) { for (const p of live) if (p.out !== false && p !== c.who && Math.abs(p.e - c.e) < 7 && Math.abs(p.n - c.n) < 7) seen(p.e, p.n, 0.27, 0.12); if (Math.abs(eye.y - height(c.e, c.n)) < 3.5) seen(eye.x, -eye.z, 0.4, 0.15); for (const g of rest) if (Math.abs(g.e - c.e) < 9 && Math.abs(g.n - c.n) < 9) for (const f of [-0.8, 0, 0.8]) seen(g.e + g.c * g.l * f, g.n + g.s * g.l * f, Math.max(0.3, g.w), 0.15); }
    let to = c.home; if (AHEAD.length) { let best = 1e9; for (let o = LEFT; o <= RIGHT + 0.01; o += 0.1) { let k = Math.abs(o - c.home) * (o > c.home ? 1.3 : 1) + Math.abs(o - c.off) * 0.5; for (const [a, w, , much = 1] of AHEAD) { const lack = w - Math.abs(o - a); if (lack > 0) k += (3 + lack * 6) * much; if ((o - a) * (c.off - a) < 0 && AHEAD.some((q) => q[0] === a && q[2] < 0.6 && Math.abs(c.off - a) < w)) k += 1; } if (k < best) { best = k; to = o; } } }
    c.held = c.v < 0.15 ? c.held + dt : Math.max(0, c.held - dt * 2); c.v += clamp(want - c.v, -3.2 * dt, 0.9 * dt); if (c.v < 0) c.v = 0; const go = c.v * dt, h0 = c.h; let aside = clamp(to - c.off, -0.6 * dt, 0.6 * dt) * Math.max(Math.min(1, c.v * 1.6), c.held > 1.5 ? 0.5 : 0); /* held up: edge past */
    for (const q of list) { if (q === c || !aside) continue; const gap = (((q.d - c.d) % R.L) + R.L) % R.L, ahead = gap < R.L - gap, far = Math.min(gap, R.L - gap), r = q.off - c.off; if (far < (q.L + c.L) / 2 + 0.2 + ((ahead ? q : c).kind === 'cart' ? 0.75 : 0) && r * aside > 0 && Math.abs(r) - Math.abs(aside) < (q.W + c.W) / 2 + 0.1) aside = 0; } // never sideways into whoever is alongside
    for (const [a, w, f] of AHEAD) if (aside && f === 0 && (a - c.off) * aside > 0 && Math.abs(a - c.off) - Math.abs(aside) < w - 0.04) aside = 0; // nor into people, nor before whoever comes the other way
    c.off += aside; c.d = (c.d + go) % R.L; c.roll += go; place(c); if (go > 1e-4) { const turn = Math.atan2(Math.sin(c.h - h0), Math.cos(c.h - h0)); c.steer += (clamp(Math.atan(c.L * 0.64 * turn / go), -0.6, 0.6) - c.steer) * Math.min(1, dt * 6); }
  }
  /** 1 the full shape, 0 the light one, -1 corners 8 cm apart and no shadow, for those further off than 45 m. All of it further out at the level full (LEVEL.far). */
  const few = (g) => { let q = ROUGH.get(g); if (!q) ROUGH.set(g, (q = (g.index || g.attributes.position).count < 900 ? g : coarse(g, 0.08))); return q; };
  const lodOf = (c, near) => { if (c.lod === near) return; if (c.lod === -1 || near === -1) for (const m of c.g.userData.meshes) if (!m.material.transparent) m.castShadow = near !== -1; c.lod = near; for (const m of c.g.userData.meshes) m.geometry = near > 0 ? m.userData.near : near === 0 ? m.userData.far : few(m.userData.far); };
  const eye = new THREE.Vector3(); let glass = null, rest = [];
  return {
    spots, root, list, porters, steps, get ready() { return ready; },
    join(people) { for (const c of [...list, ...porters]) if (c.spot) c.who = people.find((x) => x.p === c.spot) || null; },
    /** Points along everything that rolls: walkers go round them. */
    bodies() { if (!ready || !root.visible) return []; const o = []; for (const c of list) for (const f of c.two ? [0.55, -0.55] : [1.2, 0, -1.2]) o.push({ e: c.e + Math.sin(c.h) * f, n: c.n + Math.cos(c.h) * f }); return o; },
    over(e, n) { if (!ready || !root.visible) return false; for (const c of list) { const x = e - c.e, y = n - c.n, f = x * Math.sin(c.h) + y * Math.cos(c.h), r = x * Math.cos(c.h) - y * Math.sin(c.h); if (Math.abs(f) < c.L / 2 + 0.1 && Math.abs(r) < c.W / 2 + 0.12) return true; } return false; },
    update(dt, camera, on, people) {
      if (!ready) return; root.visible = true; frame++; solid(true); rest = others(); camera.getWorldPosition(eye); const live = people || [], dim = AIR.night.value; if (!glass || frame % 240 === 0) { glass = null; scene.children.find((q) => q.name === 'traffic')?.traverse((m) => { glass ||= m.material?.envMap || null; }); /* the street in the paint, as on the city's own vehicles */ if (glass) for (const c of list) for (const m of c.g.userData.meshes || []) if (!m.material.envMap) { m.material.envMap = glass; m.material.needsUpdate = true; } }
      for (const c of list) {
        const D = Math.hypot(c.e - eye.x, c.n + eye.z), K = LEVEL.far, show = D < (K > 1 ? 330 : 170) && (on || !c.spot) && c.who?.out !== false; drive(c, dt, live, eye, show); c.g.visible = show; follow(boxes[c.i]);
        if (c.spot) { const back = 0.98 + 0.17 + 0.4, e = c.e - Math.sin(c.h) * back, n = c.n - Math.cos(c.h) * back; c.spot.u = (c.spot.u + c.v * dt / 1.1) % 1; settle(c, e, n); if (!show) continue; const a = Math.atan2(-Math.cos(c.h), -Math.sin(c.h)), X = Math.sin(c.h) * 0.7, Y = Math.cos(c.h) * 0.7; c.g.position.set(c.e, height(c.e, c.n) + 0.01, -c.n); c.g.rotation.set(0, a, Math.atan2(height(c.e - X, c.n - Y) - height(c.e + X, c.n + Y), 1.4), 'YXZ'); c.g.updateMatrixWorld(true); c.prop.look(camera); continue; }
        if (!show) continue; lodOf(c, D < (c.two ? 13 : 17) * K ? 1 : D < 45 * K ? 0 : -1); seat(c.g, c.e, c.n, c.h, height, c.two); if (c.two) { c.lean += (-Math.atan(c.v * c.v * Math.tan(c.steer) / (c.L * 0.64) / 9.8) - c.lean) * Math.min(1, dt * 5); c.g.rotation.z = c.lean + (c.v < 0.2 ? 0.03 : 0); } for (const w of c.g.userData.wheels) { w.spin.rotation.x = -c.roll / w.r; if (w.front) w.steer.rotation.y = -c.steer; }
        const l = c.g.userData.lit; if (l) { l.uHead.value = ss(0.04, 0.3, dim) * (0.45 + 0.55 * dim); l.uTail.value = dim * 0.75 + (c.v < 0.3 ? 0.6 : 0); l.uCab.value = Math.max(0, dim - 0.25) / 0.75; }
      }
      for (const c of porters) {
        const D = Math.hypot(c.e - eye.x, c.n + eye.z); let want = c.spot.load ? 0.95 : 1.15; if (c.wait > 0) { c.wait -= dt; want = 0; if (c.wait <= 0) { c.dir = -c.dir; c.spot.load = c.dir > 0 ? 1 : 0; } } else if (D < 90) { let push = 0; const x = Math.sin(c.h), y = Math.cos(c.h); const seen = (e, n, wide) => { const f = (e - c.e) * x + (n - c.n) * y, r = (e - c.e) * y - (n - c.n) * x; if (f < 0.05 || f > 1.7 || Math.abs(r) > wide) return; push += (r > 0 ? -1 : 1) * (wide - Math.abs(r)); if (Math.abs(r) < wide * 0.8) want = Math.min(want, Math.max(0.2, (f - 0.5) * 1.1)); }; for (const p of live) if (p !== c.who && p.out !== false && Math.abs(p.e - c.e) < 3 && Math.abs(p.n - c.n) < 3) seen(p.e, p.n, 0.75); for (const q of list) if (Math.abs(q.e - c.e) < 4 && Math.abs(q.n - c.n) < 4) seen(q.e, q.n, q.W / 2 + 0.5); seen(eye.x, -eye.z, 0.8); const up = (c.b[0] > c.a[0]) === (c.dir > 0) ? 1 : -1; c.aside = clamp((c.aside || 0) + clamp(push * up * 0.8 - (c.aside || 0), -0.5 * dt, 0.5 * dt), -0.7, 0.7); }
        c.v += clamp(want - c.v, -2 * dt, 1 * dt); c.t += c.v * dt * c.dir; if (c.wait <= 0 && (c.t >= c.S || c.t <= 0)) { c.t = clamp(c.t, 0, c.S); c.wait = 5 + 4 * ((c.S * 7.3) % 1); } setPorter(c); c.spot.u = (c.spot.u + c.v * dt / 1.2) % 1; settle(c); const s = (c.who?.J?.s || 1); c.g.visible = !!(on && c.spot.load && D < 120 * LEVEL.far && c.who && c.who.out !== false); if (!c.g.visible) continue; c.g.position.set(c.e, height(c.e, c.n) + 0.02 * Math.sin(c.spot.u * 12.57), -c.n); c.g.rotation.y = -c.h; c.g.scale.setScalar(s); c.g.updateMatrixWorld(true); c.prop.look(camera);
      }
    },
    dispose() { ready = false; solid(false); root.removeFromParent(); for (const c of [...list, ...porters]) c.prop?.M.dispose(); },
  };
}
