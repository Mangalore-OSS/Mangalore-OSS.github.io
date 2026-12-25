// Only the vehicles near the viewer really drive. Does the street still look the same from where the viewer is? Runs the traffic twice, everybody driving and only those near, with the
// same viewer riding along the streets and jumping between places, and compares: vehicles within 200 m, their speed, overlaps, anyone appearing in plain sight, and the time it takes.
// node scripts/check-near.mjs            three side by side
import { spawn } from 'node:child_process';
import { Traffic, AROUND, MOST, WEST_SIDE, crowdFleet, busy, FLEET, parking, boxOf } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
if (process.argv.length < 3) { const codes = await Promise.all([['normal', 300], ['jam', 300], ['normal', 240]].map((a) => new Promise((ok) => spawn(process.execPath, [process.argv[1], ...a], { stdio: 'inherit' }).on('exit', ok)))); process.exit(codes.some(Boolean) ? 1 : 0); }
const [, , level, metres] = process.argv, reach = +metres, { k, jam } = busy(level), parked = parking(EDGE, LAMPS).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), dt = 1 / 60;
const corners = (b) => { const o = []; for (const x of [-1, 1]) for (const y of [-1, 1]) o.push([b.e + b.c * b.l * x + b.s * b.w * y, b.n + b.s * b.l * x - b.c * b.w * y]); return o; };
const apart = (a, b, x, y) => { const s = (B) => { const q = corners(B).map(([e, n]) => e * x + n * y); return [Math.min(...q), Math.max(...q)]; }, [p, q] = s(a), [r, t] = s(b); return q <= r + 0.02 || t <= p + 0.02; }, hit = (a, b) => ![[a.c, a.s], [a.s, -a.c], [b.c, b.s], [b.s, -b.c]].some(([x, y]) => apart(a, b, x, y));
/** The viewer: rides along Court Road and the way round by PVS Circle at 15 m/s, standing still for a while in between, then jumps from place to place. */
function run(near) {
  const T = new Traffic(crowdFleet(Math.min(near ? MOST : WEST_SIDE ? 900 : 350 /* all of them: the fairer comparison is the whole city full, since every street that opens spreads a fixed number thinner (450 gave 27 against 45 nearby in a jam, all of them give 43) */, Math.round(FLEET.length * k * (near ? AROUND : 1)))), parked, { jam }), ways = [T.paths.climb, T.paths.thru]; for (let i = 0; i < 240; i++) T.step(1 / 30); T.eye = { e: 0, n: 0 }; if (near) T.reach = reach;
  const legs = [[ways[0], 0, 1500, 15], [ways[0], 900, 900, 40], [ways[1], 100, 1000, 15], ...[0, 700, 1500].map((s) => [ways[1], s, s, 15])], got = []; let ms = 0, steps = 0, over = 0, popped = 0, held = 0; const was = new Map();
  for (const [P, a, b, v] of legs) { const sec = a === b ? v : (b - a) / v; let jump = true, sum = 0, speed = 0, n = 0, m = 0;
    for (let t = 0; t < sec; t += dt) { [T.eye.e, T.eye.n] = P.at(a + (b > a ? v * t : 0)); const q = performance.now(); T.step(dt); ms += performance.now() - q; steps++;
      for (const c of T.cars) { const d = Math.hypot(c.e - T.eye.e, c.n - T.eye.n); if (!jump && was.get(c) && !c.out && d < 125 && Math.min(c.s, c.P.L - c.s) > 12) popped++; was.set(c, c.out); if (c.out || d > 200) continue; sum++; speed += c.v; m++; } n++; jump = false;
      if (steps % 20 === 0) { const L = T.cars.filter((c) => !c.out && Math.hypot(c.e - T.eye.e, c.n - T.eye.n) < 200); for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(L[i].e - L[j].e, L[i].n - L[j].n) < 9 && hit(L[i].box, L[j].box)) over++; held += L.length; } }
    got.push([sum / n, m ? speed / m : 0]); }
  return { got, ms: ms / steps, over: over / held * 100, popped, real: T.cars.filter((c) => !c.out).length, all: T.cars.length };
}
const A = run(false), B = run(true), mean = (R, i) => R.got.reduce((a, g) => a + g[i], 0) / R.got.length, share = mean(B, 0) / mean(A, 0), bad = share < 0.8 || share > (jam ? 1.5 : 1.3) /* in a jam chance alone moves this between 1.18 and 1.43: tried with six placements, 24 December 2026 */ || B.over > A.over + 0.1 || B.popped > A.popped;
console.log(`${level}, ${reach} m: ${B.all} vehicles, ${A.real} drove before and ${B.real} now; within 200 m ${mean(A, 0).toFixed(0)} before and ${mean(B, 0).toFixed(0)} now, at ${(mean(A, 1) * 3.6).toFixed(0)} and ${(mean(B, 1) * 3.6).toFixed(0)} km/h; ${A.ms.toFixed(2)} ms a step before, ${B.ms.toFixed(2)} now; overlaps ${A.over.toFixed(2)} % and ${B.over.toFixed(2)} %; appeared in plain sight ${A.popped} and ${B.popped}${bad ? '  <-- wrong' : ''}`);
if (process.argv[4]) console.log(A.got.map((g, i) => `${g[0].toFixed(0)}/${B.got[i][0].toFixed(0)}`).join('  ')); process.exit(bad ? 1 : 0);
