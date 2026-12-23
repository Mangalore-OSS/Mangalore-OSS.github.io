// Drives the auto and the car along the race with nothing but key presses, the way a person does, and reports what would feel wrong:
// too twitchy, stopping dead against a wall, not getting up Court Road, getting stuck. Also says how each one climbs.
// node scripts/check-handling.mjs
import { makePaths, boxOf } from '../src/traffic.js';
import { groundHeight as height } from '../src/terrain.js';
import { room } from '../src/route/fence.js';
import { course } from '../src/game/race/course.js';
import { drive, VEHICLES } from '../src/game/handling.js';
const C = course(makePaths()), P = C.P, dt = 1 / 60, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), bad = [], kmh = (v) => (v * 3.6).toFixed(0);
const world = (S, wall) => ({ height, box: (e, n, h) => boxOf(e, n, h, S.L, S.W), hit: (a, b) => wall ? wall(b) : false, steep: () => false, most: () => 1e9, guide: (e, n) => { const q = P.nearest(e, n); return q.d < 8 ? P.heading(q.s) : null; } });
const flat = { ...world(VEHICLES.auto), height: () => 0, guide: null };
for (const [k, name] of [['auto', 'auto'], ['car', 'car'], ['bus', 'bus'], ['car', 'car in the race'], ['bus', 'bus in the race']]) {
  const S = name === k ? VEHICLES[k] : VEHICLES[k].race, run = (slope, secs, v = 0, i = { x: 0, y: 1 }) => { const me = { e: 0, n: 0, h: 0, v, steer: 0 }, w = { ...flat, box: (e, n, h) => boxOf(e, n, h, S.L, S.W), height: (e, n) => n * slope }; let to30 = 0, shifts = 0, g = 0, side = 0; for (let t = 0; t < secs; t += dt) { drive(me, i, dt, S, w); if (!to30 && me.v > 8.33) to30 = t; if (me.gear !== g) { shifts++; g = me.gear; } side = Math.max(side, me.v * me.v * Math.tan(Math.abs(me.steer)) / S.wb); } return { me, to30, shifts, side }; };
  const f = run(0, 40), hill = run(0.11, 40), brake = run(0, 6, 10, { x: 0, y: -0, stop: true }), bend = run(0, 6, S.max * 0.8, { x: 1, y: 0.6 }), park = run(0.11, 5, 0, { x: 0, y: 0 });
  console.log(`${name}: 0 to 30 km/h in ${f.to30.toFixed(1)} s, flat ${kmh(f.me.v)} km/h; up 11 in 100: ${kmh(hill.me.v)} km/h in gear ${hill.me.gear + 1}, ${hill.shifts} gear changes; from 36 km/h stops in ${brake.me.n.toFixed(1)} m; hardest bend ${bend.side.toFixed(1)} m/s2`);
  if (bend.side > S.side * 1.06) bad.push(name + ' turns harder than it can'); if (park.me.v || Math.abs(park.me.n) > 0.01) bad.push(name + ' rolls away on the hill'); if (hill.me.v < 4) bad.push(name + ' does not get up the hill'); if (hill.shifts > 6) bad.push(name + ' hunts between gears'); if (k === 'auto' && hill.me.v > f.me.v * 0.7) bad.push('the auto does not notice the hill');
  // the whole race by keys: A or D fully down or not at all, decided every 0.12 s with a delay, as a hand does
  const s0 = C.start.s - 5, [e, n] = P.at(s0), me = { e, n, h: P.heading(s0), v: 0, steer: 0 }, w = world(S); let t = 0, keys = { x: 0, y: 1 }, next = null, far = 0, taps = 0, spin = 0, s = s0, slowest = 99, log = [];
  for (; t < 400 && s < C.finish.s; t += dt) { if (Math.round(t / dt) % 7 === 0) { if (next) { if (next.x && next.x !== keys.x) taps++; keys = next; } const q = P.nearest(me.e, me.n), at = Math.min(P.L - 1, q.s + 4 + me.v * 0.9), [te, tn] = P.at(at), d = wrap(Math.atan2(te - me.e, tn - me.n) - me.h), hs = [4, 10, 18, 26].map((x) => Math.abs(wrap(P.heading(Math.min(P.L - 1, q.s + x + 6)) - P.heading(Math.min(P.L - 1, q.s + x)))) / 6), safe = Math.sqrt((S.side * 0.75) / Math.max(0.004, ...hs)); next = { x: Math.abs(d) < 0.07 ? 0 : Math.sign(d), y: me.v > safe + 1 ? -0.8 : me.v > safe ? 0 : 1 }; s = q.s; far = Math.max(far, q.d); }
    const h0 = me.h; drive(me, keys, dt, S, w); spin = Math.max(spin, Math.abs(wrap(me.h - h0)) / dt); if (s > C.marks[1].s + 40 && s < C.marks[1].s + 200) slowest = Math.min(slowest, me.v); if (Math.floor(t / 10) > log.length - 1) log.push(kmh(me.v)); }
  console.log(`   race by keys: ${Math.floor(t / 60)}:${(t % 60).toFixed(1)}, at most ${far.toFixed(1)} m from the line, ${(taps / t * 60).toFixed(0)} steering taps a minute, slowest on the climb ${kmh(slowest)} km/h, turns at most ${(spin * 57.3).toFixed(0)} degrees a second; km/h every 10 s: ${log.join(' ')}`);
  if (s < C.finish.s) bad.push(name + ' does not finish'); if (far > (k === 'bus' ? 4 : 3.2)) bad.push(`${name} strays ${far.toFixed(1)} m`);
  // rubbing along a straight wall at 12 degrees must cost speed, not stop it
  for (const deg of [5, 12, 25]) { const m = { e: 0, n: 0, h: deg / 57.3, v: 7, steer: 0 }, at = 0.8 + Math.sin(deg / 57.3) * S.L / 2 + S.W / 2, W = { ...world(S, (b) => b.e + Math.abs(b.c * b.l) + Math.abs(b.s * b.w) > at), height: () => 0, guide: null }; let low = 99; for (let q = 0; q < 3; q += dt) { drive(m, { x: 0, y: 1 }, dt, S, W); low = Math.min(low, m.v); } console.log(`   into a wall at ${deg} degrees: slowest ${kmh(low)} km/h, after 3 s ${kmh(m.v)} km/h`); if (m.v < 2) bad.push(`${name} sticks to a wall at ${deg} degrees`); }
}
console.log(bad.length ? 'WRONG: ' + bad.join('; ') : 'handling ok'); process.exit(bad.length ? 1 : 0);
