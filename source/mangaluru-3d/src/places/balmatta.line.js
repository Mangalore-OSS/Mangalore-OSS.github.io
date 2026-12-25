// The lines of Balmatta Road from the end of jyoti-e to Collector's Gate Circle, and of the arms that meet there. Pure numbers, no imports, so that records, houses, traffic and people all read the same ones.
// How the middle line was found: at four Street View cameras (survey/balmatta/b1-jyoti-collector.jsonl) the distance to the divider was read, which gives the middle of the divider at e 513.8, 589.5, 653.5 and 719.5 (good to about 0.5 m);
// between them it follows the open map, which lies up to 5 m further south-west there. The nose of the divider at the circle stands 9 m left of the camera at (773.4, -274.7). Heights: camera altitude less 41 m, whole metres, so good to about 1 m.
/** Middle of the divider, west to east. The last point is the middle of the open circle, where every arm begins. */
export const LINE = [[500, -326, 21.1], [506.5, -322.7, 21.05], [513.8, -319.1, 21.05], [524, -316.2, 21.15], [540, -312.2, 21.35], [566, -305.7, 21.75], [589.5, -299.8, 22.1], [621, -293.6, 22.55], [653.5, -287.8, 23], [680, -281.2, 23.2], [700, -275.4, 23.35], [719.5, -271.2, 23.6], [731.5, -268.4, 23.9], [744, -266, 24.3], [757, -264.6, 24.7], [764, -264.4, 24.85], [771, -265.6, 24.95]];
export const MID = LINE.at(-1);
/** The arms from the middle of the circle or from the north carriageway outward. Open map, moved by 1 to 3 m so that it fits the cameras; heights estimated (the picture says: Kankanadi slightly downhill, ground rising beside the road to Kadri). */
export const ARMS = {
  kankanadi: [MID, [779, -271.6, 24.9], [789.4, -278.4, 24.7], [803, -284.2, 24.45], [822, -290.6, 24.1], [845, -297.6, 23.7], [868, -305.4, 23.3], [884, -313, 23]],
  kadri: [MID, [777, -260.4, 25], [784, -253.4, 25.05], [794, -246.8, 25.1], [810, -239.4, 25.2], [836, -228.4, 25.4], [860, -217.8, 25.6], [880, -208.8, 25.7]],
  south: [MID, [771.6, -280, 24.8], [771, -294, 24.5], [768.4, -314, 24], [764.6, -334, 23.5], [757, -360, 22.9]],
  arya: [[704.2, -270.4, 23.4], [702.6, -263, 23.45], [703.6, -255.6, 23.5], [708, -245.4, 23.6], [715, -230.4, 23.8], [721.2, -216.4, 24], [727.4, -196, 24.2], [730.4, -164, 24.4]],
  bridge: [[688, -274.6, 23.25], [675.6, -267, 23.15], [661.6, -259.6, 23], [642, -252, 22.8], [622, -244.6, 22.5], [595.6, -235, 22.1], [566, -226.6, 21.6]],
};
const seg = (L, i) => { const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a, b, l, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const out = (a, x, y, s, d) => [+(a[0] + x * s + y * d).toFixed(2), +(a[1] + y * s - x * d).toFixed(2)];
/** A spot beside Balmatta Road: at easting e on the middle of the divider, d metres to the right of it (south; north is negative). */
export const by = (e, d = 0) => { let i = 1; while (i < LINE.length - 1 && LINE[i][0] < e) i++; const [a, , , x, y] = seg(LINE, i); return out(a, x, y, (e - a[0]) / x, d); };
/** Compass heading of the road there. */
export const way = (e) => { let i = 1; while (i < LINE.length - 1 && LINE[i][0] < e) i++; const [, , , x, y] = seg(LINE, i); return Math.round(Math.atan2(x, y) * 180 / Math.PI); };
/** Metres along Balmatta Road from e 500 to easting e. */
export const run = (e, from = 500) => { let s = 0; for (let i = 1; i < LINE.length; i++) { const [a, b, l, x] = seg(LINE, i), u = Math.max(a[0], from), v = Math.min(b[0], e); if (v > u) s += (v - u) / x; void l; } return +s.toFixed(1); };
/** A spot beside an arm: s metres from its start, d metres to the right going outward. Third number: heading. */
export const arm = (id, s, d = 0) => { const L = ARMS[id]; let i = 1; for (; i < L.length - 1; i++) { const l = seg(L, i)[2]; if (s <= l) break; s -= l; } const [a, , , x, y] = seg(L, i); return [...out(a, x, y, s, d), Math.round(Math.atan2(x, y) * 180 / Math.PI)]; };
export const at = (id, s, d) => arm(id, s, d).slice(0, 2);
/** A row of spots at the same distance beside the road, or beside an arm. */
export const row = (e0, e1, d, step = 8) => { const o = [], n = Math.max(1, Math.round(Math.abs(e1 - e0) / step)); for (let i = 0; i <= n; i++) o.push(by(e0 + (e1 - e0) * i / n, d)); return o; };
export const rowOn = (id, s0, s1, d, step = 7) => { const o = [], n = Math.max(1, Math.round(Math.abs(s1 - s0) / step)); for (let i = 0; i <= n; i++) o.push(at(id, s0 + (s1 - s0) * i / n, d)); return o; };
/** Half widths from the middle of the divider to the edge of the carriageway. North: 7.8 m measured at e 588.5; south: about 9.5 m at e 514.7, 10 m at e 720.6. */
export const NORTH = 8.1, SOUTH = 10.2;
/** Metres from the middle of the circle to the barricades on each arm: 40 m of each arm beyond the edge of the open sheet. */
export const SHUT = { kankanadi: 58, kadri: 58, south: 52, arya: 46, bridge: 52 };
