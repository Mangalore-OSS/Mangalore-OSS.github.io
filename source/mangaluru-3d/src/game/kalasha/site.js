// Where the old Kalasha circle at Pumpwell was. Numbers only: this file is loaded before anybody asks, so nothing in it draws.
// REMEMBERED, not today's street. Sources (links only, looked at 2027-01-01) and what is estimated: docs/KALASHA.md.
//   middle and ring road: the roundabout as OpenStreetMap had it on 1 January 2014. Garden: 43 cents of land (1740 m2), which is a circle of 47 m.
import { near, place } from '../../places/pumpwell/line.js';

export const SAYS = {
  id: 'play-pumpwell-kalasha', made_by: 'by-gothu007', phones: false, phones_because: 'Phones do not get the flyover either, and it was never measured on one.',
  asks: 'See the old Kalasha circle (a memory, partly imagined)', back: "Back to today's Pumpwell",
  opens: 'Pumpwell before 2016, drawn after old pictures. What no picture shows is imagined.',
};
/** Middle of the circle, [e, n]. */
export const MID = [2064, -738.5];
/** Metres from the middle: garden, asphalt of the ring road, and how far the remembered ground reaches. */
export const GARDEN = 23.5, RING = 40.5, REACH = 43.8;
/** The icon is there so near to the middle, and the memory ends by itself for somebody who walks further than LEAVES. */
export const ASKS = 130, LEAVES = 420;
/** The flyover of today: from s to s along its line, and half its width. All of it that stands above the ground is not seen in the memory. */
export const BRIDGE = { from: 92, to: 728, half: 15 };
/** The planted islands of today east of the circle, and the box of the police: also later than 2016. */
const ISLANDS = [[2061, -680], [2088, -687], [2110, -693], [2115, -712], [2113, -730], [2104, -746], [2096, -744], [2076, -716]];
/** Houses of today that no picture from before 2016 shows. */
export const LATER = ['pwtower', 'pwtower2', 'pbpodium'];

export const away = (e, n) => Math.hypot(e - MID[0], n - MID[1]);
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Does what stands here belong to today only? reach: how far from the middle all of it does. */
export const today = (e, n, reach = REACH) => { if (away(e, n) < reach || inside(ISLANDS, e, n)) return true; if (e < 1990 || e > 2270 || n > -300 || n < -1060) return false; const [s, r] = near(e, n); return s > BRIDGE.from && s < BRIDGE.to && Math.abs(r) < BRIDGE.half; };
/** From the middle: metres to the right and ahead, as one looks over the circle from the south-south-east (332 degrees), the way the second film shows it. */
const LOOK = 332 * Math.PI / 180;
export const at = (x, y) => [MID[0] + Math.cos(LOOK) * x + Math.sin(LOOK) * y, MID[1] - Math.sin(LOOK) * x + Math.cos(LOOK) * y];
export const POT = at(0, 0), MAST = at(-7.8, -1.6);
/** Three paths lead from the Kalasha to the edge and part the lawn in three: one towards whoever looks, two away to the sides. [x, y] of their directions. */
export const PATHS = [[0, -1], [0.866, 0.5], [-0.866, 0.5]];
/** What one cannot walk through, in centimetres. */
export const wall = (e, n) => (Math.hypot(e - POT[0], n - POT[1]) < 2.3 || Math.hypot(e - MAST[0], n - MAST[1]) < 0.6 ? 400 : 0);
/** Metre along NH 66 that lies beside the middle. */
export const HERE = near(...MID)[0];
export { place, near };
