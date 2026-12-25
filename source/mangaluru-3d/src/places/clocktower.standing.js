// Vehicles that stand between Hampankatta and the clock tower: buses and lorries along the north-west shops, rickshaws in groups, scooters loosely on the earth.
// Lines s15 (general, E6 heading 310, J8 heading 300, J14 heading 215) and s16 (bus at the kerb, people getting in): that they stand there on every picture. How many, which kind and the exact place: ESTIMATED. No firm, route or number on any of them.
const LINE = [[-360, -946], [-372.1, -958], [-379.5, -964.8], [-402.2, -985.8], [-418.9, -1000.3], [-434, -1016.2], [-448, -1032], [-456.6, -1046.8], [-464.6, -1060.6], [-472, -1073.9], [-481.9, -1091.8], [-492.7, -1110.9], [-498.2, -1119.6]];
/** s metres from the upper end along the middle of the road, off metres to its right (north-west; minus: the side of the painted wall). Third number: compass degrees of the way to the tower. */
export const along = (s, off = 0) => { let i = 1, a = 0; for (;; i++) { const [p, q] = [LINE[i - 1], LINE[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (s <= a + l || i === LINE.length - 1) { const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], d = s - a; return [p[0] + u[0] * d + u[1] * off, p[1] + u[1] * d - u[0] * off, (Math.atan2(u[0], u[1]) * 180 / Math.PI + 360) % 360]; } a += l; } };
/** Pavement of the shops from s = 94 on (between 80 and 94 lies the mouth of GHS Road, clocktower.mouth.js): [s, kerb, inner edge], metres right of the middle. The road narrows from 14.6 m before the hotel to 9.6 m before the pink corner. Crossed from the bearings of the kerb in the pictures of May 2025 at (-442.3, -1035.5), (-466.2, -1077.2) and (-487.2, -1114.2), looked at on 24 December 2026, good to about 0.6 m; the inner edge lies at the fronts or 3 m behind the kerb. */
export const PAVE = [[94, 16.7, 19.8], [98, 14.9, 18], [102, 14, 17], [123, 14.6, 17.6], [140, 14, 17], [156, 13.3, 16.2], [166, 12.4, 15.4], [171.5, 11.8, 14.1], [177.6, 10.9, 13.9], [181, 10.4, 12.6], [186, 10, 11.4], [192, 9.6, 11.3], [202, 9.7, 11.3], [204, 9.75, 10.9], [211, 10.1, 12.3], [217, 10.4, 13.3], [224, 11, 14.8]];
const between = (s, j) => { if (s <= PAVE[0][0]) return PAVE[0][j]; for (let i = 1; i < PAVE.length; i++) if (s <= PAVE[i][0]) { const [a, b] = [PAVE[i - 1], PAVE[i]]; return a[j] + (b[j] - a[j]) * (s - a[0]) / (b[0] - a[0]); } return PAVE[PAVE.length - 1][j]; };
export const edge = (s) => between(s, 1), inner = (s) => between(s, 2);
/** Where one walks or stands on it: `off` was measured for the straight kerb at 12.2 m; here it becomes a place between kerb and fronts. */
export const walkAt = (s, off) => (s < 94 || off < 12.6 ? off : Math.min(inner(s) - 0.45, Math.max(edge(s) + 0.45, edge(s) + (off - 13.3) * (inner(s) - edge(s)) / 3.4)));
/** The pavement as two lines from s = a to b, the kerb and the fronts. */
export const paveLines = (a, b) => { const S = [a, ...PAVE.map((q) => q[0]).filter((s) => s > a + 1 && s < b - 1), b], f = (j) => S.map((s) => along(s, between(s, j)).slice(0, 2).map((v) => +v.toFixed(2))); return { a: f(1), b: f(2) }; };

/** On the side of the shops vehicles look up the road, towards Hampankatta. */
const up = (kind, s, off, turn = 0, o) => { const [e, n, h] = along(s, off); return [kind, e, n, (h + 180 + turn) % 360, ...(o ? [o] : [])]; }, W = ['#d9dad8', '#23262b', '#7a2b2b', '#30506f', '#c7c9c8', '#5b6167'];
/** Loose two-wheelers: not in line, not all the same way round. */
const loose = (s0, n, off, step = 1.5, seed = 0, wide = 0.05) => Array.from({ length: n }, (_, i) => { const q = (i * 37 + seed * 13) % 10; return up(q % 3 === 1 ? 'bike' : 'scooter', s0 + i * step + (q - 5) * 0.06, off + ((q * 7) % 10 - 5) * wide, 60 + (q * 41) % 74 - 30, { color: W[(i + seed) % 6] }); });
const LIT = { v: { lights: true } };
export const STANDING = [
  // buses at the kerb, one behind the other where people get in, lit inside after dark (s16, 14:20 and 14:55); a lorry always stands before the blue shop (J8)
  up('bus', 112, edge(112) - 1.6, 1.2, LIT), up('busRose', 124.5, edge(124) - 1.6, -1.6, LIT), up('bus', 158, edge(162) - 1.7, 3.4, LIT), up('truck', 172.5, edge(176) - 1.6, 5), up('busRose', 191.8, edge(195) - 1.6, 3, LIT) /* 5 m on: beside the goods and the post at 184 nobody got past on foot */, up('ace', 46, 11.25, 2, { color: '#d8d5cb' }), up('bus', 203.8, edge(200) - 1.6, -1, LIT),
  // groups of three to six rickshaws
  ...[43.5, 47.1, 50.6, 63.4, 69.2].map((s, i) => up('auto', s, 11.3 - (i % 2) * 0.25, (i * 5) % 7 - 3)) /* at most two before the pair of shops with the violet steps (s19, line 7) */, ...[0, 1, 2].map((i) => up('auto', 133.4 + i * 3.3, edge(136) - 1.2 + (i % 2) * 0.2, (i * 7) % 6 - 2)), ...[0, 1, 2, 3].map((i) => up('auto', 143.6 + i * 3.3, edge(149) - 1, (i * 3) % 5 - 2)),
  ...[[-545.8, -1143.4, 236], [-549.4, -1145.4, 230], [-543.4, -1139.4, 214]].map(([e, n, h]) => ['auto', e, n, h]),
  ...[[-571.1, -1156, 242], [-574.6, -1157.9, 238], [-577.4, -1159.6, 235]] /* on the road before the corner, not on the way of those who walk */.map(([e, n, h]) => ['auto', e, n, h]),
  // all wheels on the road, at least 0.15 m from the kerb: with one wheel on the footpath the others would hang in the air. Seven or so on the red earth before the low shops (E6), then small groups before shops
  ...loose(16, 6, 13.2, 1.7, 1, 0.13), ...loose(102.4, 3, edge(103) - 1.15, 0.95, 4), ...loose(98.6, 3, edge(100) - 1.15, 0.9, 7), ...loose(212.5, 6, edge(212) - 1.2, 0.9, 3),
  up('hatch', 38, 11.1, 3, { color: '#a83a32' }), ['hatch', ...(([e, n, h]) => [e, n, h])(along(86, -9.3)), { color: '#a83a32' }], ['scooter', ...along(91, -9.8).slice(0, 2), 170],
];
