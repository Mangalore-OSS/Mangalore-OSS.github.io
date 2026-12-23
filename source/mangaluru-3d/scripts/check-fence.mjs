// Is the finished route one unbroken open stretch, does it end at the barricades, and do these keep clear of traffic and parked vehicles?
import { room, barriers, CLOSED } from '../src/route/fence.js';
import { makePaths, parking, boxOf, overlap } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
let bad = 0; const P = makePaths(), say = (t) => { bad++; console.log('FAULT', t); };
for (const name of globalThis.matchMedia ? ['climb', 'down'] : ['climb', 'down', 'thru', 'back']) { const L = P[name].p, I = L.map(([e, n]) => room(e, n)), a = I.findIndex((d) => d > 0), b = I.length - 1 - [...I].reverse().findIndex((d) => d > 0); let gaps = 0; for (let i = a; i <= b; i++) if (I[i] <= 0) gaps++; if (gaps) say(`${name}: ${gaps / 2} m closed in the middle`); console.log(`${name}: open for ${(b - a) / 2} m, from ${L[a].map(Math.round)} to ${L[b].map(Math.round)}`); }
const still = parking(EDGE, LAMPS).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), B = barriers(P); for (const c of CLOSED) { const q = B.filter((b) => b.road === c.R.id); console.log(`${c.R.id}: ${q.length} barricades`); if (!q.length) say('no barricade on ' + c.R.id); }
for (const b of B) { const x = boxOf(b.e, b.n, b.yaw, 0.6, b.w); if (still.some((s) => overlap(x, s))) say(`barricade in a parked vehicle at ${b.e.toFixed(1)}, ${b.n.toFixed(1)}`); if (LAMPS.some((l) => overlap(x, boxOf(l.e, l.n, 0, 0.3, 0.3)))) say(`barricade in a lamp at ${b.e.toFixed(1)}, ${b.n.toFixed(1)}`); }
for (const c of CLOSED) { const p = c.R.at(Math.max(0, Math.min(c.R.length, c.s + c.out * 6))); if (room(p[0], p[1], true, false) > 0) say('open beyond the barricade on ' + c.R.id); }
console.log(bad ? bad + ' faults' : 'fence ok'); if (bad || !globalThis.matchMedia) process.exit(bad ? 1 : 0);
