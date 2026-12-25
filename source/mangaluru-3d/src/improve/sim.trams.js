// How long a tram that nothing holds up needs for every 20 m, bends, points and stopping included: taken from the trams of run.js.
import { Trams as Real } from './run.js';
import { doorsOf } from './passengers.js';
export const doorsOfCount = (n) => doorsOf(n).length;
let kept = null;
/** times[dir][i]: seconds in piece i (counted from State Bank), standing at stops left out. */
export function Trams(P) {
  if (kept) return kept; const T = P.T, n = Math.floor((T.x1 - T.x0) / 20), M = new Real('long', 1), t = M.list[0], times = [new Float64Array(n), new Float64Array(n)], seen = [0, 0]; let trips = 0;
  for (let k = 0; k < 40000 && trips < 3; k++) { const d = t.way === 'down' ? 0 : 1, was = t.trips; M.step(0.05); if (t.trips > was) { trips = t.trips; } if (trips < 1 || trips > 2) continue; if (t.phase === 'run' || t.phase === 'go') { const i = Math.floor((M.x(t) - T.x0) / 20); if (i >= 0 && i < n) times[d][i] += 0.05; } }
  void seen; for (const A of times) for (let i = 0; i < n; i++) if (!(A[i] > 0)) A[i] = 2.2; return (kept = { times });
}
