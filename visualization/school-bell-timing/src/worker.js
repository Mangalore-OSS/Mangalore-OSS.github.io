// Runs simulated mornings on the reader's own device, away from the page so that it stays smooth: the reader's bells, and today's bells in the same city.
import { City, morning } from './sim.js'; import { planOf } from './plans.js';
let C = null, S = null, H = null; const KX = 111320 * Math.cos((12.874 * Math.PI) / 180), today = new Map();
onmessage = ({ data: q }) => {
  if (q.net) { C = new City(q.net); S = q.schools.map((s) => ({ ...s, x: (s.lon - 74.845) * KX, y: (s.lat - 12.874) * 110650 })); H = Float32Array.from(q.habit, (v, l) => C.free[l] * (1 + v / 32)); return; }
  const L = S.map((s) => ({ ...s, pupils: s.pupils * (q.pupils || 1) })), known = today.has(q.town), run = (bells, watch, a, b) => morning(C, L.map((s, i) => ({ ...s, bells: bells[i] })), { change: q.change, habit: H, seed: q.seed * 10 + 1, watch, onProgress: (k) => postMessage({ id: q.id, k: a + (b - a) * k }) });
  if (!known) today.set(q.town, run(planOf('today').make(L, q.seed), false, 0, 0.5).all / 60);
  const bells = planOf(q.plan).make(L, q.seed), r = run(bells, true, known ? 0 : 0.5, 1);
  const B = 54, m = C.m, A = new Uint8Array(m * B * 3); for (let l = 0; l < m; l++) for (let i = 0; i < B; i++) { const j = l * r.bins + i, on = r.watch.on[j], took = r.pass[j] ? r.slow[j] / r.pass[j] : on > 0.4 ? 600 : C.free[l]; A[l * B + i] = Math.min(255, Math.round(Math.sqrt(on) * 10)); A[m * B + l * B + i] = Math.min(255, Math.round(Math.sqrt(r.watch.kids[j]) * 10)); A[2 * m * B + l * B + i] = on < 0.3 ? 0 : Math.min(255, Math.round(40 * Math.log2(Math.max(1, took / C.free[l])))); }
  postMessage({ id: q.id, done: true, hours: r.all / 60, today: today.get(q.town), bells, film: A }, [A.buffer]);
};
