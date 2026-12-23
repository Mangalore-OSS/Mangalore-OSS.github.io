// Does the cycle lane belong to cycles? Runs the traffic and the riders without drawing them, on every imagined street with cycle lanes.
// Wrong: a rider outside the lane where there is one, a rider touching a vehicle or another rider, a moving vehicle in the lane, or riders who mostly stand.
// node scripts/check-cycles.mjs            all streets side by side, about half a minute
// node scripts/check-cycles.mjs two 2      one street, minutes
import { spawn } from 'node:child_process';
import { Traffic, crowdFleet, busy, FLEET, parking, boxOf, overlap } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
import { layout } from '../src/improve/section.js';
import { layBands, layGates } from '../src/improve/lanes.js';
import { Trams } from '../src/improve/run.js';
import { Riders, ways } from '../src/improve/riders.js';
if (process.argv.length < 3) { const codes = await Promise.all(['none', 'one', 'two', 'reserved'].map((a) => new Promise((ok) => spawn(process.execPath, [process.argv[1], a], { stdio: 'inherit' }).on('exit', ok)))); process.exit(codes.some(Boolean) ? 1 : 0); }
const [, , tram, minutes = 2] = process.argv, plans = [layout({ tram, cycle: true, foot: true }, 'main'), layout({ tram: 'none', cycle: true, foot: true }, 'court')], { k, jam } = busy('normal'), parked = parking(EDGE, LAMPS), T = new Traffic(crowdFleet(Math.round(FLEET.length * k)), parked.map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), { jam });
T.eye = { get e() { return NaN; }, n: 0 }; for (const _ of layBands(T.paths, plans)); layGates(T.paths, plans[0]); for (const c of T.cars) if (!c.out && c.P.band?.[Math.round(c.s / 2)]) { c.off = T.aim(c, c.s); T.pose(c); if (T.blocked(c, c.box, 0.2, T.cars)) { c.out = true; c.wait = 2; } }
const R = tram === 'none' ? null : new Trams(tram, undefined, true), Q = new Riders({ cars: () => [...T.cars.filter((c) => !c.out).map((c) => c.box), ...(R ? R.boxes() : [])] }); Q.set(plans);
const dt = 1 / 30, N = minutes * 60 / dt, where = new Map(), t = { hit: 0, touch: 0, off: 0, inLane: 0, cars: 0, live: 0, stand: 0, sum: 0, out: 0 }, note = (w, b) => { t[w]++; const key = `${w} ${Math.round(b.e / 15) * 15},${Math.round(b.n / 15) * 15}`; where.set(key, (where.get(key) || 0) + 1); };
for (let i = 0; i < N; i++) {
  const L = plans[i < N * 0.7 ? 0 : 1].line, u = (i / N) / 0.7, x = i < N * 0.7 ? 120 + u * (L.L - 240) : 60 + (i / N - 0.7) / 0.3 * (L.L - 120), [e, n] = L.at(x); for (const c of T.cars) c.box.v = c.v; if (R) R.step(dt, [...T.cars.filter((c) => !c.out).map((c) => c.box), ...Q.boxes()]); T.guests = [...(R ? R.boxes() : []), ...Q.boxes()]; if (R) T.shut = R.shuts; T.step(dt); for (const c of T.cars) c.box.v = c.v; Q.step(dt, { e, n });
  if (i < 5 / dt || i % 5) continue; const on = Q.list.filter((r) => r.on), B = [...T.cars.filter((c) => !c.out).map((c) => c.box), ...(R ? R.boxes() : [])]; t.out = Math.max(t.out, on.length);
  for (const r of on) { t.live++; t.sum += r.v; if (r.v < 0.3) t.stand++; if (B.some((b) => overlap(r.box, b))) note('hit', r.box); for (const q of on) if (q.id > r.id && overlap(r.box, q.box)) note('touch', r.box); const P = plans[r.line], W = ways(P)[r.d], ix = Math.round(r.x); if (!W.open[ix]) { const o = P.line.road.near(r.box.e, r.box.n), g = o.r > 0 ? 1 : 0; if (o.d - 0.3 < P.at(o.s, g, 'buf') - 0.05 || o.d + 0.3 > P.at(o.s, g, 'cyc') + 0.05) note('off', r.box); } }
  if (i % 15 === 0) for (const c of T.cars) { if (c.out) continue; t.cars++; for (const P of plans) { const o = P.line.road.near(c.e, c.n), g = o.r > 0 ? 1 : 0; if (o.over > 0 || o.d > 9 || P.cycAt(o.s) === 'slow' || P.line.inJunction(o.s, g, 7) || Math.abs(Math.cos(c.h - P.line.at(o.s)[3])) < 0.92) continue; const a = P.at(o.s, g, 'buf'), b = P.at(o.s, g, 'cyc'); if (b - a > 1 && o.d + c.W / 2 > a + 0.1 && o.d - c.W / 2 < b) note('inLane', c.box); } }
}
const part = (a, b) => (100 * a / Math.max(1, b)).toFixed(2) + ' %', bad = []; if (t.hit / t.live > 0.004) bad.push('riders touch vehicles'); if (t.touch / t.live > 0.004) bad.push('riders touch each other'); if (t.off / t.live > 0.004) bad.push('riders outside the lane'); if (t.inLane / t.cars > 0.003) bad.push('vehicles in the lane'); if (t.stand / t.live > 0.25) bad.push('riders stand too much'); if (t.out < 8) bad.push('hardly anybody rides');
console.log(`trams ${tram}: up to ${t.out} riders, mean ${(t.sum / t.live * 3.6).toFixed(1)} km/h, standing ${part(t.stand, t.live)}, touching a vehicle ${part(t.hit, t.live)}, each other ${part(t.touch, t.live)}, outside the lane ${part(t.off, t.live)}; vehicles in the lane ${part(t.inLane, t.cars)}${bad.length ? '  WRONG: ' + bad.join(', ') + '\n   ' + [...where].sort((a, b) => b[1] - a[1]).slice(0, 7).map((q) => q.join(' x')).join('; ') : ''}`); process.exit(bad.length ? 1 : 0);
