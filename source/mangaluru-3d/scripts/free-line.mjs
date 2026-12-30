// The line on which one drives through a street with vehicles parked at its sides: as near to the wanted side as there is room, never through anything that stands. For the routes in scripts/check-wheels.mjs.
// Where there is no room at all it stays on the wanted side, so that the drive finds the fault.   Moving traffic is not in it.
import { road } from '../src/route/roads.js'; import { room } from '../src/route/fence.js';
/** A road by its id; "<" before it: the same road from its end to its beginning. */
export const way = (w) => { const R = road(w.replace('<', '')); return w[0] !== '<' || !R ? R : { id: w, length: R.length, left: R.right, right: R.left, at: (s, o) => { const p = [...R.at(R.length - s, -o)]; p[3] += Math.PI; return p; } }; };
let play; /** ids: pieces one after the other; x: metres to the left; turned: driven from the end to the start; gives {id: [x at every metre]}, to the right positive as in road().at */
export async function freeLine(ids, x, turned, type) {
  play ||= (await (await import('./playground.mjs')).playground({ empty: true })).play; play.go(type === 'auto' ? 'car' : type); /* an auto takes the way of the car: alone it slipped through the gaps in the kerb of the small roundabout at Jail Road */ play.auto(false);
  const side = turned ? 1 : -1, X = Array.from({ length: 53 }, (_, i) => -6.5 + i / 4), row = [];
  for (const id of ids) { const R = way(id); for (let s = 0; s <= R.length; s++) { const p0 = R.at(s, 0), want = side * Math.min(x, (turned ? R.right : R.left) - 1.3); row.push({ id, s, want, ok: X.map((o) => { const p = R.at(s, o); return room(p[0], p[1], 'car') > 0.3 && play.clear(p[0], p[1], p0[3]); }) }); } }
  let cost = X.map(() => 0), back = []; for (const r of row) { const any = r.ok.some(Boolean); const from = [], next = X.map((o, i) => { let b = Infinity, k = i; for (let d = -1; d <= 1; d++) { const c = cost[i + d]; if (c !== undefined && c + Math.abs(d) * 0.3 < b) { b = c + Math.abs(d) * 0.3; k = i + d; } } from[i] = k; const tight = any && r.ok[i] && !(r.ok[i - 1] && r.ok[i + 1]) ? 1.5 : 0; return b + Math.abs(o - r.want) + tight + (any && !r.ok[i] ? 1000 : 0); }); back.push(from); cost = next; }
  let i = cost.indexOf(Math.min(...cost)); const out = {}; for (let k = row.length - 1; k >= 0; k--) { (out[row[k].id] ||= [])[row[k].s] = X[i]; i = back[k][i]; } return out;
}
