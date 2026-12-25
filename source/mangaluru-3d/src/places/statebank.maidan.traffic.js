// The way of the traffic round the maidan. The loop is one-way, clockwise seen from above: clock tower, south on Maidan Road, west on Telecom House Road, round Hamilton Circle, north on 4th Cross Road, back on Bunder Road
// (seen on the drive in survey/statebank/s10-loop.jsonl, video 8aMPXtRXYDY of 13 August 2026). How many drive there is ESTIMATED; at the junction 'two private buses and a scooter: busy' (s18).
// Pure numbers. src/traffic.js makes a path 'maidan' of it (text for that in docs/STATEBANK-LOOK-maidan.md). It begins and ends by the clock tower's corner on Bunder Road, away from the maidan.
import { by, tel } from './statebank.maidan.data.js';

const down = [-1243, -1259, -1275, -1290, -1308, -1326, -1345, -1365, -1385, -1405, -1430, -1452, -1475, -1492, -1509, -1525, -1541, -1556, -1571, -1586, -1602, -1616].map((n) => by(n, n > -1290 ? -0.4 : 0));
/** Between the north-west and the north-east island into the open middle, round the sharp corner of the north-west one, and out to the west. */
const junction = [[-643.6, -1629], [-646, -1638], [-648.6, -1647], [-650.2, -1654.6], [-652.6, -1661.4], [-657.2, -1664.4], [-662.6, -1661.8], [-669.4, -1656.6]];
const west = [186, 174, 160, 146, 132, 118, 104, 90, 76, 62, 48, 34, 20, 8].map((s) => tel(s, 0).slice(0, 2));
/** Left round the island of Hamilton Circle: south and west of it, then north. */
const circle = [[-862, -1603.6], [-874, -1602.8], [-886, -1600], [-896, -1595], [-903, -1587], [-906, -1576], [-903.6, -1565.6], [-898, -1555], [-894, -1543], [-893.6, -1530], [-896, -1512]];
const north = [[-898.7, -1495.6], [-904.9, -1473.8], [-910.4, -1450.5], [-914.8, -1434], [-918.4, -1415.5], [-920, -1386.4], [-921, -1368], [-919.6, -1352], [-914, -1340], [-904, -1332.6], [-893, -1328.4], [-869.5, -1323], [-829.8, -1314.7], [-800, -1303.6], [-771.8, -1292.3], [-753.5, -1282.7], [-736.5, -1274.5], [-718.3, -1265.1], [-700.7, -1254.1], [-683.7, -1242.8], [-665.4, -1230.8], [-647.4, -1219.1], [-631.4, -1208.8], [-614.8, -1197], [-597.6, -1185]];
/** Points [e, n] in the direction of driving; Path of src/traffic.js smooths and measures them. */
export const LOOP = [[-588.4, -1178.9], [-576, -1170.4], [-564, -1163.6], [-550, -1160], [-538, -1159.6], [-529.6, -1163], [-525.4, -1170], [-524, -1180], [-525.6, -1196], [-529.4, -1216], [-535, -1234], ...down, ...junction, ...west, ...circle, ...north];
