// The lanes of State Bank as plain numbers for src/traffic.js: the one-way loop round the maidan (statebank.maidan.traffic.js), Service Bus Stand Road, the buses of the stand, the arm west of Rao and Rao Circle and the road going south at Hamilton Circle. How src/traffic.js takes them in: docs/STATEBANK-LOOK-stand.md.
// Seen: the loop and its direction (Street View May 2025, film of 13 August 2026); buses drive out between the two rain trees into Bunder Road (S2 heading 180; the film at 4:38); a way in for buses beside the water tank (film of 12 September 2026); buses come out of the south end of Service Bus Stand Road (L3 heading 285, May 2025).
// NOT SETTLED: whether Service Bus Stand Road runs one way only. Here it runs south, after the newest picture; the arrow of the map and January 2023 say north.
// Estimated: every line to about 1 m, how many drive where, both streets in the west and south beyond their first metres, and that they carry traffic both ways.
import { LOOP } from './statebank.maidan.traffic.js';
import { tel } from './statebank.maidan.data.js';
import { BUSLANES } from './statebank.stand.data.js';

/** The loop, only the turn between the islands of the maidan junction a little wider: a bus 10.4 m long passes them with 0.6 m to spare. */
const LINE = (() => { const a = LOOP.findIndex((p) => p[0] === -650.2 && p[1] === -1654.6), b = LOOP.findIndex((p) => p[0] === -662.6 && p[1] === -1661.8); return a < 0 || b < 0 ? LOOP : [...LOOP.slice(0, a), [-649.7, -1652.9], [-654.4, -1660.2], [-658.4, -1662], [-665.5, -1660.6], ...LOOP.slice(b + 2)]; })();
const cut = (a, b) => { const i = (q) => LINE.reduce((k, p, j) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(LINE[k][0] - q[0], LINE[k][1] - q[1]) ? j : k), 0); return LINE.slice(i(a), i(b) + 1); }, END = LINE[LINE.length - 1], START = LINE[0], SEAM = [-771.8, -1292.3];
/** Pieces of the loop: down Maidan Road and along Telecom House Road; from Hamilton Circle to 4th Cross Road before the junction; from the end of the junction to the clock tower. */
const FIRST = cut(START, tel(34, 0)), RING = cut([-874, -1602.8], [-920, -1386.4]), JUNCTION = cut([-921, -1368], [-893, -1328.4]), BUNDER = cut([-869.5, -1323], END), ON = [...FIRST, ...cut(tel(34, 0), tel(8, 0)).slice(1), ...cut([-862, -1603.6], [-862, -1603.6]), ...RING]; // ON: from the clock tower all the way round to 4th Cross Road
/** Past the north side of the island into Bunder Road, and back out to the west, on the left. */
const FROM_WEST = [[-1050, -1314], [-1020, -1317], [-990, -1320], [-966.6, -1322.4], [-944.8, -1324.6], [-930, -1325.8], [-917, -1326], [-904, -1325.6], [-890, -1324.4]], TO_WEST = [[-921.4, -1366], [-922.2, -1356], [-924.8, -1346.6], [-930.4, -1339], [-938, -1334.6], [-948, -1332.4], [-966.6, -1330], [-990, -1327.4], [-1020, -1324.4], [-1050, -1321.4]];
/** Out of Bunder Road beside the water tank, up Service Bus Stand Road. */
const TANK = [[-850, -1319.4], [-836, -1315.8], [-822, -1312], [-813.6, -1310.8], [-807.6, -1312.8], [-803.6, -1318.6], [-801.8, -1326], [-801.2, -1334], [-801.2, -1350], [-798.4, -1374.7]], UP = [[-795.2, -1412], [-793, -1444]];
const l = (i, n, off = 0) => { const { a, b } = BUSLANES[i], t = (a[1] - n) / (a[1] - b[1]); return [+(a[0] + (b[0] - a[0]) * t + off).toFixed(1), n]; };
/** Through a lane of the stand to the north, off = metres east of its middle. */
const through = (i, off, W) => [[-795.4, -1450], [-798.4, -1456.6], [-805, -1459.8], [W + 14, -1461.4], [W + 8, -1461], [W + 3.4, -1458.4], [W + 0.6, -1453.6], l(i, -1448, off * 0.4), l(i, -1438, off), l(i, -1420, off), l(i, -1400, off), l(i, -1380, off), l(i, -1368, off * 0.7)];
const LEAVE = [[-867, -1346.6], [-873.4, -1343], [-877, -1337], [-877, -1330.6], [-872.6, -1325.4], [-865.4, -1322.8]];
const FROM_SOUTH = [[-930, -1727.8], [-900, -1727.8], [-874, -1727.6], [-864.6, -1725.4], [-860, -1718], [-859.6, -1652], [-859.4, -1626], [-860.4, -1613], [-866.4, -1605.6]], TO_SOUTH = [tel(20, 0).slice(0, 2), [-845.6, -1606], [-851, -1610.4], [-853.4, -1618], [-854, -1630], [-854.2, -1652], [-853.8, -1717], [-850, -1725], [-841, -1727.6], [-815, -1727.8], [-780, -1727.8]];
/** Since Maidan Road was opened every lane begins and ends out of sight, beyond the barricades: the loop has its seam on Bunder Road west of them, whoever comes in from the west and the buses that leave the stand turn at the clock tower into Maidan Road and drive on round the ground, and the way from the south leaves to the west. Before, five of them came and went at the corner by the clock tower. Estimated: who turns off where; the way up to Hampankatta is that of the clock tower's own lanes. */
export const WAYS = {
  sbloop: [...cut(SEAM, END), ...cut(START, [-800, -1303.6])],
  sbservice: [...FROM_WEST, ...cut([-869.5, -1323], [-869.5, -1323]), ...TANK, ...UP, [-791.6, -1470], [-788.9, -1500], [-788.6, -1512], [-788.9, -1530.7], [-789.1, -1566], [-789.1, -1590], /* between the old barricades that stand in the mouth (s17) */ [-789.4, -1597.5], [-793.4, -1603.2], [-801, -1605.6], [-810, -1605.9], ...cut(tel(34, 0), tel(8, 0)), ...cut([-862, -1603.6], [-862, -1603.6]), ...RING, ...TO_WEST],
  sbbus2: [...FROM_WEST, ...cut([-869.5, -1323], [-869.5, -1323]), ...TANK, ...UP, ...through(1, 3.3, -837.4), [-841.4, -1358], [-841.9, -1352], [-846, -1346.4], [-854.6, -1345.4], ...LEAVE, ...BUNDER.slice(1), ...ON, ...TO_WEST],
  sbbus3: [...FROM_WEST, ...cut([-869.5, -1323], [-869.5, -1323]), ...TANK, ...UP, ...through(2, 0, -823.6), [-828.4, -1358], [-828.8, -1351], [-833, -1344.4], [-842, -1343.6], [-854.6, -1345], ...LEAVE, ...BUNDER.slice(1), ...ON, ...TO_WEST],
  sbup: [...FROM_SOUTH, ...RING, ...TO_WEST],
  sbdown: [...FROM_WEST, ...BUNDER, ...FIRST, ...TO_SOUTH],
};
/** Which kinds: 'bus' only buses, 'mix' everybody, 'small' everybody but buses. share = of the vehicles of this part of the city, by eye: four lanes of slow traffic on 4th Cross Road (L5), buses at every kerb. */
export const SHARE = { sbloop: ['mix', 42], sbservice: ['mix', 10], sbup: ['small', 10], sbdown: ['small', 16], sbbus2: ['bus', 11], sbbus3: ['bus', 8] };
/** Where buses halt: at the free kerb of the second lane, before the mouth of the third, and at the kerbs of Maidan Road and Telecom House Road is no room beside the standing ones. */
export const HALTS = [['sbbus2', l(1, -1424, 3.3)], ['sbbus2', l(1, -1386, 3.3)], ['sbbus3', l(2, -1366)]];
/** Who waits for whom, in the form of GIVE in src/traffic.js. */
export const YIELD = [
  ...['sbservice', 'sbbus2', 'sbbus3', 'sbdown'].map((P) => ({ P, with: ['sbloop'], at: [-884, -1325], r: 16 })), // out of the west into Bunder Road
  ...['sbbus2', 'sbbus3'].map((P) => ({ P, with: ['sbloop', 'sbdown', 'sbservice'], at: [-868, -1323.4], r: 11 })), // out of the stand
  { P: 'sbservice', with: ['sbloop', 'sbdown', 'sbbus2', 'sbbus3'], at: [-803, -1604.6], r: 11 }, { P: 'sbup', with: ['sbloop', 'sbservice', 'sbbus2', 'sbbus3'], at: [-868, -1603.6], r: 9 },
];
