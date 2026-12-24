// City Centre mall: walls, basins and cubicles of the washrooms for somebody on foot (citycentre.walk.js). Drawn in citycentre.wc.js.
import { WC, inFrame } from './citycentre.up.data.js';
/** Walls of these rooms as pairs of plan points, for somebody on foot (citycentre.walk.js). */
export function wcWalls(w) {
  const P = (q, s) => inFrame(w, q, s), D = WC.door, L = WC.long, q1 = 1.2 + WC.deep, W = (a, b) => [P(...a), P(...b)], [a, b] = [WC.women[0] + 0.25, WC.men[0] + 0.25], o = [W([-1, 0], [-1, L]), W([1.1, 0], [1.1, a]), W([1.1, a + D], [1.1, b]), W([1.1, b + D], [1.1, L]), W([-1, L], [1.1, L]), W([-0.56, 1.2], [-0.56, 2])];
  for (const [s0, s1] of [WC.women, WC.men]) o.push(W([1.1, s0], [q1, s0]), W([1.1, s1], [q1, s1]), W([q1 - 1.5, s0], [q1 - 1.5, s1])); o.push(W([1.7, WC.women[1] - 0.55], [5.1, WC.women[1] - 0.55]), W([3.2, WC.men[0] + 0.55], [6.4, WC.men[0] + 0.55]), W([1.8, WC.men[1] - 0.32], [3.8, WC.men[1] - 0.32])); return o;
}
