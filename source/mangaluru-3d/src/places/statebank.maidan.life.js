// Who waits, talks, plays and walks round the maidan: at the bus stops, the rickshaw stand, the shops of the corner house, on the footpaths, on the ground and at Hamilton Circle. For computers.
// Bodies, clothes and walking: src/people, the same crowd as in the other streets, made the first time somebody comes near. Lines of survey/statebank/s14, s16 and s18: people waiting under the long shelter and by the mast trees, people playing on the ground,
// drivers at the stand. How many, where each one stands and what they wear is ESTIMATED; most women wear churidars.
// One line in src/main.js calls it once a picture: maidanLife({ scene, height, camera, bg, traffic: () => fleet?.T }).
import * as THREE from 'three';
import { crowdSteps } from '../people/crowd.js';
import { Crossing } from '../people/cross.js';
import { by, tel, HALF, ISLES, GAMES, INSIDE, LEVEL } from './statebank.maidan.data.js';

const deg = Math.PI / 180, WALK = HALF + 2, inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** The point beside Telecom House Road without its heading. */ const T = (s, d) => tel(s, d).slice(0, 2);

function spots() {
  const r = rand(8123), S = []; for (let i = 0; i < 9; i++) r(); let knots = 0; const pick = (L) => L[Math.floor(r() * L.length)];
  const who = () => { const x = r(), group = x < 0.28 ? 'teen' : x < 0.42 ? 'older' : undefined, g = group ? { group } : {}; return r() < 0.52 ? { sex: 'f', outfit: pick(['churidar', 'churidar', 'churidar', 'churidar', 'kurti', 'kurti', 'casual', 'office']), ...(r() < 0.6 ? { bag: pick(['sling', 'handbag']) } : {}), ...g } : { sex: 'm', outfit: pick(['shirt', 'shirt', 'shirt', 'casual', 'casual', 'office', 'college', 'mundu']), ...g }; };
  const put = ([e, n], h, pose, opts = who(), more = {}) => S.push({ e, n, h: h === undefined ? undefined : (h + (r() - 0.5) * 34) * deg, pose, opts, ...more });
  /** Some who stand together and talk. */
  const knot = ([e, n], m, opts, R = 0.62) => { const group = 'm' + ++knots, t = r() * 6.283; for (let i = 0; i < m; i++) { const a = t + i / m * 6.283 + r() * 0.3; S.push({ e: e + Math.cos(a) * R, n: n + Math.sin(a) * R, pose: pick(['talk', 'talk', 'stand', 'phone']), group, opts: opts ? { ...opts } : who() }); } };
  const driver = { role: 'auto' }, POSE = ['stand', 'stand', 'stand', 'phone', 'phone', 'talk', 'call'];
  /** A bus stop along Maidan Road: some on the bench, most in front, uneven, looking up the road for the bus. */
  const stop = (n0, n1, m) => { for (let i = 0; i < m; i++) { const n = n0 + (n1 - n0) * (i + 0.2 + r() * 0.6) / m; put(by(n, -(HALF + 0.75 + r() * 3.4)), r() < 0.7 ? 330 : 270, pick(POSE), who(), { shelter: true }); } if (m > 3) knot(by(n1 - 1.8, -HALF - 1.8), 2); };
stop(-1465, -1470, 2); stop(-1488.6, -1495.4, 4); stop(-1519, -1528, 2); stop(-1544, -1551.6, 3); // the four shelters (sbmstop2 to sbmstop5)
  // corner by the clock tower (heading 106 at n -1249.8): someone sits at the foot of the brick-red house beside flower pots, two or three walk past it, some stand by the stalls of the side street and by the bikes under the blue hoarding
  put([-526.7, -1251.6], 286, 'squat', { sex: 'f', outfit: 'churidar', group: 'older', bag: null }); put([-527.3, -1249.2], 200, 'stand', { sex: 'm', outfit: 'shirt' }); for (const [e, n, h] of [[-522, -1257, 160], [-519.6, -1258, 200], [-516.4, -1259.4, 170], [-513, -1261, 150], [-524.6, -1269.2, 330], [-528.8, -1269.6, 10], [-531.6, -1271.4, 340], [-521.6, -1269, 300]]) put([e, n], h, pick(POSE)); knot([-518, -1258.8], 3);
  for (const n of [-1280.4, -1286, -1291, -1293.2, -1296]) put(by(n, -(HALF + 0.9 + r() * 1.6)), 310, pick(POSE)); knot(by(-1282, -HALF - 1.9), 3, driver);
  // across the road by the rail (heading 286): one man at the kerb, estimated; one stands between the lorries by the way in to the pitch (heading 286 at n -1328.8)
  put(by(-1262, HALF + 1.6), 90, 'phone', { sex: 'm', outfit: 'shirt' }); put(by(-1331.6, HALF + 0.6), 120, 'stand', { sex: 'm', outfit: 'shirt' });
  for (const n of [-1354, -1374.6, -1391, -1404, -1417]) { put(by(n, -(HALF + 0.8 + r() * 1.4)), 286 + (r() - 0.5) * 120, pick(POSE)); if (r() < 0.3) put(by(n - 0.8, -(HALF + 1.1 + r())), 286, pick(POSE)); }
  for (const n of [-1346, -1380, -1396, -1407, -1424, -1477, -1500]) { put(by(n, HALF + 0.7 + r() * 1.2), 106 + (r() - 0.5) * 140, pick(POSE)); if (r() < 0.4) knot(by(n - 2.4, HALF + 1.7), 2); }
  // conductors and drivers beside their buses, on the footpath
  for (const [n, d] of [[-1353, 1], [-1376, 1], [-1399, 1], [-1364, -1], [-1392, -1]]) put(by(n, d * (HALF + 0.55)), d > 0 ? 106 : 286, pick(['talk', 'stand', 'phone']), { role: 'conductor' });
  // the long shelter of the junction: two rows, and those who left it to look for the bus
  for (let i = 0; i < 15; i++) put([-634.5 - i * 0.036 + r() * 1.7, -1621.2 - i * 1.4 - r() * 0.5], 268, pick(POSE), who(), { shelter: true }); for (let i = 0; i < 6; i++) put([-629.6 - r() * 1.4, -1622.4 - i * 3.3], 265, pick(['stand', 'phone', 'talk']), who(), { shelter: true }); knot([-636.2, -1646], 3); knot([-634.4, -1643.6], 2);
  // rickshaw stand by the big old tree: drivers in the shade, two sitting on the ring of stones
  knot([-627.4, -1650.6], 3, driver); knot([-624.6, -1657.4], 3, driver); put([-628, -1655.6], 250, 'phone', driver); put([-626, -1661.6], 270, 'squat', driver); put([-624.9, -1661.4], 300, 'squat', driver); put([-627.9, -1669.4], 240, 'stand', driver);
  // shops of the corner house, the mouth of the paved yard, by the scooters and the police-green arch
  for (const [e, n, h] of [[-634.5, -1689.7, 200], [-638.6, -1688.6, 170], [-643.6, -1688.8, 180], [-647.9, -1690, 160], [-652, -1693.4, 110], [-654.6, -1698.2, 100]]) put([e, n], h, pick(['stand', 'phone', 'talk'])); knot([-641, -1687.9], 3); knot([-656.9, -1700.6], 2); knot([-672.8, -1668.4], 3); knot([-675.8, -1674.8], 2); put([-677.2, -1664.4], 70, 'phone');
  for (const q of [165, 161.4, 157]) put(T(q, 9.3 + r()), 30, pick(['phone', 'stand']), driver); knot(T(168.6, 10.1), 3, { sex: 'm', outfit: 'shirt' }); knot(T(181, 10), 2); knot(T(137.4, 10.2), 3); put(T(121, 10.4), 20, 'stand', { sex: 'm', outfit: 'shirt' });
  // north side, by the buses under the rain trees
  for (const q of [84, 87, 91, 97, 101, 114, 118, 121, 127, 131]) put(T(q, -(9.3 + r() * 1.3)), 205 + (r() - 0.5) * 100, pick(POSE)); knot(T(104.6, -10.1), 3); knot(T(133.8, -10), 2);
  // west end: rickshaws, the way to the church, Hamilton Circle with the shops of the long house
  put(T(41.6, 9.4), 10, 'phone', driver); knot(T(50, 9.9), 2, driver); knot(T(47, -10), 3); put(T(53, -9.7), 190, 'stand'); put(T(25, -9.8), 200, 'phone');
  for (let i = 0; i < 16; i++) put([-920.4 - i * 0.4 - 0.5 + r(), -1589 - i * 2.9 + r()], 90 + r() * 170, pick(['stand', 'talk', 'phone', 'stand'])); knot([-922.6, -1597.4], 3); knot([-925, -1611], 4); for (let i = 0; i < 9; i++) put([-873 - i * 5 + r() * 2, -1620.6 - i * 0.85], 180 + r() * 180, pick(['stand', 'phone', 'talk'])); knot([-886.4, -1620.6], 3, driver); knot([-907, -1622.4], 2);
  // on the ground: a cricket game on the bare earth, those who look on, some in the shade along the fence, players on the pitch, batsmen in the nets
  const play = { sex: 'm', outfit: 'casual', group: 'teen', bag: null }; 
  for (const [e, n, h] of GAMES) { const a = h * deg, at = (x, y) => [e + Math.sin(a) * x + Math.cos(a) * y, n + Math.cos(a) * x - Math.sin(a) * y]; for (const [x, y, t] of [[9.4, 0.7, 180], [-9.2, 1.2, 0], [12.6, 0.1, 180], [-11.4, -1.7, 0], [-14, 0.4, 0], [4, 17, 260], [-6, 21, 300], [12, -16, 110], [-10, -19, 70], [24, 8, 190], [27, -9, 170], [-24, 12, 350], [2, -26, 90]]) put(at(x + (r() - 0.5) * 2, y + (r() - 0.5) * 1.2 * (Math.abs(y) > 3)), h + t, 'stand', play); knot(at(-14, 12), 4, play, 0.9); }
  for (const [e, n] of [[-742, -1530], [-706, -1580], [-650, -1528], [-650, -1500], [-690, -1590], [-752, -1566], [-722, -1476], [-676, -1444], [-640, -1452]]) knot([e, n], 2 + Math.floor(r() * 3), play, 0.9); for (const [e, n, h] of [[-648, -1352, 200], [-640, -1372, 330], [-660, -1366, 90], [-655, -1390, 20], [-672, -1344, 160], [-630, -1350, 260], [-668, -1394, 40], [-646, -1332, 190], [-676, -1378, 100], [-634, -1402, 330]]) put([e, n], h, 'stand', play);
  put([-689, -1605], 180, 'stand', play); put([-684.6, -1615], 0, 'stand', play); knot([-696, -1600], 3, play);
  return S;
}
const isle = Object.values(ISLES), blocked = (e, n) => isle.some((p) => inPoly(p, e, n));
/** Lines of walkers: along the footpaths, over the zebras, across the ground. */
function walks(T0) {
  /** From a to b over the road and back; half = from the middle of the way to the kerb. */
  const over = (a, b, count, half) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), de = (b[0] - a[0]) / L, dn = (b[1] - a[1]) / L; return { pts: [a, b], count, width: 1.4, speed: 1.3, ...(T0 ? { cross: new Crossing(T0, (m) => ({ e: a[0] + de * m, n: a[1] + dn * m, de, dn }), L / 2 - half, L / 2 + half, false) } : {}) }; };
  const run = (d, ...N) => N.map((n) => by(n, d)), along = (d, ...Q) => Q.map((q) => T(q, d));
  return [
    { pts: run(WALK, -1244, -1270, -1300, -1318), count: 8, width: 1.4 }, { pts: run(WALK, -1332, -1360, -1390, -1420, -1450, -1480, -1505), count: 20, width: 1.3 }, { pts: run(HALF + 3, -1510, -1540, -1570, -1588), count: 12, width: 1 },
    { pts: run(-WALK, -1282, -1296, -1318, -1340, -1370, -1400, -1430, -1452), count: 18, width: 1.3 }, { pts: run(-HALF - 3, -1452, -1480, -1500, -1530, -1560, -1590, -1612), count: 18, width: 1.1 },
    { pts: along(10, 14, 40, 57, 84, 108), count: 9, width: 1.2 }, { pts: along(10, 116, 140, 160, 186), count: 9, width: 1.1 }, { pts: along(-10, 80, 94, 110, 130, 152, 176, 188), count: 11, width: 1 }, { pts: along(-10, 15, 34, 55), count: 4, width: 1.1 },
    // over the zebras: Maidan Road at n -1553 and at the junction, Telecom House Road, the temple road
    over(by(-1553, WALK + 1.4), by(-1553, -WALK - 1.4), 6, HALF), over([-655, -1635.4], [-634.6, -1634.2], 6, 7.6), over(T(101.7, 11), T(101.7, -11), 4, 8.4), over(T(30.5, 11), T(30.5, -11), 4, 8.4), // these wait for a gap, and the traffic lets them over
    over(by(-1400, WALK), by(-1400, -WALK), 3, HALF), over(by(-1481, WALK), by(-1481, -WALK), 3, HALF), { pts: [[-671.4, -1686], [-662, -1688.6], [-652, -1691]], count: 4, width: 1.6 },
    // round the corners, along the shops, Hamilton Circle, the arms
    { pts: [[-636.6, -1688.2], [-645, -1687.6], [-651, -1691.8], [-655.4, -1698.8], [-661.6, -1718], [-671, -1750]], count: 7, width: 1 }, { pts: [[-673, -1684], [-673.4, -1697], [-679.4, -1712], [-697, -1770]], count: 6, width: 1.1 }, { pts: [[-919.4, -1587], [-923, -1611], [-927, -1637]], count: 7, width: 1.4 }, { pts: [[-868, -1620], [-893, -1624], [-920, -1629]], count: 6, width: 1.2 },
    { pts: [[-600, -1677], [-572, -1684], [-524, -1693]], count: 4, width: 1 }, { pts: [[-625.6, -1646], [-621.6, -1658], [-618, -1671], [-610, -1679.6]], count: 4, width: 1.2 },
    // across the red ground
    { pts: [[-640, -1500], [-676, -1530], [-712, -1560], [-722, -1592]], count: 5, width: 2 }, { pts: [[-628, -1446], [-660, -1470], [-700, -1494], [-752, -1512]], count: 4, width: 2 }, { pts: [[-676, -1560], [-664, -1530], [-700, -1546], [-716, -1524], [-700, -1580]], loop: true, count: 6, width: 3, speed: 1.9, opts: { sex: 'm', outfit: 'casual', group: 'teen' } },
    { pts: [[-650, -1346], [-634, -1362], [-650, -1392], [-676, -1382], [-666, -1348]], loop: true, count: 7, width: 5, speed: 2.1, opts: { sex: 'm', outfit: 'casual', group: 'teen' } },
  ];
}
/** o: {scene, height, camera, bg, traffic(): the Traffic of the streets (src/traffic.js), on(): is anybody wanted}. Returns what to call once a picture. */
export function maidanLife({ scene, height, camera, bg, traffic = () => null, on = () => true }) {
  let all = null, asked = false, last = 0; const root = new THREE.Group(); root.name = 'people maidan'; scene.add(root);
  return () => {
    const e = camera.position.x, n = -camera.position.z, d = Math.hypot(Math.max(-930 - e, 0, e + 510), Math.max(-1760 - n, 0, n + 1230)), now = performance.now(), dt = last ? Math.min(0.08, (now - last) / 1000) : 0; last = now; const T0 = traffic(); if (d < 200 && !asked && T0) { asked = true; bg.add('people maidan', (function* () { all = yield* crowdSteps(root, { seed: 818, height: (e, n) => (inPoly(INSIDE, e, n) ? LEVEL + 0.03 : height(e, n)), /* the earth and the turf of the ground lie on top of the terrain */ spots: spots(), walks: walks(T0), blocked, busy: (e, n) => { const near = (b, v) => { const x = e - b.e, y = n - b.n; return Math.abs(x) < 9 && Math.abs(y) < 9 && Math.abs(x * b.c + y * b.s) < b.l + 0.5 + v * 0.5 && Math.abs(x * b.s - y * b.c) < b.w + 0.35; }; return T0.cars.some((c) => !c.out && near(c.box, c.v)) || T0.guests.some((g) => !g.person && g.l > 0.6 && near(g, Math.abs(g.v || 0))); /* guests: what the visitor drives, and what was left standing */ }, others: () => (camera.position.y - height(camera.position.x, -camera.position.z) < 2.4 ? [{ e: camera.position.x, n: -camera.position.z }] : []), night: 0.5, near: 4, nearAt: 6, midAt: 28, far: 150 }); })()); }
    root.visible = d < 170 && on(); if (all && root.visible) all.update(dt, camera);
  };
}
