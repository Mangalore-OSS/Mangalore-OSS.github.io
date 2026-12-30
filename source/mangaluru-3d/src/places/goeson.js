// Where an open street goes on past its last barricades: PLACEHOLDERS, ESTIMATED through and through, except for their course, which follows the map (src/data/city.json, moved to where our own line ends; good to about 10 m).
// They are there so that nobody looks out on bare land and the traffic drives away on a road and out of sight round a bend, not over nothing. In no list of roads, houses, lamps or trees, so in no count and no data set: the place carries them as `side`, which only the ground (src/route/roads.js), the far town and the drawing (goeson.far.js) read.
// To put the real street in: build it as a place of its own and take its line out here. For computers.
import { LEAN } from '../lean.js';

const BASE = { surface: 'concrete', slab: true, grey: 0.42, verge: 0.6, flatL: 10, flatR: 10, blend: 40, foot: {}, basis: 'estimated', placeholder: true, goesOn: true };
export const GOES = {
  // Kuntikan Road beyond the bridge of NH 66 at Kuntikan, where the built road ends (kuntikan1 to 5). way: the whole line from Kapikad, for the lanes of the traffic. divider: half its width
  kapikadnorth: { id: 'on-kapikad', name: 'Kuntikan Road, going on', way: [[-354,2105.5,1.9],[-352.4,2114,2.2],[-350.4,2125,2.48],[-348.5,2136,2.7],[-347,2148,2.85],[-345.9,2160,2.95],[-345.4,2175,3],[-345.3,2190,3.05],[-345.8,2205,3.1],[-347,2219,3.1],[-348.4,2233,3.1],[-349.4,2247,3.08],[-350.1,2261,3.05],[-350.8,2275,3],[-351.5,2288,2.95],[-352.5,2305,2.87],[-351.4,2320,2.74],[-350,2335,2.56],[-349.3,2350,2.32],[-349,2364,2.05],[-348.4,2380,1.76],[-347.3,2392,1.48],[-346,2405,1.14],[-345.3,2412,0.94],[-344.4,2424,0.6],[-342.8,2437,0.25],[-340.4,2448,0.07],[-336.2,2458,0],[-332.4,2464.8,-0.04],[-327.4,2471,-0.06],[-321.4,2477.6,-0.06],[-314.6,2483.9,-0.05],[-306.6,2491.2,0],[-299.4,2496.8,0.07],[-291.2,2502.8,0.17],[-280,2511.4,0.34],[-267.3,2521,0.54],[-254.4,2531,0.7],[-240.2,2541.7,0.86],[-231,2548,0.94],[-222,2553.2,1],[-210,2560.3,1.07],[-196.4,2567.7,1.16],[-185.6,2573,1.24],[-175.2,2578.4,1.38],[-162,2585.4,1.55],[-150,2592,1.6],[-146.6,2594,1.62],[-137,2599.4,1.66],[-126,2606,1.68],[-112,2614.6,1.66],[-98,2623.4,1.6],[-60,2647,1.4],[-24,2674,1.1],[6,2712,0.8],[22,2762,0.5]], pts: [[-98,2623.4,1.6],[-60,2647,1.4],[-24,2674,1.1],[6,2712,0.8],[22,2762,0.5]], left: 7, right: 7, divider: 0.6, walls: [2.4, 2.4], ...BASE },
  // Railway Station Road going on to Mangaluru Central; the map bends it to the north after 80 m
  stationroad: { id: 'on-station', name: 'Railway Station Road, going on', pts: [[-332.7, -1331.8, -1.18], [-318, -1337.4, -1.25], [-300, -1341.4, -1.3], [-281, -1341.6, -1.3], [-264, -1336.4, -1.2], [-250, -1325, -1.1], [-236, -1306, -0.8], [-215, -1277, 0], [-206, -1255, 0.8], [-206, -1215, 2]], left: 4.5, right: 4.5, walls: [1.4, 2.6], ...BASE },
};
/** The place with the road that goes on from it. */
export const goesOn = (p) => (LEAN.on || !GOES[p.id] ? p : { ...p, side: [...(p.side || []), GOES[p.id]] });
/** The line d metres to the left of the road as it is written (minus: to the right), from metre `from` on; for the lanes of the traffic. */
export function beside(id, d, back = false, from = 6) {
  const P = GOES[id].way || GOES[id].pts, o = []; let s = 0; P.forEach((q, i) => { if (i) s += Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]); if (s < from) return; const a = P[i - 1] || q, b = P[i + 1] || q, L = Math.hypot(b[0] - a[0], b[1] - a[1]); o.push([+(q[0] - (b[1] - a[1]) / L * d).toFixed(1), +(q[1] + (b[0] - a[0]) / L * d).toFixed(1)]); }); return back ? o.reverse() : o;
}
