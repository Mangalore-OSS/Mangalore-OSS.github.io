// Who stands and waits along MG Road from the law college to the bend. Taken in by src/people/join.js through the record of the place (`people`, `busy`), so phones, which do not have this street, load nobody of it.
// Street View of May 2025 (survey/mgroad): about fifteen people at the bus shelter of the convention centre, many in light blue shirts and dark trousers (n 497 W); rickshaws waiting in rows at the west road (n 758), Nehru Avenue (n 914), the Lalbagh corner (n 1080)
// and under the trees of the bend (n 1196); a man sorting white sacks on the open plot (n 461 W); food stalls at the bend. Rickshaws there have their drivers beside them. How many stand before each shop front is estimated after KS Rao Road and kept small: everybody in the city costs a little in every picture, wherever one stands.
import { by, way } from './mgroad.north.js';

const rad = Math.PI / 180;
/** front(id, [[share of the front from its left end, metres before the wall, pose, turned by or how many]]), knot(e, n, how many), put(e, n, pose, { h }): the helpers of src/people/join.js. */
export function people({ front, knot, put, driver, OUT }) {
  const at = (n, o, pose, turn = 0, x = {}) => put(...by(n, o), pose, { h: (way(n) + turn) * rad, reach: 1.6, ...x }), few = (n, o, count, x) => knot(...by(n, o), count, x), blue = { opts: { role: 'student', outfit: 'college' } };
  // law college to Kodialguttu Road
  knot(-423, 400.6, 3, blue); knot(-428.6, 404, 2, blue); put(-436.4, 393.6, 'phone', { h: 4.2 }); front('mgcorner', [[0.25, 1.4, 'stand'], [0.7, 1.5, 'knot', 2]]); front('mgroyal', [[0.2, 2.6, 'knot', 2], [0.5, 2, 'stand', OUT]]);
  front('mgempire', [[0.12, 4.6, 'knot', 2], [0.3, 5.4, 'stand', OUT], [0.52, 5.6, 'phone', OUT], [0.62, 5.8, 'knot', 2], [0.88, 4.6, 'knot', 2], [0.95, 4.2, 'call', OUT]]); front('mgnisarga', [[0.12, 2.8, 'stand'], [0.4, 2.9, 'knot', 2], [0.88, 2.8, 'knot', 2]]);
  front('mgzen', [[0.08, 1.5, 'counter'], [0.3, 1.8, 'knot', 2], [0.8, 1.7, 'phone', OUT]]); put(-515.4, 459.8, 'squat', { h: 1.4 }); // the man with the sacks
  // the bus shelter of the convention centre: fifteen, most of them students, in one uneven line along the kerb and under the roof, looking down the road for the bus
  for (const [n, o, pose, t, b] of [[499.4, -11, 'stand', 172, 1], [500.6, -11.3, 'phone', 150, 1], [503, -11.2, 'talk', 95, 1], [503.7, -11.7, 'talk', 275, 1], [505.2, -10.9, 'stand', 160, 1], [507.8, -11.5, 'stand', 185, 0], [508.9, -11.1, 'phone', 140, 1], [510.6, -11.8, 'stand', 165, 1], [512.6, -11, 'talk', 100, 1], [513.2, -11.6, 'talk', 280, 1], [514.4, -11.2, 'talk', 190, 1], [516, -11.6, 'call', 150, 0], [517.8, -11.1, 'stand', 170, 1], [520.4, -11.4, 'phone', 120, 0], [522.2, -11, 'stand', 168, 0]]) at(n, o, pose, t, b ? blue : {});
  few(486.6, -12.6, 2); at(552, -10.6, 'stand', 100); at(589, -10.2, 'phone', 60);
  // corner block, silk shop, brick-red shops, the pink house with the cloth stall, Lalbagh Towers
  front('mgbankblock', [[0.1, 1.9, 'stand', OUT], [0.24, 2.2, 'knot', 2], [0.6, 2.1, 'knot', 2], [0.82, 1.9, 'stand']]); front('mgsilk', [[0.3, 1.8, 'stand', OUT], [0.7, 2, 'knot', 2]]); front('mgbrick', [[0.15, 1.6, 'counter'], [0.4, 1.8, 'knot', 2]]); front('mgpink', [[0.2, 1.3, 'phone', OUT], [0.6, 1.4, 'stand']]);
  front('mgpink2', [[0.15, 1.2, 'counter'], [0.4, 1.4, 'stand', 0.4], [0.85, 1.6, 'knot', 2]]); front('mgtowers', [[0.12, 1.6, 'stand'], [0.3, 1.8, 'knot', 2], [0.7, 1.7, 'stand', OUT], [0.88, 1.8, 'knot', 2]]);
  // petrol station: two men by the pumps, somebody waiting; telephone showroom; the red shops
  put(-548.2, 645.4, 'stand', { h: 4.2, opts: { outfit: 'conductor', sex: 'm' } }); put(-544.6, 636.2, 'stand', { h: 4.6, opts: { outfit: 'conductor', sex: 'm' } }); front('mgphone', [[0.2, 1.8, 'stand', OUT], [0.6, 2, 'knot', 2]]); front('mgtall', [[0.08, 1.6, 'counter'], [0.24, 1.9, 'knot', 2], [0.6, 1.8, 'phone', OUT], [0.78, 1.6, 'counter']]);
  front('mggables', [[0.12, 1, 'counter'], [0.35, 1.2, 'knot', 2], [0.88, 1.2, 'stand']]); front('mgoptic', [[0.2, 1.2, 'stand'], [0.55, 1.3, 'knot', 2]]); front('mgbaby', [[0.5, 1.2, 'counter'], [0.8, 1.4, 'stand', OUT]]);
  // drivers by the rickshaws at the west road
  knot(-631.4, 759.2, 3, driver); put(-635.4, 758, 'phone', driver); put(-639, 756.4, 'stand', driver); at(764, 10.4, 'stand', 270); few(771, 10.8, 2);
  // under the rain trees, City Square, Punja Buildings
  few(796, -11.4, 2); at(808, -11.2, 'phone', 90); at(790, 11.4, 'stand', 260); few(810, 11.8, 2); front('mgjewel', [[0.35, 4.6, 'stand', OUT], [0.7, 4.8, 'knot', 2]]);
  front('mgsquare', [[0.1, 2.8, 'knot', 2], [0.28, 2.6, 'stand', OUT], [0.55, 2.7, 'knot', 2], [0.7, 2.6, 'stand'], [0.93, 2.7, 'knot', 2]]); front('mgpunja', [[0.1, 1.8, 'stand'], [0.26, 2, 'knot', 2], [0.62, 2.1, 'knot', 2], [0.85, 1.8, 'stand', OUT]]);
  front('mgyellown', [[0.35, 2.2, 'stand', OUT], [0.6, 2.4, 'knot', 2]]);
  // Nehru Avenue: drivers along the row, the signs before the City Corporation, people going in for their papers
  knot(-660.4, 905.8, 3, driver); put(-666.2, 903.8, 'phone', driver); knot(-672.6, 902.2, 2, driver); put(-679.6, 900.2, 'stand', driver); at(931, -12.6, 'stand', 100); few(945, -13.4, 3); at(958, -12.8, 'phone', 120); few(976, -13.2, 2); at(987.5, -13.8, 'stand', 270); few(992, -14, 4); at(995.4, -13.2, 'call', 60); few(1006, -13, 2); at(1022, -13.4, 'stand', 150); front('mgcorpm', [[0.2, 4, 'knot', 2], [0.6, 3.4, 'stand', OUT]]);
  at(938, 15.4, 'stand', 280); few(1009.6, 14.6, 2); front('mghoard', [[0.08, 1.8, 'stand'], [0.2, 2.1, 'knot', 2], [0.5, 2.2, 'phone', OUT], [0.62, 2, 'knot', 2], [0.92, 2, 'knot', 2]]);
  // Lalbagh junction: the red-roofed shelter and the ten rickshaws at the north-east corner; the two blue shelters over the road
  knot(-650.6, 1081.4, 3); put(-647.8, 1080.6, 'phone', { h: 3.4 }); put(-653.2, 1082, 'stand', { h: 3.8 }); put(-646, 1079.4, 'stand', { h: 3.2 }); knot(-655.2, 1084, 4, driver); put(-660.2, 1083.6, 'phone', driver); knot(-648.4, 1084.4, 2, driver); put(-656.4, 1088.8, 'squat', driver);
  for (const n of [1106, 1129]) for (const [d, o, pose, t] of [[-3.4, -16.6, 'stand', 150], [-2.3, -16.4, 'phone', 120], [-0.8, -16.8, 'stand', 165], [0.4, -16.3, 'talk', 60], [1, -16.8, 'talk', 240], [2.6, -16.5, 'stand', 140], [3.8, -16.7, 'call', 100]]) if (n === 1106 || d < 2) at(n + d, o, pose, t, { reach: 1.2 });
  front('mgterras', [[0.2, 1.8, 'stand'], [0.5, 2, 'knot', 2]]); front('mgterran', [[0.2, 1.8, 'counter'], [0.45, 2, 'knot', 2]]);
  // the bank with the ice cream, the stalls and rickshaws under the trees of the bend
  front('mgcreamery', [[0.15, 2, 'stand', OUT], [0.35, 2.2, 'knot', 2], [0.8, 2.3, 'knot', 2]]); put(-717.6, 1186.4, 'counter', { h: 4.4 }); put(-720.4, 1192.2, 'stand', { h: 4.3 }); knot(-719.4, 1188.6, 2); put(-722.8, 1197.4, 'counter', { h: 4.4 }); knot(-721.4, 1200.2, 2); put(-714.4, 1192.4, 'phone', driver); knot(-715.6, 1198.6, 3, driver); put(-722.4, 1208, 'stand', driver);
  put(-679.6, 1174.4, 'stand', { h: 4.6 });
}

/** Where more walk than elsewhere: [e, n, reach, how many times more on top]. */
export const busy = [[-418, 340, 30, 1.6], [-478, 432, 34, 2.4], [-510, 502, 28, 2.4], [-578, 648, 30, 2], [-598, 706, 34, 2.8], [-622, 846, 30, 2.4], [-660, 985, 40, 2], [-656, 1064, 32, 2.8], [-690, 1112, 28, 2.2], [-712, 1176, 26, 2.2]];
