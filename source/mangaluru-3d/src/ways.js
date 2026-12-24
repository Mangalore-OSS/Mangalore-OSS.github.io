// What a part of a building DOES, beside how it looks: a stair joins two places, a lift carries people between floors, a gate or a door lets them through.
// The shape of a part is found by its tag (src/tags.js) under the same id. The record of what it does is pure data in the place's own `*.ways.js` file, so that people in the scene, the walker and the open dataset all use the same one.
//
// One record: { id, kind, joins: [place, place ...], ... }
//   kind    'stair' | 'steps' | 'escalator' | 'lift' | 'door' | 'gate' | 'passage'
//   joins   names of the places it joins, from big to small like every id: 'xavierblock.f2', 'xavierblock.f4.terrace'
//   line    the way somebody walks along it, from the first place to the last: [[e, n, h] ...] in metres of the scene
//   seconds time it takes to go through, if it cannot be worked out from the line
//   who     who may use it: 'all', or a list of kinds of people ('staff')
//   parts   ids of the tags that move or are counted: steps, leaves of a door
//   basis   how it is known: 'seen', 'told', 'estimated'; note says the rest
// Every field with its limits: schemas/building-way.schema.json. Check: node scripts/check-ways.mjs
// A stair adds risers and rise. An escalator adds runs (up or down, one word for each belt from the left), speed and wide. A lift adds stops [{ place, button, y, at }], cabin, door, speed and hold (src/lift.js moves it).

const PACE = 1.2, STEP = 0.55; // metres a second on the level; seconds for one riser
const long = (L) => { let d = 0; for (let i = 1; i < L.length; i++) d += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return d; };
/** Seconds from one place to another over one way; null if it does not go there or not for `who`. */
export function cost(w, a, b, who = 'all') {
  if (a === b || !w.joins.includes(a) || !w.joins.includes(b) || w.shut) return null; if (w.who && w.who !== 'all' && !w.who.includes(who)) return null;
  if (w.kind === 'lift') { const y = (p) => w.stops.find((s) => s.place === p).y; return 12 + 2 * w.door.seconds + Math.abs(y(a) - y(b)) / w.speed; }
  if (w.kind === 'escalator') { const up = w.line.at(-1)[2] > w.line[0][2] === (a === w.joins[0]); return w.runs.includes(up ? 'up' : 'down') ? long(w.line) / w.speed : null; } // standing still on the belt
  return w.seconds ?? Math.max(w.line ? long(w.line) / PACE : 2, (w.risers || 0) * STEP);
}
/** Quickest way from place to place: [{ way, from, to, seconds }], or null. o: who, not (kinds to leave out). */
export function route(ways, from, to, { who = 'all', not = [] } = {}) {
  const T = new Map([[from, { t: 0, via: null }]]), open = new Set([from]);
  while (open.size) { let a = null; for (const p of open) if (a === null || T.get(p).t < T.get(a).t) a = p; open.delete(a); if (a === to) break; for (const w of ways) if (!not.includes(w.kind) && w.joins.includes(a)) for (const b of w.joins) { const c = cost(w, a, b, who); if (c === null) continue; const t = T.get(a).t + c; if (!T.has(b) || t < T.get(b).t) { T.set(b, { t, via: { way: w.id, from: a, to: b, seconds: c } }); open.add(b); } } }
  if (!T.has(to)) return null; const R = []; for (let p = to; T.get(p).via; p = T.get(p).via.from) R.unshift(T.get(p).via); return R;
}
