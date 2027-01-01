// The toy train of Kadri Park, running: it leaves the station by its timetable, goes once round the park, sounds its horn, rolls through the tunnel and comes back. One can get on while it stands, and ride.
// Real, from videos: the way round, the pace (2.5 m/s), the look, the lights in the tunnel. ESTIMATED: times (track.js), all sounds (nobody could listen to the videos), how it sways. The coaches are empty: who rides is not known.
// Lives in alive.js and like that is only there once somebody is near.
import * as THREE from 'three';
import { AIR, place } from '../../reveal.js';
import { groundHeight } from '../../terrain.js';
import { at, back } from './plan.js';
import { engine, coach, inside, WALLS, SEAT } from './engine.js';
import { on, near, middle, most, ROUND, RAIL, ENGINE, COACHES, TUNNEL, HORNS, HOURS, PACE, GO, BRAKE, STAND, TRAIN } from './track.js';
import { voice, once, heard, clatter, chug, clack, horn, squeal, hall } from './noise.js';

const mod = (s) => ((s % ROUND) + ROUND) % ROUND, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), BASE = 1.25 /* from the middle of a coach to its axles */, REACH = 2.6, CALM = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1, JOINT = 6 /* metres of one rail */;
const clockOf = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, oclock = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`;

/** o: { root, sound, camera, hour(), setHour(h), play(): the player while the city is walked or driven through, or null } */
export function train(o) {
  const { root, sound, camera } = o, E = engine(), C = coach(), lamp = { value: 0 }, where = { value: 0 }, tube = inside(lamp, where), M = new THREE.Matrix4(), X = new THREE.Matrix4(), q = {}, r = {}, col = new THREE.Color(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), quat = new THREE.Quaternion(), pos = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), eye = new THREE.Vector3(), aim = new THREE.Vector3();
  const flock = C.children.map((m) => { const i = place(new THREE.InstancedMesh(m.geometry, m.material, COACHES), 'always', { cast: m.castShadow, receive: m.receiveShadow }); i.frustumCulled = false; for (let k = 0; k < COACHES; k++) i.setColorAt(k, col.set('#ffffff')); root.add(i); return i; }); root.add(E, tube); E.matrixAutoUpdate = false; const own = E.children.map((m) => m.material.color.clone());
  let s = 0, v = 0, a = 0, stands = true, left = STAND, clack0 = 0, blew = -9, t = 0, seat = null, jolt = 0, late = 0, dark = 0;
  const day = () => new Date().getDay(), open = () => { const [x, y] = HOURS(day()), h = o.hour(); return h >= x && h < y; }, dim = (p) => { const z = mod(p); return z > TUNNEL.a - 2 && z < TUNNEL.b + 2 ? 1 - 0.86 * clamp(Math.min(z - TUNNEL.a + 2, TUNNEL.b + 2 - z) / 5, 0, 1) : 1; };
  /** Matrix of a vehicle whose middle is p metres along; k tells one from the other. */
  const pose = (p, k, out) => { on(p + BASE, q); on(p - BASE, r); const de = q.e - r.e, dn = q.n - r.n, h = Math.atan2(de, dn), sw = CALM * clamp(v / PACE, 0, 1); eul.set(Math.atan2(q.y - r.y, Math.hypot(de, dn)), -h, sw * (0.011 * Math.sin(t * 2.3 + k * 1.9) + 0.006 * Math.sin(t * 5.1 + k)) - 0.22 * v * (q.k + r.k) / 2, 'YXZ'); pos.set((q.e + r.e) / 2, (q.y + r.y) / 2 + sw * 0.004 * Math.sin(t * 7.3 + k * 2.7), -(q.n + r.n) / 2); quat.setFromEuler(eul); return out.compose(pos, quat, one); };

  // ---- the way it goes
  function run(dt) {
    if (stands) { v = 0; a = 0; if (!open()) { left = Math.max(left, seat ? 6 : 20); return; } if (seat && left > 12) left = 12; /* whoever sits does not wait long */ if ((left -= dt) <= 2.2 && left + dt > 2.2) blow(1); if (left <= 0) { stands = false; s = 0; } return; }
    const rest = ROUND - s; let top = Math.min(most(s), Math.sqrt(2 * BRAKE * Math.max(0, rest)) + 0.04); const p = o.play()?.me; if (p && !seat) { const [u, w] = back(p.e, p.n), g = near(u, w), ahead = mod(g.s - s); if (g.d < 1.15 && ahead < 11 && p.y !== undefined) { top = Math.min(top, Math.sqrt(2 * 0.7 * Math.max(0, ahead - 1.6))); if (t - blew > 4) blow(0.9); } }
    const was = v; v = Math.max(0, v + clamp(top - v, -(top < 0.4 && rest > 2 ? 1.2 : BRAKE * 1.3) * dt, GO * dt)); a += ((v - was) / Math.max(dt, 1e-3) - a) * Math.min(1, 4 * dt); const s0 = s; s += v * dt; for (const h of HORNS) if (s0 < h && s >= h) blow(1);
    if (s >= ROUND - 0.03 || (rest < 0.3 && v < 0.06)) { s = ROUND; stands = true; left = STAND; v = 0; }
  }

  // ---- sound. Everything of the train goes through one door, so that the tunnel can answer it
  let V = null; function ears() {
    if (!heard(sound)) return null; if (!V) { const c = sound.ctx, bus = { ctx: c, out: c.createGain(), prefs: sound.prefs, ready: true }, wet = c.createGain(), room = c.createConvolver(); room.buffer = hall(c); wet.gain.value = 0; bus.out.connect(sound.out); bus.out.connect(room).connect(wet).connect(sound.out); V = { bus, wet, roll: voice(bus, clatter()), chug: voice(bus, chug()), brake: voice(bus, squeal()), clack: [clack(1), clack(2)], horn: horn() }; } return V;
  }
  const hear = (p, size) => { on(p, q); const c = camera.position, m = camera.matrixWorld.elements, dx = q.e - c.x, dz = -q.n - c.z, d = Math.hypot(dx, dz, q.y + 1 - c.y); return [size / (size + d), d > 1 ? 0.8 * (dx * m[0] + dz * m[2]) / d : 0, d]; };
  function blow(k) { blew = t; const E = ears(); if (!E) return; const [w, pan, d] = hear(s - 1.5, 26); if (d < 420) once(E.bus, E.horn, 0.62 * w * k, pan, 15000 / (1 + d / 60)); }
  function noise(dt) {
    let best = [0, 0, 1e9]; for (let i = 0; i < COACHES; i += 2) { const h = hear(s - middle(i), 5); if (h[2] < best[2]) best = h; } const E = ears(); if (!E) return; const [w, pan, d] = best, f = clamp(v / PACE, 0, 1.2), far = 13000 / (1 + d / 22), [we, pe, de] = hear(s - 2, 6), mine = seat ? 1 : 0, cs = seat ? s - middle(seat.i) : s - TRAIN / 2, z = mod(cs), deep = clamp(Math.min(z - TUNNEL.a + 3, TUNNEL.b + 3 - z) / 5, 0, 1);
    late += (deep - late) * Math.min(1, 3 * dt); const out = d < 160 ? 1 : 0; E.wet.gain.setTargetAtTime(2.6 * late, sound.ctx.currentTime, 0.1); // in the tunnel every sound comes back from the walls, and the rolling grows
    E.roll.set(out * w * f ** 1.3 * (0.34 + 0.3 * late), pan, (mine ? 5200 : far) * (1 - 0.35 * late), 0.62 + 0.42 * f); E.chug.set(de < 160 ? we * (open() || !stands ? 0.2 + 0.2 * clamp(a / GO, 0, 1) + 0.05 * f : 0) * (1 + 0.6 * late) : 0, pe, 6000 / (1 + de / 25), 0.72 + 0.5 * f + 0.12 * clamp(a / GO, 0, 1)); E.brake.set(out * w * 0.09 * clamp((-a - 0.12) / 0.2, 0, 1) * clamp(v / 0.5, 0, 1) * clamp((1.7 - v) / 0.8, 0, 1), pan, far, 0.9 + 0.12 * v);
    for (const x of [BASE + 0.2, BASE - 0.2, 0.2 - BASE, -BASE - 0.2]) { const n = Math.floor((cs + x) / JOINT), o_ = Math.floor((cs + x - v * dt) / JOINT); if (n !== o_ && v > 0.2) { if (d < 45) once(E.bus, E.clack[x > 0 ? 0 : 1], w * (0.16 + 0.2 * f) * (1 + 0.5 * late), pan, far); if (seat) jolt = Math.min(1, jolt + 0.5); } }
  }

  // ---- getting on, sitting, getting off
  const box = document.createElement('div'), shade = document.createElement('div'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Toy train'); box.id = 'toy-train'; box.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);display:none;gap:22px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:92vw;z-index:5;font:500 17px Poppins,sans-serif;color:hsla(40,30%,97%,1);text-shadow:0 1px 4px hsla(0,0%,0%,.9)'; shade.setAttribute('aria-hidden', 'true'); shade.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:#000'; document.body.append(shade, box); let shown = '';
  const free = () => { const p = o.play(); return p && p.kind === 'walk' ? p : null; };
  /** The seat nearest to somebody on foot: coach, bay, side. */
  const seatNear = (p) => { let b = null, d = REACH; for (let i = 0; i < COACHES; i++) { pose(s - middle(i), i, M); for (let w = 1; w < 4; w++) for (const x of [-1, 1]) { pos.set(x * 0.66, 0, WALLS[w] - 0.5).applyMatrix4(M); const l = Math.hypot(pos.x - p.me.e, pos.z + p.me.n); if (l < d) { d = l; b = { i, w, x }; } } } return b; };
  const look = () => { eul.setFromQuaternion(camera.quaternion, 'YXZ'); return [-eul.y, eul.x]; };
  function sit(b) { const p = free(); if (!p) return; seat = { ...b, h: null }; on(s - middle(b.i), q); p.turn(q.h, -0.04); p.zoomTo(0); shown = ''; }
  function rise() { const p = o.play(); if (!seat) return; seat = null; shade.style.opacity = 0; shown = ''; if (!p?.me) return; if (stands) { on(s - 12, q); } else on(-3, q); // away from the station: back to its platform
    const c = Math.cos(q.h), w = Math.sin(q.h); p.me.e = q.e + c * 2.1; p.me.n = q.n - w * 2.1; p.me.y = groundHeight(p.me.e, p.me.n); p.me.v = 0; p.me.air = p.me.high = false; p.zoomTo(0); p.turn(q.h + 0.6, 0); }
  function ask() {
    const p = free(), L = []; let key = ''; if (seat && !p) { seat = null; shade.style.opacity = 0; }
    if (seat) { L.push(['Horn (H)', () => blow(1)], [stands ? 'Get off (E)' : 'Leave the ride (E)', rise]); key = 'in' + stands + (stands ? (open() ? Math.ceil(left) : 'shut') : ''); if (stands) L.unshift([open() ? `Leaves in ${clockOf(Math.ceil(left))}` : 'It is not running now', null]); }
    else if (p) { const [x, y] = HOURS(day()), b = stands && seatNear(p); if (b) { if (open()) { key = 'on' + Math.ceil(left); L.push(['Ride the toy train (E)', () => { const n = free() && seatNear(free()); if (n) sit(n); }], [`Leaves in ${clockOf(Math.ceil(left))}`, null]); } else { key = 'shut'; L.push([`The toy train runs from ${oclock(x)} to ${oclock(y)}`, null], [`Make it ${oclock(x)} (E)`, () => { o.setHour(x + 0.02); left = 25; }]); } } else if (!stands) { const [u, w] = back(p.me.e, p.me.n); if (u > -14 && u < 42 && w > 5 && w < 18) { const sec = Math.round((ROUND - s) / 2.3 / 5) * 5; key = 'wait' + sec; L.push([`The toy train is back in about ${clockOf(sec)}`, null]); } } }
    if (key === shown) return; shown = key; const had = box.contains(document.activeElement) && document.activeElement.dataset.n; box.style.display = key ? 'flex' : 'none'; box.replaceChildren(...L.map(([w, f], n) => { const e = document.createElement(f ? 'button' : 'span'); e.textContent = w; if (f) { e.type = 'button'; e.dataset.n = w; e.onclick = () => { e.blur(); f(); }; } e.style.cssText = `border:0;background:none;padding:10px 8px;min-height:44px;box-sizing:border-box;font:inherit;text-shadow:inherit;color:${f ? 'hsla(38,92%,66%,1)' : 'inherit'};${f ? 'cursor:pointer' : ''}`; return e; })); if (had) [...box.children].find((e) => e.dataset.n === had)?.focus(); box.act = L.find(([w]) => / \(E\)$/.test(w))?.[1];
  }
  addEventListener('keydown', (ev) => { if (ev.metaKey || ev.ctrlKey || ev.repeat || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName) || !free()) return; if (ev.code === 'KeyE' && shown && box.act) box.act(); else if (ev.code === 'KeyH' && seat) blow(1); else return; ev.stopImmediatePropagation(); ev.preventDefault(); }, true);
  /** The camera of whoever rides. Closest: on the bench. One step out: in the cab, looking along the boiler. Two steps out: beside the train. The head turns as on foot; the train turns it along. */
  function carry(dt) {
    const p = free(); if (!p) return; const m = p.me, [yaw, pitch] = look(), kind = p.look === 'in' ? 0 : p.look === 'back' ? 1 : 2, k = kind === 1 ? -1 : seat.i, mid = k < 0 ? s - ENGINE / 2 : s - middle(k); pose(mid, k < 0 ? 9 : k, X); on(mid, q); const h = q.h, by = seat.h === null ? 0 : turn(h - seat.h); seat.h = h; jolt *= Math.exp(-9 * dt);
    m.e = q.e; m.n = q.n; m.v = 0; m.air = false; m.y = groundHeight(q.e, q.n) - 6; /* the walker's own body stays out of the picture */ p.turn(yaw + by, pitch);
    const sw = CALM * clamp(v / PACE, 0, 1), hum = sw * 0.0025 * Math.sin(t * 41); let fov;
    if (kind === 0) { eye.set(seat.x * SEAT.x, SEAT.y + 0.7 + hum - 0.012 * jolt * CALM, WALLS[seat.w] - SEAT.back + clamp(a, -0.5, 0.5) * 0.12 * CALM); fov = 70 + 3 * sw; } else if (kind === 1) { eye.set(0.34, 1.86 + hum - 0.008 * jolt * CALM, 0.76); fov = 66 + 7 * sw; } else fov = 58;
    if (kind < 2) { camera.position.copy(eye.applyMatrix4(X)); eul.setFromRotationMatrix(X, 'YXZ'); quat.setFromEuler(eul.set(0, 0, 0)); const lean = Math.asin(clamp(X.elements[1], -1, 1)), cy = Math.cos(yaw + by - h); eul.set(pitch + clamp(-a, -0.5, 0.5) * 0.05 * CALM + sw * 0.0016 * Math.sin(t * 9.1) - 0.006 * jolt * CALM, -(yaw + by), lean * 1.4 * cy * CALM); camera.quaternion.setFromEuler(eul); }
    else { aim.set(q.e, q.y + 1.5, -q.n); const up = clamp(-pitch + 0.22, 0.05, 1.2), D = 9, w = yaw + by; eye.set(aim.x - Math.sin(w) * Math.cos(up) * D, aim.y + Math.sin(up) * D, aim.z + Math.cos(w) * Math.cos(up) * D); eye.y = Math.max(eye.y, groundHeight(eye.x, -eye.z) + 0.5); camera.position.copy(eye); camera.lookAt(aim); }
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
    // eyes get used to the dark, and are dazzled for a moment on the way out
    const z = mod(s - (kind === 1 ? 2.8 : middle(seat.i))), deep = z > TUNNEL.a && z < TUNNEL.b && kind < 2 ? 1 : 0; dark += (deep - dark) * Math.min(1, dt * (deep ? 1.1 : 1.6)); const dazzle = !deep && dark > 0.02 ? dark * 0.42 * AIR.day.value : 0, gloom = deep ? 0.4 * (1 - dark) : 0; shade.style.background = dazzle > gloom ? '#fffaf0' : '#000'; shade.style.opacity = Math.max(dazzle, gloom).toFixed(3);
  }
  const wait = { v: 0 };
  return { get s() { return s; }, get v() { return v; }, get stands() { return stands; }, get left() { return left; }, get seat() { return seat; }, get heading() { return on(s, q).h; }, sit, rise, blow, /** For trials: put it somewhere on its way. */ put(x, w = PACE) { s = x; v = w; stands = false; }, update(dt) {
    dt = Math.min(dt, 0.1); t += dt; run(dt); on(s, q); const d = Math.hypot(q.e - camera.position.x, q.n + camera.position.z), seen = d < 420; E.visible = seen; for (const f of flock) f.visible = seen; tube.visible = Math.hypot(tubeAt[0] - camera.position.x, tubeAt[1] + camera.position.z) < 260;
    if (seen) { pose(s - ENGINE / 2, 9, E.matrix); E.updateMatrixWorld(true); const e = dim(s - ENGINE / 2); E.children.forEach((m, i) => { if (m.userData.mat !== 'glow') m.material.color.copy(own[i]).multiplyScalar(e); }); for (let i = 0; i < COACHES; i++) { pose(s - middle(i), i, M); const g = dim(s - middle(i)); for (const f of flock) { f.setMatrixAt(i, M); if (f.material.type !== 'MeshBasicMaterial') f.setColorAt(i, col.setRGB(g, g, g)); } } for (const f of flock) { f.instanceMatrix.needsUpdate = true; if (f.instanceColor) f.instanceColor.needsUpdate = true; } where.value = mod(s); lamp.value = 1; }
    if ((wait.v -= dt) < 0) { wait.v = 0.12; ask(); } if (seat) carry(dt); noise(dt);
  } };
}
const tubeAt = (() => { const q = on((TUNNEL.a + TUNNEL.b) / 2); return [q.e, q.n]; })();
