// St Aloysius campus, part "chapel": the drawing. Where each measurement comes from: aloysius.chapel.data.js. The building is in aloysius.chapel.body.js, what stands round it in aloysius.chapel.yard.js.
import { OUTLINE, AXIS, REDWALL, BAYLINE, local, world, campusHeight, onTar } from './aloysius.chapel.frame.js';
import { inside, burns } from './aloysius.area.js';
import { PLANTER, POLE, PRAYER } from './aloysius.chapel.data.js';
import { church } from './aloysius.chapel.body.js';
import { shutChapel } from './aloysius.closed.js';
import { court } from './aloysius.chapel.yard.js';
import { parked } from './aloysius.parked.js';
import { eastEnd } from './aloysius.out.chapel.js';

/** The ring of lights on the tall mast, the lamp on the leaning pole, the one behind the prayer group: all drawn in aloysius.chapel.yard.js. */
export const LAMPS = [[PLANTER, 11.3, 1.5], [POLE, 5.4, 0.5], [PRAYER, 5.6, 0.35]].map(([p, H, k]) => burns(...world(p[0], p[1]), H, k));
const covered = (e, n) => { const [s, t] = local(e, n); return onTar(e, n) || inside(OUTLINE, s, t) || (s > 118 && s < AXIS + 9.6 && t > -26 && t < 15); };
/** K: { kg ground kit, kb building kit, S signs, P plants, soil(options) draws bare earth over this part's own ground }. Yield null after every piece, so the app never stops for long. */
/** Two-wheelers along the red wall and on the painted bay line. SEEN: that they stand there [tour] (about 2020-21), marked as missing by the project owner on 2026-12-23. ESTIMATED: how many; kinds and colours are made up. */
const rows = () => { const out = [], row = (a, b, off, turn, n, skip) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], m = [-u[1], u[0]]; for (let i = 0; i < n; i++) { if (i % skip === skip - 1) continue; const q = (i + 0.5) / n * l, s = a[0] + u[0] * q + m[0] * off, t = a[1] + u[1] * q + m[1] * off, [e, no] = world(s, t), [e1, n1] = world(s + m[0] * turn, t + m[1] * turn); out.push([i % 3 === 1 ? 'bike' : 'scooter', e, no, Math.atan2(e1 - e, n1 - no) * 180 / Math.PI]); } }; row(REDWALL[2], REDWALL[3], -1.35, 1, 10, 6); row(REDWALL[3], REDWALL[4], -1.35, 1, 6, 5); row(BAYLINE[0], BAYLINE[1], 1.05, -1, 8, 4); return out; };
export function* build({ kg, kb, S, P, soil, root }) {
  yield* soil({ up: (e, n) => (covered(e, n) ? -0.09 : 0.03), tint: (e, n) => { const w = 0.5 + 0.5 * Math.sin(e * 0.7 + n * 0.31) * Math.sin(n * 0.53 - e * 0.2); return w > 0.55 ? '#a9b48a' : '#b09a80'; } });
  yield* church(kb, S, P); shutChapel(kb); yield* court(kg, kb, S, P); yield null; yield* parked(root, rows(), (e, n) => campusHeight(e, n) + 0.12);
  yield* eastEnd({ kb });
}
