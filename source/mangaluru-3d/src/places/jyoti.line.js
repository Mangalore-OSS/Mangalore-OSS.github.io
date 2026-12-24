// The line of Light House Hill Road from the hill down to Jyoti Circle: [e, n, height], west to east. A file of its own without imports, because the campus of St Aloysius reads it too: its ground ends beside this street.
// Where the numbers come from: src/data/sources.js, `jyoti`; heights are Street View camera altitudes less 41 m (May 2025), whole metres.
export const HILL1 = [[88, -477, 32], [101, -473.4, 31], [122, -467.9, 30.1], [141.2, -462.2, 29], [170.7, -453.4, 28], [208.5, -438.8, 26], [246.1, -422.7, 25], [274.7, -410.9, 24], [287.2, -406.4, 23.3]];
export const HILL2 = [[287.2, -409.2, 23.3], [300, -403.4, 22.6], [313.6, -397.3, 22], [327, -391.4, 21.6], [331.4, -389.4, 21.5]];
export const HILL3 = [[331.4, -389.4, 21.5], [340, -385.4, 21.2], [351, -380.2, 21], [361, -376.2, 20.9], [373, -369, 20.8], [384, -361, 20.8]];
/** Balmatta Road going down from the circle to the south-west, written from its lower end so that `beside` can read it: north-west, the hill side, is to the left. Heights: Street View cameras of June 2025 at e 353, 325, 312 and 291 (60, 58, 57 and 56 m, less 41). */
export const DOWN = [[284, -466, 14.9], [297, -453, 15.5], [309, -441, 16.1], [322, -427, 17], [335, -413.6, 17.9], [348.4, -400.6, 18.8], [364, -384.4, 19.9], [372, -375, 20.4], [384, -361, 20.8]];
/** Point beside one of these lines: at east e, d metres to the right of it (left is negative), with the compass heading there. */
export const beside = (L, e, d = 0) => { let i = 1; while (i < L.length - 1 && L[i][0] < e) i++; const [a, b] = [L[i - 1], L[i]], t = (e - a[0]) / (b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [+(e + y * d).toFixed(2), +(a[1] + (b[1] - a[1]) * t - x * d).toFixed(2), Math.round(Math.atan2(x, y) * 180 / Math.PI)]; };
/** Is this spot in the street, its footpaths and the strip up to the walls on both sides? East of 122, where the drawing of the hill ends. */
export const inStreet = (e, n) => { if (e <= 122 || e > 288 || n < -490 || n > -390) return false; let d = 99; for (let i = 1; i < HILL1.length; i++) { const [a, b] = [HILL1[i - 1], HILL1[i]], u = b[0] - a[0], v = b[1] - a[1], k = Math.max(0, Math.min(1, ((e - a[0]) * u + (n - a[1]) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(a[0] + u * k - e, a[1] + v * k - n)); } return d < STREET; };
/** Half the width the street keeps free of campus ground, in metres. */
export const STREET = 10.6;
/** From the college gate into the yard of Arrupe Block, and the steps from there down to the Centenary Ground. The gate, the yard and the head of the steps are seen; the line between them and the foot of the steps are estimated. */
export const GATEWAY = [[234.6, -426, 25.1], [229.9, -419.5, 25.1], [222, -415.6, 24.2], [208, -418, 22.7], [200, -421, 22.6]];
export const STAIR = [[205.6, -416.6, 22.6], [217.6, -390.6, 13.55]];
