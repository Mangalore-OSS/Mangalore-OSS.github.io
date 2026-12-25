// People crossing the roads against the real traffic, without drawing: nobody is run over, and the traffic keeps moving.
// node scripts/check-people.mjs          light, normal and heavy side by side, 6 minutes each
// node scripts/check-people.mjs 8 jam    one run: minutes, level
import { spawn } from 'node:child_process';
import { plan } from '../src/people/join.js';
import { SHELTER } from '../src/people/cross.js';
import { Obstacles } from '../src/game/play.js';
import { Traffic, FLEET, crowdFleet, busy, parking, boxOf, overlap } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL } from '../src/places/index.js';
import { groundHeight } from '../src/terrain.js';
if (process.argv.length < 3) { const codes = await Promise.all(['light', 'normal', 'heavy'].map((l) => new Promise((ok) => spawn(process.execPath, [process.argv[1], '6', l], { stdio: 'inherit' }).on('exit', ok)))); process.exit(codes.some(Boolean) ? 1 : 0); }
const minutes = +process.argv[2], level = process.argv[3] || 'normal', { k, jam } = busy(level), still = [...parking(EDGE, LAMPS_ALL).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), SHELTER], T = new Traffic(crowdFleet(Math.round(FLEET.length * k)), still, { jam }); T.eye = { get e() { return NaN; }, n: 0 }; // wedged vehicles are not rescued here
const G = plan({ updateMatrixWorld() {}, traverse() {} }, { height: groundHeight, fleet: { T }, grid: new Obstacles(groundHeight) }); let bad = 0; // the drawn walls are not known here, only buildings, lanes and parked vehicles
for (const s of G.spots) if (!s.shelter && still.some((b) => overlap(boxOf(s.e, s.n, 0, 0.3, 0.3), b))) { bad++; console.log('STANDS IN A PARKED VEHICLE', s.e.toFixed(1), s.n.toFixed(1)); }
const W = []; for (const c of G.over) { if (!c.X) { console.log('no free line across:', c.name); continue; } let L = 0; for (let j = 1; j < c.pts.length; j++) L += Math.hypot(c.pts[j][0] - c.pts[j - 1][0], c.pts[j][1] - c.pts[j - 1][1]); for (let i = 0; i < c.count; i++) W.push({ c, X: c.X, L, s: (i + 0.3) / c.count * L * 0.3, dir: 1, w: {}, v: 0, wait: 0, trips: 0, held: 0, worst: 0 }); }
/** Where people stand and wait for a gap: before the first lane and between two of them, from both sides. No vehicle knows of them there, so none may ever come by that close. A scooter once ran into people who waited inside its lane, at the Jail Road gap. */
const waits = [...new Map(G.over.filter((c) => c.X).map((c) => [c.X, c])).values()].flatMap(({ X, name }) => [1, -1].flatMap((dir) => { const L = dir > 0 ? X.strips : [...X.strips].reverse(); return L.map((z, i) => { const m = dir > 0 ? z.a - (i ? 0.12 : 0.35) : z.b + (i ? 0.12 : 0.35), p = X.at(m); return { name, m, dir, i, body: { e: p.e, n: p.n, c: p.de, s: p.dn, l: 0.22, w: 0.25 }, by: null }; }); })), brushed = [];
const dt = 1 / 30; let hits = 0, longest = 0, who = '', vs = 0, vn = 0;
for (let i = 0; i < minutes * 60 / dt; i++) {
  for (const q of W) {
    q.wait -= dt; let want = q.X.step(q.w, q.s, q.dir, q.wait > 0 ? 0 : 1.3, dt); if (want > 0.05 && q.X.body(q.s, q.dir, q.w)) want = 0; q.v += Math.max(-2.6 * dt, Math.min(1.3 * dt, want - q.v)); q.s += q.v * dt * q.dir;
    if (q.w.held && q.v < 0.1) q.worst = Math.max(q.worst, (q.held += dt)); else if (q.v > 0.5) q.held = 0; if (q.s <= 0 || q.s >= q.L) { q.s = Math.max(0, Math.min(q.L, q.s)); q.dir = q.s <= 0 ? 1 : -1; q.wait = 3; q.trips++; }
    const p = q.X.at(q.s), body = { e: p.e, n: p.n, c: p.de, s: p.dn, l: 0.22, w: 0.25 }; for (const c of T.cars) if (!c.out && c.v > 0.3 && overlap(body, c.box)) { if (!hits++) console.log('RUN OVER', q.c.name, 'by', c.kind, 'on', c.path, 'at', (i * dt).toFixed(1), 's'); }
  }
  for (const w of waits) if (!w.by) for (const c of T.cars) if (!c.out && c.v > 0.3 && Math.abs(c.e - w.body.e) < 8 && Math.abs(c.n - w.body.n) < 8 && overlap(w.body, c.box)) { w.by = c; brushed.push(w); console.log(`WAITS IN THE WAY ${w.name}, ${w.m.toFixed(1)} m along the line at ${w.body.e.toFixed(1)}, ${w.body.n.toFixed(1)}${w.i ? ', half way over' : ''}: ${c.kind} on ${c.path}, ${c.off.toFixed(2)} m beside its line, at ${(i * dt).toFixed(1)} s`); break; }
  T.step(dt); for (const c of T.cars) if (!c.out) { vs += c.v; vn++; if (c.held > longest) { longest = c.held; who = `${c.kind} on ${c.path} at ${c.e.toFixed(0)},${c.n.toFixed(0)}`; } }
}
console.log(`${level}, ${minutes} min, ${T.cars.length} vehicles, ${W.length} people going over and back: ${hits} moments under a vehicle, ${bad} standing badly, ${brushed.length} of ${waits.length} waiting places in the way of a vehicle, traffic ${(vs / vn * 3.6).toFixed(1)} km/h, longest stop of a vehicle ${longest.toFixed(0)} s (${who})`);
for (const c of [...new Set(G.over.map((o) => o.name))]) { const q = W.filter((x) => x.c.name === c); if (q.length) console.log(`  ${c}: ${q.reduce((s, x) => s + x.trips, 0)} times over, longest wait ${Math.max(...q.map((x) => x.worst)).toFixed(0)} s`); }
process.exit(hits || bad || brushed.length ? 1 : 0);
