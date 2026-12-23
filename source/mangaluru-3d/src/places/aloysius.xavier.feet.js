// Xavier Block for somebody on foot in the ordinary game: floors above floors, the stairs, the spiral stair, the terrace of the observatory and the lift that runs. Called by aloysius.join.js when the inside stands.
// The guide with number keys (?view=xavierin&desk&walk) is aloysius.xavier.walk.js; it brings its own.
import { Storeys } from '../storeys.js';
import { Lift, liftButtons } from '../lift.js';
import { world, local } from './aloysius.area.js';
import { XAVIER as X } from './aloysius.xavier.data.js';
import { PARTS } from './aloysius.xavier.lift.js';
import { DECKS } from './aloysius.xavier.ways.js';

/** Where this counts, in s, t: the block and the ramp before its entrance. Everywhere else there is one ground, as usual. */
const S = [X.s[0] - 2.6, X.s[1] + 1], T = [15.6, X.t[1] + 1], C = [[S[0], T[0]], [S[1], T[0]], [S[1], T[1]], [S[0], T[1]]].map((p) => world(...p)), E = C.map((p) => p[0]), N = C.map((p) => p[1]);
const BOX = { e0: Math.min(...E) - 1, e1: Math.max(...E) + 1, n0: Math.min(...N) - 1, n1: Math.max(...N) + 1 }, within = ([s, t], m = 0) => s > S[0] + m && s < S[1] - m && t > T[0] + m && t < T[1] - m, inBlock = ([s, t]) => s > X.s[0] + 0.2 && s < X.s[1] - 0.2 && t > X.t[0] + 0.2 && t < X.t[1] - 0.2;
/** roots: the outside and the inside. shown(): are they to be seen now? In a race they are not. */
export function* feet(roots, shown) {
  const F = new Storeys(BOX, (e, n) => inBlock(local(e, n))); let who = null, when = 0; for (const r of roots) yield* F.add(r); for (const q of DECKS) F.deck(q.P, q.y);
  F.has = function (e, n) { return shown() && Storeys.prototype.has.call(this, e, n) && within(local(e, n)); }; F.tick = function (dt, me) { who = me; when = performance.now(); if (shown()) Storeys.prototype.tick.call(this, dt, me); };
  const lift = new Lift(PARTS.way, PARTS); F.moving.push(lift); F.lift = lift; liftButtons(lift, () => (shown() && performance.now() - when < 400 ? who : null)); lift.show(lift);
  F.again = (id) => { if (id !== 'xavierin') return; Object.assign(lift, { cabin: PARTS.cabin, inner: PARTS.inner, leaves: PARTS.leaves, show: PARTS.show }); lift.apply(); lift.show(lift); }; /* the inside was away and has been drawn again: the same lift, new shapes */
  return F;
}
