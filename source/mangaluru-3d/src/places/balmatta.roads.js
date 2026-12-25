// The road pieces of Balmatta Road from jyoti-e to Collector's Gate Circle, the arms of the circle, and what the ground is made of. Pure data for balmatta.data.js.
// Measured (survey/balmatta): place of the divider at four cameras, 7.8 m of north carriageway at e 588.5, 9.5 to 10 m of south carriageway at e 514.7 and e 720.6. Estimated: everything between, all widths and heights of the arms.
// No kerb and no raised footpath on the south side: tar and dust run up to the shop fronts (pictures at e 514.7, 588.5 and 652.1).
// The south carriageway is drawn with the strip where two-wheelers stand at right angles (2 m), because there is no kerb between them.
import { ARMS, LINE, MID, at, by, row, rowOn, run } from './balmatta.line.js';
const M = { line: 'measured', width: 'measured', height: 'measured' }, E = { line: 'mapped', width: 'estimated', height: 'estimated' };
const K = { surface: 'concrete', slab: true, grey: 0.55, verge: 0.3, flatL: 26, flatR: 26, blend: 34, basis: M }, A = { ...K, basis: E };
/** The points of the middle line from easting a to easting b, both of them given or made. */
const cut = (a, b) => { const h = (e) => { let i = 1; while (i < LINE.length - 1 && LINE[i][0] < e) i++; const [p, q] = [LINE[i - 1], LINE[i]], t = (e - p[0]) / (q[0] - p[0]); return [e, +(p[1] + (q[1] - p[1]) * t).toFixed(2), +(p[2] + (q[2] - p[2]) * t).toFixed(2)]; }; return [h(a), ...LINE.filter((p) => p[0] > a + 1 && p[0] < b - 1), h(b)]; };
/** Black and yellow blocks under dirt; only at Juice Junction (e 652.1) are they still easy to see. */
const D = { w: 0.6, paint: 'blackyellow', worn: true }, foot = { mat: 'conc' }, s = (e, from) => run(e, from);
/** The divider begins at e 513.8 (west of it one can turn) and ends in a kerbed nose at e 763. */
export const HEAD = 513.8, NOSE = 764;
export const ROADS = [
  { id: 'bm-1', name: 'Balmatta Road', pts: cut(500, 540), left: 9.6, right: 12, median: { ...D, h: 0.3, from: s(HEAD) }, ...K },
  { id: 'bm-2', name: 'Balmatta Road', pts: cut(540, 640), left: 8.1, right: 12, median: { ...D, h: 0.4 }, foot: { l: { w: 3, h: 0.13, ...foot, from: s(556, 540), gaps: [[s(591.6, 540), s(597, 540)]] } }, ...K },
  { id: 'bm-3', name: 'Balmatta Road', pts: cut(640, 727), left: 8.1, right: 10.3, median: { ...D, worn: false, h: 0.45 }, ...K },
  { id: 'bm-4', name: 'Balmatta Road', pts: cut(727, MID[0]), left: 8.2, right: 10.3, median: { ...D, h: 0.42, to: s(NOSE - 0.8, 727) }, ...K },
  { id: 'bm-kankanadi', name: 'Balmatta Road to Kankanadi', pts: ARMS.kankanadi, left: 8.2, right: 8.4, median: { ...D, h: 0.4, from: 27 }, foot: { r: { w: 2.2, ...foot, from: 40 } }, ...A },
  { id: 'bm-kadri', name: 'Road to Kadri and Bejai', pts: ARMS.kadri, left: 6, right: 6, foot: { l: { w: 1.8, ...foot, from: 27 } }, ...A },
  { id: 'bm-south', name: 'Lane south of the circle', pts: ARMS.south, left: 2.6, right: 2.6, ...A },
  { id: 'bm-arya', name: 'Arya Samaj Road', pts: ARMS.arya, left: 3.6, right: 3.6, foot: { r: { w: 1.4, ...foot, from: 14 } }, ...A },
  { id: 'bm-bridge', name: 'Bridge Road, east end', pts: ARMS.bridge, left: 2.7, right: 2.7, ...A },
];

/** Open aprons and mouths, painted on the ground tiles. */
export const AREAS = [
  // the circle: one open sheet of worn grey concrete and tar without an island (all three headings from (773.4, -274.7))
  { p: [by(744, -8), by(758, -8.6), [764.6, -254.6], [770, -249], at('kadri', 30, -6.4), at('kadri', 27, 6.6), [788.6, -259], [789.4, -266], at('kankanadi', 26, -8.6), at('kankanadi', 26, 8.8), [781, -291.4], [775, -293.6], [768.4, -293.6], [764.4, -286.4], [759, -281], by(744, 10)], surface: 'concrete' },
  // tarred apron before the side mouth on the north side (e 514.7, heading 75)
  { p: [by(519.6, -9), by(520.4, -15.4), by(528.6, -16), by(530, -9)], surface: 'worn' }, { p: [by(530.4, -9.4), by(530.4, -15.6), by(588, -15.8), by(588, -9.4)], surface: 'worn' },
  // south side up to the ribbed house and the pink one: dusty strip where two-wheelers stand, level with the road
  { p: [...row(502, 662, 11.6, 10), ...row(662, 502, 15.6, 10)], surface: 'worn' },
  // concrete forecourt of the juice shop, level with the road, and the mouth of Bridge Road before the petrol station (e 652.1, heading 75)
  { p: [...row(641, 663, -7.6), [664.8, -271.6], [661, -266.6], by(644.6, -14.2), by(640, -14)], surface: 'concrete' }, { p: [...row(664, 700, -7.6), [699.6, -258.6], [675, -251], [668, -262]], surface: 'concrete' },
  // tarred apron of the glass corner house, about 6 m from the road to the shop fronts, and the paved one of the wide house with the arch on the south side, about 12 m deep
  { p: [...row(709, 757, -7.8), [764.4, -253.4], [772.4, -246], [776, -236], [770, -238], [762, -243], [750, -248], [733, -253], [722, -255.6], [712, -258]], surface: 'worn' }, { p: [...row(662, 700, 9.8), by(700, 22.6), by(662, 22.6)], surface: 'cobble' },
  // second petrol station; then grey paving stones in one level with the road, 6 to 7 m wide (e 720.6, heading 80)
  { p: [...row(705, 728, 9.8), by(728, 27), by(706, 27)], surface: 'concrete' }, { p: [...row(728, 750, 9.8), [750, -285.4], [737.4, -284], by(728, 18)], surface: 'cobble' },
  // apron of the curved house on the corner, grey concrete with worn red paving and earth (heading 215 to 235)
  { p: [by(750, 9.8), [759, -279], [765.4, -287], [767.6, -294], [767, -304], [762, -303], [762, -288], [750, -285]], surface: 'cobble' },
  { p: [[781.4, -290.6], at('kankanadi', 40, 9), at('kankanadi', 40, 14), [781.8, -294.8]], surface: 'cobble' },
  // earth under the big trees at the mouth of the small road
  { p: rowOn('south', 32, 58, 2.6, 9).concat(rowOn('south', 58, 32, 5.4, 9)), surface: 'worn' },
];
