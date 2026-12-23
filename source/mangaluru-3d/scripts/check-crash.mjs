// Knocks and tumbles, without drawing. Are dents where the knock was, never deeper than allowed, and does the lighter one take more?
// Does everybody who is bumped into stay out of walls, come down on the ground and get back to where they were?
// node scripts/check-crash.mjs
import { contact, seenBy, share, dent, fresh, worn } from '../src/game/crash/dents.js';
import { toss, hop, stagger, tumble, tumbled } from '../src/people/tumble.js';
import { solve, skeleton, habits } from '../src/people/pose.js';
import { person } from '../src/people/record.js';
import { boxOf } from '../src/traffic.js';

const bad = [], ok = (c, t) => { if (!c) bad.push(t); };
// ---- dents
for (const h of [0, 0.7, 2, -2.4]) { const b = boxOf(10, 20, h, 4, 1.7), ahead = (e, n) => (e - b.e) * b.c + (n - b.n) * b.s > 2.05, right = (e, n) => (e - b.e) * b.s - (n - b.n) * b.c > 0.9, a = contact(b, ahead), r = contact(b, right);
  ok(a && a.f > 1.9 && a.nf < -0.95 && Math.abs(a.x) < 0.1, `front knock found at ${JSON.stringify(a)}`); ok(r && r.x > 0.8 && r.nx < -0.95, `side knock found at ${JSON.stringify(r)}`);
  const s = seenBy(boxOf(10 + b.c * 4.2, 20 + b.s * 4.2, h, 4, 1.7), b.e + b.c * 2.1, b.n + b.s * 2.1); ok(s.f === -2 && s.nf === 1, 'the one in front is hit at the back'); }
for (const kind of ['car', 'auto', 'bus']) { const D = fresh(); for (let i = 0; i < 400; i++) dent(D, kind, 4, { f: 2 - (i % 9) * 0.4, x: ((i * 7) % 5) * 0.35 - 0.7, nf: -1, nx: 0, spread: 1 }, 2 + (i % 13), 1); ok(D.list.length <= 6 && D.list.every((q) => q.d <= 0.28 && q.d > 0), `${kind}: ${D.list.length} dents, deepest ${Math.max(...D.list.map((q) => q.d)).toFixed(2)} m`); ok(worn(D) === 1, `${kind}: worn out after 400 knocks`); }
{ const D = fresh(); ok(dent(D, 'car', 4, { f: 2, x: 0, nf: -1, nx: 0 }, 1.2) === 0, 'a touch at walking pace leaves nothing'); const a = share(10, 13000, 600), b = share(10, 600, 13000); ok(Math.abs(a.mine) < 1 && a.other > 9, 'a bus hardly notices an auto'); ok(Math.abs(b.mine) > 9 && b.other < 1, 'an auto stops at a bus'); }
// ---- people, in a lane between two walls with a step on one side: wall for n > 2.2 and n < -2, a drop of 1.5 m beyond e = 14
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), w = { height: (e, n) => (e > 14 ? -1.5 : e * 0.08) + (n > 1.2 ? 0.15 : 0), hard: (e, n) => n > 1.95 || n < -1.75, taken: () => false }; let longest = 0, most = 0, leapt = 0, N = 0;
for (let i = 0; i < 1500; i++) {
  const rec = person(i * 17 + 3, {}), x = { id: i, rec, J: skeleton(rec), r: habits(rec.seed), e: rnd() * 20 - 8, n: rnd() * 3.4 - 1.6, h: rnd() * 6.28, still: i % 2 === 0, pose: 'stand', p: {} }; if (Math.abs(x.e - 14) < 0.3) continue; x.y = w.height(x.e, x.n); const home = { ...x }, a = rnd() * 6.28, on = { de: Math.sin(a), dn: Math.cos(a), v: 1.6 + rnd() * 16, side: rnd() < 0.5 ? 1 : -1 }; N++;
  if (i % 3 === 0) { if (!hop(x, on, w)) continue; leapt++; } else if (i % 3 === 1) toss(x, on, w, rnd); else stagger(x, on, w); let t = 0, again = i % 5 === 0;
  while (x.fall && t < 40) { const e = x.e, n = x.n; t += 1 / 30; tumble(x, 1 / 30, w); if (again && x.fall?.k === 'sit' && x.fall.t > 0.6) { again = false; toss(x, on, w, rnd); } if (x.fall && i % 25 === 0) { const M = solve(x.J, tumbled(x, t)).m; ok(M.every(Number.isFinite), `person ${i}: a posture without numbers in ${x.fall.k}`); }
    ok(!w.hard(x.e, x.n), `person ${i} in a wall at ${x.e.toFixed(2)}, ${x.n.toFixed(2)}`); const air = x.y - w.height(x.e, x.n); most = Math.max(most, air); ok(air > -0.3, `person ${i} ${air.toFixed(2)} m under the ground`); if (x.fall && !['fly', 'hop'].includes(x.fall.k) && x.fall.t > 0.6) ok(Math.abs(air) < 0.17 /* one step over the 15 cm kerb */, `person ${i} hangs in the air, ${x.fall.k}`); ok(Math.hypot(x.e - e, x.n - n) < 0.5, `person ${i} jumped`); if (bad.length > 12) break; }
  longest = Math.max(longest, t); ok(!x.fall && Math.hypot(x.e - home.e, x.n - home.n) < 0.01 && Math.abs(x.y - home.y) < 0.03, `person ${i} did not get back: ${x.fall?.k}, ${Math.hypot(x.e - home.e, x.n - home.n).toFixed(2)} m off`); if (bad.length > 12) break; }
ok(most < 1.6, `thrown ${most.toFixed(2)} m high`);
console.log(`${N} people bumped into, ${leapt} leapt aside; highest ${most.toFixed(2)} m, back after ${longest.toFixed(1)} s at most`); for (const b of bad.slice(0, 12)) console.log('- ' + b); console.log(bad.length ? 'FAIL' : 'ok: dents where the knock was, and everybody back on their feet'); process.exit(bad.length ? 1 : 0);
