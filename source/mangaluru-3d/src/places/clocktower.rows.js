// Rows of parked two-wheelers in the roads west of the clock tower, by the front they stand before. Drawn by statebank.market.rows.js together with those of Market Road.
// Seen in the pictures of May 2025 that lie beside our own views (looked at on 24 December 2026): c6 (-685.6, -1153.3), c12 (-682, -1173.4), c14 (-677.7, -1194.1), all heading 78; links: src/data/sources.js, `clocktower`.
// Before the long house a closed row, noses to the kerb, 8 to 10 on 12 m; before the jeweller and the red frame a looser one. ESTIMATED: which is a scooter and which a motorcycle, how far each leans out of line.
const die = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** From p to q (the front, its road side on the right hand of p → q); [from, to, metres before the front, step]. */
const row = (p, q, list, seed) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], o = [u[1], -u[0]], inward = Math.atan2(-o[0], -o[1]) * 180 / Math.PI; return list.flatMap(([a, b, z, step = 0.92, turn = 0], j) => { const out = []; for (let s = a, i = 0; s < b; i++, s += step * (0.86 + die(i, seed + j) * 0.3) + (die(i, seed + j + 9) < 0.06 ? 0.8 : 0)) { const d = z + (die(i, seed + j + 20) - 0.5) * 0.4; out.push([die(i, seed + j + 30) < 0.55 ? 'scooter' : 'bike', +(p[0] + u[0] * s + o[0] * d).toFixed(2), +(p[1] + u[1] * s + o[1] * d).toFixed(2), Math.round(inward + turn + (die(i, seed + j + 40) - 0.5) * 24 + (die(i, seed + j + 50) < 0.1 ? 180 : 0) + 360) % 360]); } return out; }); };
/** Close rows before the corner shops: jeweller, cream house, burnt house (May 2025, (-534.8, -1158.4) heading 330 and (-498.2, -1132.4) heading 300). */
export const NWPARKED = [...row([-539.6, -1127.9], [-529, -1122.7], [[0.3, 11.2, 3.1, 0.86]], 15), ...row([-529, -1122.4], [-517.2, -1114.7], [[0.8, 6.2, 3.2, 0.9], [8, 13.4, 3.2, 0.95]], 17), ...row([-549.6, -1132.7], [-539.6, -1127.9], [[1.2, 9.4, 3.3, 0.9]], 19), ...row([-515.7, -1114.2], [-508, -1108.8], [[0.6, 4.2, 3.1, 0.95]], 21), ...row([-571.9, -1146.2], [-564.8, -1138], [[1, 5.4, 3.5, 1]], 23)];
export const PARKED = [
  ...row([-680, -1132.9], [-669.1, -1192.5], [[0.8, 14.6, 3.1], [15.6, 29, 3.1], [30.2, 47.8, 3.1], [49, 56.6, 3.1]], 1),
  ...row([-669.1, -1192.5], [-666.3, -1202.5], [[2.7, 9.6, 3, 1.05]], 7),
  ...row([-599.9, -1162.6], [-591.1, -1156.8], [[2.6, 8, 5.2, 1.7, 20]], 11), // before the house of silks two or three stand loose (c13, heading 330)
];
