// Where one can go from the map of the whole city, and how one stands there. Pure numbers: no drawing, no browser, and none of the places themselves, so that a phone can open the map as well.
// The streets come from streets.json, which scripts/bake-mapgo.mjs makes from src/route/fence.js, dataset/progress.json and src/data/passes.js. Nothing here is a list by hand. Checked by scripts/check-mapgo.mjs.
import DATA from './streets.json' with { type: 'json' };
import { Road } from '../route/road.js';

const make = (o) => new Road({ id: o.id, name: o.name, pts: o.p.map(([e, n]) => [e, n, 0]), left: o.w[0], right: o.w[1], mid: o.m || 0 });
export const STREETS = DATA.roads.map((o) => ({ ...o, R: make(o) })), WAYS = DATA.ways.map((o) => ({ ...o, R: make(o) }));
/** Names for the map, the lonely ones first: where names meet, the first one is written. */
export const AREAS = DATA.areas;

/** What one may do on a piece of street, and the one line that says so.
 *  open: walk and drive. foot: walk. look: built, but closed: only to look at. away: open on a computer, not on this phone. none: not built. */
export const RANK = { open: 0, foot: 0, look: 1, away: 1, none: 2 };
export const says = (q) => ({ yes: q.state !== 'away' && q.state !== 'none', line: { foot: 'On foot', away: 'On a computer for now', none: 'Not built yet' }[q.state] || (q.begun ? 'Still being built' : q.state === 'look' ? 'Only to look at' : '') });

/** Every built street in pieces [a, b] metres along R that are all of one kind; from, to: the same up to the barricades, for drawing. phone: as a phone has them. */
export function pieces(phone = false) {
  const out = [], put = (o, a, b, state, from = a, to = b) => { if (b - a > 0.5) out.push({ id: o.id, name: o.name, begun: !!o.begun, way: !!o.way, R: o.R, a, b, from, to, state }); };
  for (const o of STREETS) {
    const L = o.R.length, x = phone ? o.phone : o.open, rest = phone ? 'away' : 'look'; if (!x) { put(o, 0, L, rest); continue; }
    put(o, x[0], x[1], 'open', x[2], x[3]); if (x[2] > 6) put(o, 0, x[2] - 4, rest, 0, x[2]); if (L - x[3] > 6) put(o, x[3] + 4, L, rest, x[3], L);
  }
  for (const o of WAYS) put({ ...o, way: true }, 0, o.R.length, phone ? 'away' : o.wheels ? 'open' : 'foot');
  return out;
}
/** The point of a piece nearest to e, n: { q, s, e, n, h, d }. */
export function nearest(q, e, n) { const s = Math.max(q.a, Math.min(q.b, q.R.near(e, n).s)), [E, N, , h] = q.R.at(s); return { q, s, e: E, n: N, h, d: Math.hypot(E - e, N - n) }; }

/** Places to stand at, the best one first: on the road, on the left side, looking along it the way that is closest to `turn`. kind: 'walk' or a vehicle. Who only looks stands in the same place as who walks. */
export function* stands({ q, s }, kind = 'walk', turn = 0) {
  const { R } = q, how = q.state === 'look' ? 'look' : q.state === 'foot' ? 'walk' : kind, h0 = R.at(s)[3], dir = Math.cos(h0 - turn) >= 0 ? 1 : -1, W = dir > 0 ? R.left : R.right, m = R.mid / 2;
  const across = how === 'walk' || how === 'look' ? [Math.max(W / 2, W - 1), (W + m) / 2, m + 0.8] : [(W + m) / 2, m + (W - m) * 0.4, m + (W - m) * 0.6, m + (W - m) * 0.3];
  for (let d = 0; d <= 90; d += 3) for (const g of d ? [d * dir, -d * dir] : [0]) { const t = s + g; if (t < q.a || t > q.b) continue; for (const x of across) { const [e, n, , h] = R.at(t, -x * dir); yield { e: +e.toFixed(2), n: +n.toFixed(2), h: +Math.atan2(Math.sin(h + (dir < 0 ? Math.PI : 0)), Math.cos(h + (dir < 0 ? Math.PI : 0))).toFixed(3), kind: how }; } }
}
/** Over the street a little way behind that place: from here the picture comes down. up and back in metres. */
export function above({ q, s }, h, back = 40) { const dir = Math.cos(q.R.at(s)[3] - h) >= 0 ? 1 : -1, t = s - back * dir, c = Math.max(0, Math.min(q.R.length, t)), [e, n] = q.R.at(c), more = Math.abs(t - c); return { e: e - Math.sin(h) * more, n: n - Math.cos(h) * more }; }
/** What the address says about a place, as `?at=` takes it. */
export const address = (p) => [p.e.toFixed(1), p.n.toFixed(1), p.h.toFixed(2), p.kind].join('_');
