// Is the finished route one unbroken open stretch, does it end at the barricades, and do these keep clear of traffic and parked vehicles?
import { room, barriers, CLOSED, OPEN, LIMITS, nearestStreet } from '../src/route/fence.js';
import { laneBack } from '../src/game/wayhome.js';
import { VEHICLES } from '../src/game/handling.js';
import { road } from '../src/route/roads.js';
import { makePaths, parking, boxOf, overlap } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
let bad = 0; const P = makePaths(), say = (t) => { bad++; console.log('FAULT', t); };
for (const name of globalThis.matchMedia ? ['climb', 'down'] : ['climb', 'down', 'thru', 'back']) { const L = P[name].p, I = L.map(([e, n]) => room(e, n)), a = I.findIndex((d) => d > 0), b = I.length - 1 - [...I].reverse().findIndex((d) => d > 0); let gaps = 0; for (let i = a; i <= b; i++) if (I[i] <= 0) gaps++; if (gaps) say(`${name}: ${gaps / 2} m closed in the middle`); console.log(`${name}: open for ${(b - a) / 2} m, from ${L[a].map(Math.round)} to ${L[b].map(Math.round)}`); }
const still = parking(EDGE, LAMPS).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), B = barriers(P); for (const c of CLOSED) { const q = B.filter((b) => b.road === c.R.id); console.log(`${c.R.id}: ${q.length} barricades`); if (!q.length) say('no barricade on ' + c.R.id); }
for (const b of B) { const x = boxOf(b.e, b.n, b.yaw, 0.6, b.w); if (still.some((s) => overlap(x, s))) say(`barricade in a parked vehicle at ${b.e.toFixed(1)}, ${b.n.toFixed(1)}`); if (LAMPS.some((l) => overlap(x, boxOf(l.e, l.n, 0, 0.3, 0.3)))) say(`barricade in a lamp at ${b.e.toFixed(1)}, ${b.n.toFixed(1)}`); }
for (const c of CLOSED) { const p = c.R.at(Math.max(0, Math.min(c.R.length, c.s + c.out * 6))); if (room(p[0], p[1], true, false) > 0) say('open beyond the barricade on ' + c.R.id); }
// ---- the limits of each way of going, and the way back from every edge. They follow the list of open streets, so a street that is opened later is tried here too.
{ const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), tally = {};
  for (const how of Object.keys(VEHICLES)) if (!LIMITS[how]) { say(`${how} has no limits of its own`); LIMITS[how] = LIMITS.car; } for (const how of Object.keys(LIMITS)) if (how !== 'walk' && !VEHICLES[how]) say(`limits for ${how}, which nobody can drive`);
  // two-wheelers and the goods auto may go wherever the auto goes, the lorry wherever the bus goes: tried on every open street and way, a step apart
  { const pts = OPEN.flatMap((o) => { const r = road(o.id), L = []; for (let s = 0; s < r.length; s += 9) for (const x of [-9, -3, 3, 9]) L.push(r.at(s, x)); return L; }); for (const [a, b, far] of [['bike', 'auto', 0.01], ['scooter', 'auto', 0.01], ['ape', 'auto', 0.01], ['ace', 'car', 0.01], ['truck', 'bus', 2.1]]) { const d = Math.max(...pts.map((p) => Math.abs(room(p[0], p[1], a) - room(p[0], p[1], b)))); if (d > far) say(`the limits of ${a} and ${b} differ by ${d.toFixed(1)} m`); } }
  for (const [how, S] of Object.entries(VEHICLES)) if (LIMITS[how].short < S.L / 2) say(`${how}: its nose goes ${(S.L / 2 - LIMITS[how].short).toFixed(1)} m through the barricades`);
  for (const o of OPEN) for (const [s, out, shut] of [[o.from ?? 0, -1, o.shut?.includes('from')], [o.to ?? road(o.id).length, 1, o.shut?.includes('to')]]) { if (shut) continue; const r = road(o.id), p = r.at(Math.max(0, Math.min(r.length, s))), h = p[3] + (out > 0 ? 0 : Math.PI); if (room(p[0] + Math.sin(h) * 16, p[1] + Math.cos(h) * 16, 'car') < 0 && !OPEN.some((q) => q.id !== o.id && road(q.id).near(p[0], p[1]).d < 9)) say(`${o.id} ends at ${p.slice(0, 2).map(Math.round)} without barricades and without a street that goes on`); }
  for (const c of CLOSED) { const end = c.R.at(Math.max(0, Math.min(c.R.length, c.s + c.out * 3))), into = c.R.at(c.s)[3] + (c.out > 0 ? 0 : Math.PI);
    for (const how of Object.keys(LIMITS)) { tally[how] ||= [0, 0]; tally[how][1]++;
      if (how === 'walk') { const q = nearestStreet(end[0], end[1]); if (!q || room(q.e, q.n, 'walk') < 0.5) say(`on foot no way back from the end of ${c.R.id}`); else tally.walk[0]++; continue; }
      const q = laneBack(P, { e: end[0], n: end[1] }, how, () => true); if (!q) { console.log(`  ${how}: no lane leads back near the closed end of ${c.R.id}: back to the last good place instead`); continue; }
      if (room(q.e, q.n, how) < 1) say(`${how} is set down outside at ${c.R.id}`); const d = Math.hypot(q.e - end[0], q.n - end[1]); if (d < 40 && turn(q.h, into) < 0.6) say(`${how} is set down facing the closed end of ${c.R.id}`); tally[how][0]++; } }
  for (const [how, [ok, all]] of Object.entries(tally)) console.log(`${how}: a way back from ${ok} of ${all} closed ends`); }
console.log(bad ? bad + ' faults' : 'fence ok'); if (bad || !globalThis.matchMedia) process.exit(bad ? 1 : 0);
