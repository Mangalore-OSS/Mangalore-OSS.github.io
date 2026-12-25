// Ground behind the high school, in the campus frame of aloysius.area.js (s along the school front, t away from the yard, metres). Pure data.
// ESTIMATED, all of it. The satellite picture shows the roofs of the solar hall, of the two low wings and of the long tiled house in one line, and earth and trees between them; it shows no level.
// Told by the neighbours: the long house has its garden 3.3 m below the yard and its lower wall 8.6 m below it (aloysius.xavier.data.js, read from the pool). The same shelf is carried on to the hall with the solar panels, so that both stand on it.
import { off, local, world, YARD } from './aloysius.area.js';
const mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
/** Level of the shelf: the garden side, then down along the ends of the buildings. */
export const shelf = (s, t) => YARD + mix(-3.3, -8.6, (t - 30.8) / 10.6);
const SHELF = [[-7, 21.5], [117, 21.5], [117, 44], [78, 44], [56, 48], [-7, 48]];
/** Steps down from the strip behind the school: [foot, head], each [s, t, height]. The ground is cut in below them. */
export const FLIGHTS = [[[13, 21.6, YARD - 3.3], [13, 14.2, YARD + 0.02]], [[88, 21.6, YARD - 3.3], [88, 14.2, YARD + 0.02]]];
const cut = ([a, b]) => { const P = [[a[0] - 1.1, b[1]], [a[0] + 1.1, b[1]], [a[0] + 1.1, a[1]], [a[0] - 1.1, a[1]]]; return { d: off(P), h: (s, t) => mix(b[2], a[2], (t - b[1]) / (a[1] - b[1])) - 0.12, ease: 1.6, P }; };
/** Wide first (it only leads the shelf out into the slope), then the shelf itself, then the cuts for the steps. */
export const AREAS = [{ d: off(SHELF, 18), h: shelf, ease: 13, P: SHELF }, { d: off(SHELF), h: shelf, ease: 3, P: SHELF }, ...FLIGHTS.map(cut)];
/** Middle of the way along the shelf, s, t. */
export const LANE = [[-4.6, 22.7], [116, 22.7]];
/** Level ground under the shed beyond the small pool, at the height of the pool's deck: only its roof is seen, and without this it stood on air over the slope. It belongs to the part "xavier", whose areas take e and n. ESTIMATED. Its corners: u -29 to 24, v 33 to 58.5 in the frame of the pool. */
const SHED = [[90.6, 108.6], [37.9, 103.3], [35.3, 128.7], [88.1, 134]], en = (P, h, ease, far) => { const d = off(P, far); return { P: P.map((p) => world(...p)), d: (e, n) => d(...local(e, n)), h: () => h, ease }; };
/** Bank behind the Administrative Block: from the foot of its wall down to the way behind it, on to the slope over Centenary Ground. Between the pieces that had a level of their own the ground of the town showed through in long holes. The levels at both ends are those of the neighbours; the run between them is ESTIMATED. s, t. */
const BANK = [[203, 13], [302, 13], [302, 34], [262, 48], [226, 66], [212, 66], [212, 30], [203, 24]], shelf2 = (s) => mix(-2.1, -11.3, (s - 213) / 78), bank = (s, t) => YARD + (t < 23 ? mix(-1.1, shelf2(s), (t - 16.5) / 6.5) : mix(shelf2(s), Math.min(-12.5, shelf2(s) - 2), (t - 36) / 24)), bankOff = off(BANK);
export const POOLSIDE = [en(SHED, YARD - 17.5, 12, 18), en(SHED, YARD - 17.5, 1.4), { P: BANK.map((p) => world(...p)), d: (e, n) => bankOff(...local(e, n)), h: (e, n) => bank(...local(e, n)), ease: 7 }];
