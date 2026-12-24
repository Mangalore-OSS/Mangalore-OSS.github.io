// Speed humps and raised crossings as real rises in the road. Only numbers, no drawing: src/terrain.js adds rise(e, n) to the ground that feet and wheels rest on, src/route/raise.js lifts the drawn road by the same numbers.
// Everything comes from the records: every crossing with raised: "yes" (src/data/crossings) and every hump (src/data/humps) that is still there. A new record needs no new code. They are the real street, so they are there everywhere, not only in the race.
import { CROSSINGS } from '../data/crossings/index.js';
import { HUMPS } from '../data/humps/index.js';

/** Sizes for a record that does not give them, in the units of the record. All ESTIMATED: usual sizes, not seen on the spot. along_m of a crossing is the painted strip, width_m in its record. */
export const GUESS = { 'raised-crossing': { height_cm: 8, along_m: 3, ramp_m: 0.8 }, 'speed-table': { height_cm: 8, along_m: 4, ramp_m: 0.8 }, 'speed-hump': { height_cm: 10, along_m: 1.5 }, 'speed-bump': { height_cm: 6, along_m: 0.4 }, 'rumble-strips': { height_cm: 1.5, along_m: 2 } };
const SIDE = 0.3; // metres over which both ends run out to nothing: the channel along the kerb stays open, so kerb and footpath keep their height

/** Shape along the road as corners [metres from the middle, share of the height], straight in between. The drawn road gets a line at each corner, so that what is drawn and what feet stand on is the same shape. */
function shape(kind, along, ramp) {
  if (kind === 'raised-crossing') return [[-along / 2 - ramp, 0], [-along / 2, 1], [along / 2, 1], [along / 2 + ramp, 0]]; // the paint lies on the flat top, the ramps come before and after it
  if (kind === 'speed-table') { const r = Math.min(ramp, along * 0.35); return [[-along / 2, 0], [-along / 2 + r, 1], [along / 2 - r, 1], [along / 2, 0]]; }
  if (kind === 'rumble-strips') { const n = Math.max(2, Math.round(along / 0.5)), w = 0.06; return Array.from({ length: n }, (_, i) => { const y = (i / (n - 1) - 0.5) * (along - 4 * w); return [[y - 2 * w, 0], [y - w, 1], [y + w, 1], [y + 2 * w, 0]]; }).flat(); }
  return [-1, -0.75, -0.45, 0, 0.45, 0.75, 1].map((t) => [t * along / 2, 1 - t * t]); // a round back
}
/** One record as a rise: at = its end [e, n], u = along its line across the road, v = along the road, L = its length across, X and Y = corners across and along, h = metres. */
function made(d) {
  const G = GUESS[d.kind], L = Math.hypot(d.to[0] - d.e, d.to[1] - d.n), u = [(d.to[0] - d.e) / L, (d.to[1] - d.n) / L], v = [-u[1], u[0]], Y = shape(d.kind, (d.kind === 'raised-crossing' ? d.width_m : d.along_m) ?? G.along_m, d.ramp_m ?? G.ramp_m), s = Math.min(SIDE, L / 4), X = [[0, 0], [s, 1], [L - s, 1], [L, 0]], a = Y[0][0], b = Y[Y.length - 1][0];
  const C = [[0, a], [L, a], [L, b], [0, b]].map(([x, y]) => [d.e + u[0] * x + v[0] * y, d.n + u[1] * x + v[1] * y]), E = C.map((p) => p[0]), N = C.map((p) => p[1]);
  return { id: d.id, at: [d.e, d.n], u, v, L, X, Y, h: (d.height_cm ?? G.height_cm) / 100, box: [Math.min(...E), Math.max(...E), Math.min(...N), Math.max(...N)] };
}
export const RISES = [...CROSSINGS.filter((d) => d.raised === 'yes'), ...HUMPS].filter((d) => d.state !== 'gone').map(made);

const read = (T, x) => { if (x <= T[0][0] || x >= T[T.length - 1][0]) return 0; let i = 1; while (T[i][0] < x) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
/** Metres across and along one rise. */
export const within = (R, e, n) => { const x = e - R.at[0], y = n - R.at[1]; return [x * R.u[0] + y * R.u[1], x * R.v[0] + y * R.v[1]]; };

// kept in 32 m cells, because the ground is asked for very often
const CELL = 32, key = (i, j) => i * 4096 + j, cells = new Map();
for (const R of RISES) for (let i = Math.floor(R.box[0] / CELL); i <= Math.floor(R.box[1] / CELL); i++) for (let j = Math.floor(R.box[2] / CELL); j <= Math.floor(R.box[3] / CELL); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(R); }
/** Metres by which a hump or a raised crossing lifts the road here; 0 nearly everywhere. */
export function rise(e, n) {
  const L = cells.get(key(Math.floor(e / CELL), Math.floor(n / CELL))); if (!L) return 0; let h = 0;
  for (const R of L) { if (e < R.box[0] || e > R.box[1] || n < R.box[2] || n > R.box[3]) continue; const [x, y] = within(R, e, n); h = Math.max(h, R.h * read(R.X, x) * read(R.Y, y)); } return h;
}
