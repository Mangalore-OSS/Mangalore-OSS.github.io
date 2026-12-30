// Runs the traffic for a long time without drawing it and looks for overlaps, stuck vehicles and bad parking.
// node scripts/check-traffic.mjs            all levels side by side
// node scripts/check-traffic.mjs 5 37 heavy one run: minutes, how the start is shifted, level (light, normal, heavy, jam)
import { spawn } from 'node:child_process';
import { Traffic, crowdFleet, busy, FLEET, parking, overlap, boxOf } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
if (process.argv.length < 3) { // three at a time: each takes some 300 MB, and six at once pushed the memory of a 16 GB computer onto its disk
  const jobs = [['jam', 141], ['heavy', 59], ['normal', 0], ['normal', 37], ['light', 0], ['light', 83]], codes = [], one = async () => { while (jobs.length) { const [k, o] = jobs.shift(); codes.push(await new Promise((ok) => spawn(process.execPath, [process.argv[1], '4', String(o), k], { stdio: 'inherit' }).on('exit', ok))); } };
  await Promise.all([one(), one(), one()]); process.exit(codes.some((c) => c !== 0) ? 1 : 0); }
const minutes = +process.argv[2], start = +process.argv[3] || 0, level = process.argv[4] || 'normal', { k, jam } = busy(level), P = parking(EDGE, LAMPS), still = P.map((p) => ({ ...boxOf(p.e, p.n, p.h, p.L, p.W), kind: p.kind })); let bad = 0;
if (!start) { for (let i = 0; i < still.length; i++) for (let j = 0; j < i; j++) if (overlap(still[i], still[j])) { bad++; console.log('PARKED OVERLAP', i, P[i].kind, j, P[j].kind, P[i].e.toFixed(1), P[i].n.toFixed(1)); }
  for (const l of LAMPS) still.forEach((b, i) => { if (overlap(b, boxOf(l.e, l.n, 0, 0.3, 0.3))) { bad++; console.log('PARKED ON LAMP', P[i].kind, l.e, l.n); } }); }
const T = new Traffic(crowdFleet(Math.round(FLEET.length * k)).map((f, i) => ({ ...f, s: f.s + start * (1 + (i % 3) * 0.4) })), still, { jam }); if (process.argv[5] !== 'free') T.eye = { get e() { return NaN; }, n: 0 }; // no rescuing of wedged vehicles while testing
let hits = 0, worst = 0, laps = 0, who = '', hold = 0, vs = 0, vn = 0, on = 0; const dt = 1 / 30, seen = new Set(), N = minutes * 60 / dt, t0 = performance.now(), stuck = new Map();
const near = (a, b) => (a.e - b.e) ** 2 + (a.n - b.n) ** 2 < 170;
/** Who stands in the squares of 14 m around: near() reaches 13.04 m, so nobody is missed. Lists keep the order of L. */
const C = 14, at = (e, n) => Math.floor(e / C) * 1e5 + Math.floor(n / C), squares = (L) => { const G = new Map(); L.forEach((o, i) => { if (o.out) return; const q = at(o.e, o.n), g = G.get(q); if (g) g.push(i); else G.set(q, [i]); }); return G; }, round = (G, o) => { const r = [], q = at(o.e, o.n); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) { const g = G.get(q + x * 1e5 + y); if (g) r.push(...g); } return r.sort((a, b) => a - b); }, STILL = squares(still);
for (let i = 0; i < N; i++) { const was = T.cars.map((c) => c.out); T.step(dt); on = 0; T.cars.forEach((c, q) => { if (c.out && !was[q]) laps++; if (!c.out) { on++; vs += c.v; vn++; if (c.held > worst) { worst = c.held; who = `${c.kind} on ${c.path} at ${c.e.toFixed(0)},${c.n.toFixed(0)}`; } if (c.held > 0) hold++; if (c.held > 60) stuck.set(c.id, `${c.kind}/${c.path}@${c.e.toFixed(0)},${c.n.toFixed(0)}`); } });
  if (i % 3) continue; const CARS = squares(T.cars); for (let a = 0; a < T.cars.length; a++) { const A = T.cars[a]; if (A.out) continue; for (const b of round(CARS, A)) { if (b >= a) break; const B = T.cars[b]; if (near(A, B) && overlap(A.box, B.box)) { hits++; const q = A.kind + A.id + '/' + B.kind + B.id; if (!seen.has(q)) { seen.add(q); if (seen.size < 6) console.log('OVERLAP', q, (i * dt).toFixed(1) + 's', A.e.toFixed(1), A.n.toFixed(1)); } } } for (const j of round(STILL, A)) { const s = still[j]; if (near(A, s) && overlap(A.box, s)) { hits++; const q = A.kind + A.id + '|' + s.kind; if (!seen.has(q)) { seen.add(q); if (seen.size < 6) console.log('HIT PARKED', q, A.path, A.e.toFixed(1), A.n.toFixed(1)); } } } } }
const most = level === 'jam' ? 200 : level === 'heavy' ? 150 : 90;
console.log(`${level} +${start}, ${minutes} min, ${T.cars.length} vehicles (${on} out): ${hits} overlaps, ${bad} parking faults, ${laps} trips, mean ${(vs / vn * 3.6).toFixed(1)} km/h, standing ${(hold / vn * 100).toFixed(0)}% of the time, longest stop ${worst.toFixed(0)} s (${who}), ${((performance.now() - t0) / N).toFixed(2)} ms a step${stuck.size ? ', over 60 s: ' + [...stuck.values()].slice(0, 6).join(' ') : ''}`);
process.exit(hits || bad || worst > most ? 1 : 0);
