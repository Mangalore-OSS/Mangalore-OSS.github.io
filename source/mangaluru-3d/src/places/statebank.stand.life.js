// Life at the State Bank bus stand, in the fish market and the covered lanes, at Rao Circle and along the west half of Bunder Road: who waits, sits, sells, buys, walks and crosses, and the goods on tables and stalls. For computers.
// Bodies and walking: src/people; goods: statebank.stand.goods.js. Made in small steps the first time somebody comes near, given back when they are far away.
// Seen: women seated behind the tables of the fish market (film of 29 August 2025, 9:20), rickshaws in a row at the south kerb (S1; film of 12 September 2026, 2:20), a bus shelter and a crossing (W14; film of 13 August 2026, 4:03). No line counts people:
//   how many there are, where each one stands, that conductors stand by the doors and what everybody wears is ESTIMATED; most women wear churidars.
// One line in src/main.js calls it once a picture: standLife({ scene, height, camera, bg, traffic: () => fleet?.T, grid: play3.grid, crowd: () => (Q.people ? 1 : 0) }).
import { crowdSteps } from '../people/crowd.js';
import { person } from '../people/index.js';
import { Crossing } from '../people/cross.js';
import { road } from '../route/roads.js';
import { Market } from './market.draw.js';
import { BAYS, BUSLANES, LANES, FISH } from './statebank.stand.data.js';
import { platforms, halls } from './statebank.stand.kit.js';
import { at as fourth, KERB } from './statebank.fourth.data.js';
import { fishrows, lanerows, rows } from './statebank.stand.goods.js';

const deg = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), NEAR = 130, FAR = 260, BOX = [-935, -700, -1505, -1270];
const rand = (seed) => { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 9; i++) r(); return r; };
/** Ground, platforms of the bus stand and floors of the fish market in one: height a person stands at. A step is walked up over half a metre. */
export function floors(height) {
  const P = platforms(), H = halls(), STEP = 0.5;
  const plat = (e, n) => { for (const p of P) { const [a] = p.top, b = p.top[p.top.length - 1], x = e - a[0], y = n - a[2], s = x * p.u[0] + y * p.u[1], z = x * -p.u[1] + y * p.u[0], L = Math.hypot(b[0] - a[0], b[2] - a[2]), out = Math.max(-s, s - L, Math.abs(z) - p.half); if (out > STEP) continue; let i = 1; while (i < p.top.length - 1 && Math.hypot(p.top[i][0] - a[0], p.top[i][2] - a[2]) < s) i++; const q = p.top[i - 1], w = p.top[i], l0 = Math.hypot(q[0] - a[0], q[2] - a[2]), l1 = Math.hypot(w[0] - a[0], w[2] - a[2]), t = clamp((s - l0) / (l1 - l0), 0, 1); return [q[1] + (w[1] - q[1]) * t, clamp(1 - out / STEP, 0, 1)]; } return null; };
  const hall = (e, n) => { const x = (e - FISH.a[0]) * H.u[0] + (n - FISH.a[1]) * H.u[1], z = (e - FISH.a[0]) * H.u[1] - (n - FISH.a[1]) * H.u[0], out = Math.max(-x, x - H.L, Math.abs(z) - H.H); if (out > STEP) return null; const q = clamp(x / H.w, 0, H.floor.length - 1e-6), i = Math.floor(q), f = q - i, h = H.floor; return [f < 0.06 && i ? h[i - 1] + (h[i] - h[i - 1]) * (0.5 + f / 0.12) : f > 0.94 && i < h.length - 1 ? h[i] + (h[i + 1] - h[i]) * (f - 0.94) / 0.12 : h[i], clamp(1 - out / STEP, 0, 1)]; };
  return (e, n) => { if (e < -887.5 || e > -780 || n > -1348 || n < -1458) return height(e, n); const q = plat(e, n) || hall(e, n); if (!q) return height(e, n); if (q[1] >= 1) return q[0]; const g = height(e, n); return g + (q[0] - g) * q[1]; };
}
/** Boxes nobody walks through: the buses that stand. */
const BUSES = BAYS.filter((b) => b.full).map((b) => ({ e: b.e, n: b.n, c: Math.sin(b.face * deg), s: Math.cos(b.face * deg) })), inBus = (e, n) => BUSES.some((b) => { const x = e - b.e, y = n - b.n; return Math.abs(x) < 7 && Math.abs(y) < 7 && Math.abs(x * b.c + y * b.s) < 5.4 && Math.abs(x * b.s - y * b.c) < 1.45; });

/** For ways under a roof: no walls to ask about, and nobody opens an umbrella there. */
const roofed = () => false;
function who(r, pick) { const x = r(), group = x < 0.3 ? 'teen' : x < 0.44 ? 'older' : undefined, g = group ? { group } : {}; return r() < 0.5 ? { sex: 'f', outfit: pick(['churidar', 'churidar', 'churidar', 'churidar', 'kurti', 'kurti', 'casual', 'office']), ...(r() < 0.6 ? { bag: pick(['sling', 'handbag']) } : {}), ...g } : { sex: 'm', outfit: pick(['shirt', 'shirt', 'shirt', 'office', 'casual', 'college', 'mundu']), ...g }; }
function spots() {
  const r = rand(9241), pick = (L) => L[Math.floor(r() * L.length)], S = [], POSE = ['stand', 'stand', 'stand', 'phone', 'phone', 'talk', 'call'], driver = { role: 'auto' }; let knots = 0;
  const put = (e, n, h, pose, opts = who(r, pick), more = {}) => S.push({ e, n, h: h === undefined ? undefined : (h + (r() - 0.5) * 34) * deg, pose, opts, ...more });
  const knot = (e, n, m, opts, more = {}, R = 0.62) => { const group = 'b' + ++knots, t = r() * 6.283; for (let i = 0; i < m; i++) { const a = t + i / m * 6.283 + r() * 0.3; S.push({ e: e + Math.cos(a) * R, n: n + Math.sin(a) * R, pose: pick(['talk', 'talk', 'stand', 'phone']), group, opts: opts ? { ...opts } : who(r, pick), ...more }); } };
  // under the roofs: on the stone seats, in front of them, looking up the lane for the bus. x metres from the first pair of posts, east metres from the middle.
  platforms().forEach((p, q) => {
    const at = (x, east) => { const [e, , n] = p.top[1]; return [e + p.u[0] * x - p.u[1] * east, n + p.u[1] * x + p.u[0] * east]; }, bay = p.long / 14, S1 = { shelter: true }, busy = [0.75, 0.95, 1, 0.9, 0.7][q];
    for (let b = 0; b < 14; b++) {
      if (b % 4 !== 2) for (const x of [0.75, 3.35]) for (let s = 0.35, side = r() < 0.5 ? 1 : -1; s < 2.1; s += 0.62) { if (r() > 0.42 * busy) continue; if (r() < 0.25) side = -side; put(...at(b * bay + x + s, side * 0.07), side > 0 ? 87 : 267, r() < 0.35 ? 'sitphone' : 'sit', who(r, pick), { seat: 0.45, ...S1 }); }
      for (const side of [-1, 1]) { if (r() > 0.62 * busy) continue; const x = b * bay + 0.8 + r() * (bay - 1.6); if (r() < 0.24) knot(...at(x, side * 1.16), 2 + Math.floor(r() * 1.6), null, S1, 0.5); else put(...at(x, side * (1.38 + r() * 0.18)), r() < 0.6 ? (side > 0 ? 40 : 320) : side > 0 ? 87 : 267, pick(POSE), who(r, pick), S1); }
    }
  });
  // a conductor or driver by the front door of some buses; the door is on the left, so those on the west side of a lane have it at the platform
  BAYS.filter((b) => b.full).forEach((b, i) => { if (b.lane === 'yard') { if (i % 2) put(b.e - 1.72, b.n + 3.7 + r(), 270, pick(['stand', 'phone', 'talk']), { role: 'conductor' }); return; } if (b.side === 'west' && r() < 0.62) { const l = BUSLANES.findIndex((q) => q.id === b.lane), p = platforms()[l], [e0, , n0] = p.top[1], x = (b.e - e0) * p.u[0] + (b.n - n0) * p.u[1] - 3.8; put(e0 + p.u[0] * x - p.u[1] * 1.56, n0 + p.u[1] * x + p.u[0] * 1.56, r() < 0.5 ? 180 : 250, pick(['call', 'talk', 'stand']), { role: 'conductor' }, { shelter: true }); } });
  // yard: at the milk kiosk, by the route board, under the rain trees
  knot(-853.6, -1332.2, 3); put(-851.4, -1332.6, 190, 'stand'); knot(-857.6, -1332.4, 2); knot(-846.8, -1348.9, 2); put(-844.4, -1348.6, 150, 'stand'); knot(-869.9, -1334.4, 3); put(-893.9, -1344.2, 60, 'phone'); knot(-886.9, -1337.3, 3); put(-880.2, -1343.2, 200, 'stand'); put(-883.2, -1342.3, 190, 'talk'); knot(-812.6, -1344, 2); put(-786.4, -1350.1, 70, 'stand'); put(-786.2, -1348.5, 75, 'talk');
  // drivers by their rickshaws at the south kerb
  const B = road('sb-bunder'), foot = (e, side, d) => { let s = 0; for (let q = 0, m = 1e9; q < B.length; q += 0.5) { const [x, y] = B.at(q, 0), f = Math.hypot(x - e[0], y - e[1]); if (f < m) { m = f; s = q; } } return B.at(s, side * (B.widthAt(s)[side < 0 ? 0 : 1] + d)).slice(0, 2); };
  for (const [e, n, m] of [[-812, -1311, 0], [-818, -1312.4, 3], [-825, -1314, 0], [-832, -1315.6, 2], [-838, -1317, 0]]) { const p = foot([e, n], -1, 1.1 + r() * 0.5); if (m) knot(p[0], p[1], m, driver); else put(p[0], p[1], 345, pick(['stand', 'phone', 'call']), driver); }
  // north side: before the shops, at the mouth of Maidan 3rd Cross Road, and at the shelter further east
  for (const e of [-846, -853, -862, -871, -884]) { const p = foot([e, -1318], 1, 0.9 + r()); put(p[0], p[1], r() * 360, pick(POSE)); if (r() < 0.5) { const q = foot([e - 3, -1318], 1, 1.3); knot(q[0], q[1], 2); } }
  for (const [s, x, h] of [[70.6, 3.4, 150], [72.1, 4.3, 95], [72.7, 3.2, 170], [73.2, 4.1, 250], [73.9, 3.5, 200], [74.4, 4.4, 130], [75, 3.7, 300], [75.4, 4.6, 160], [76.4, 3.1, 140], [78.3, 2.2, 120], [71.2, 1.4, 60], [82.4, 3.4, 330], [85.2, 3, 340], [87.9, 4.2, 320], [66.3, 4.6, 330], [63.4, 4, 340], [59.2, 4.4, 330], [56, 4.6, 345]]) { const p = B.at(s, B.widthAt(s)[1] + x + r() * 0.3); put(p[0], p[1], h + r() * 30, pick(POSE), who(r, pick), { shelter: s > 70 && s < 79 && x > 3 }); } // about 15 stand and pass there (W14 heading 325)
  // Rao Circle: corner of the white house, before the stalls of 4th Cross Road
  knot(-900.2, -1319.6, 3); put(-903.2, -1320.6, 200, 'phone'); knot(-906.6, -1345.6, 2); put(-904.4, -1343.6, 330, 'stand'); knot(-936.4, -1318.4, 2);
  // buyers and those who pass at the umbrellas of the corner: about fifteen stand there in S3 (heading 240, May 2025)
  for (const [e, n, m] of [[-928.9, -1341.3, 2], [-929.1, -1338.9, 1], [-928.7, -1336.7, 3], [-929.3, -1334.3, 2], [-929.9, -1331.9, 2], [-932.9, -1340.1, 1], [-932.9, -1335.7, 2], [-927.6, -1343.4, 1]]) m > 1 ? knot(e, n, m) : put(e, n, 270, pick(POSE));
  // 4th Cross Road: before the shops of both sides, drivers by their rickshaws. No line counts them: estimated
  const F = (s, d) => fourth(s, d < 0 ? -KERB + d : KERB + d); for (const [s, d, n] of [[31, -0.8, 2], [53, -0.8, 1], [74, -0.9, 2], [87, -0.8, 1], [48.6, 1.2, 2], [63, 2.5, 1], [71.4, 1.3, 1], [85, 1.2, 3], [94.6, 2.5, 1], [108, 1.2, 2], [121.6, 1.5, 2], [139, 1.3, 1], [149.6, 1.2, 2], [163, 1.4, 1]]) { const [e, q, h] = F(s, d); if (n > 1) knot(e, q, n); else put(e, q, h + (d < 0 ? 90 : -90) + r() * 60 - 30, pick(POSE)); }
  for (const [s, m] of [[41.8, 2], [44.9, 0], [114, 0], [133, 2]]) { const [e, q, h] = F(s, -0.35); if (m) knot(e, q, m, driver); else put(e, q, h + 90, pick(['stand', 'phone']), driver); }
  return S;
}
function walks(T0) {
  const B = road('sb-bunder'), side = (sd, d, a, b, step = 8) => { const L = []; for (let s = a; ; s = Math.min(b, s + step)) { L.push(B.at(s, sd * (B.widthAt(s)[sd < 0 ? 0 : 1] + d)).slice(0, 2)); if (s >= b) return L; } };
  const way = (d, a, b) => { const L = []; for (let s = a; ; s = Math.min(b, s + 7)) { L.push(fourth(s, d < 0 ? -KERB + d : KERB + d).slice(0, 2)); if (s >= b) return L; } };
  /** From a to b over the ways of the buses and back; half = metres of road to both sides of the middle. */
  const over = (a, b, count, half) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), de = (b[0] - a[0]) / L, dn = (b[1] - a[1]) / L; return { pts: [a, b], count, width: 1.5, speed: 1.3, ...(T0 ? { cross: new Crossing(T0, (m) => ({ e: a[0] + de * m, n: a[1] + dn * m, de, dn }), L / 2 - half, L / 2 + half, false) } : {}) }; };
  const cross = (s, count) => { const [l, r] = B.widthAt(s); return over(B.at(s, -l - 1.6).slice(0, 2), B.at(s, r + 1.6).slice(0, 2), count, (l + r) / 2); }, P = platforms(), H = halls();
  const head = (q) => { const [e, , n] = P[q].top[0]; return [e - P[q].u[0] * -1.2, n - P[q].u[1] * -1.2]; };
  return [
    // up and down the platforms, between the seats and those who wait
    ...P.flatMap((p, q) => [-1, 1].map((sd) => ({ pts: p.top.filter((_, i) => i % 3 === 0 || i === p.top.length - 1).map(([e, , n], i, L) => { const m = i ? (i === L.length - 1 ? -0.7 : 0) : 0.7; return [e + p.u[0] * m - p.u[1] * 1.02 * sd, n + p.u[1] * m + p.u[0] * 1.02 * sd]; }), count: [4, 5, 5, 4, 3][q], width: 0.3, speed: 1.15, blocked: roofed }))),
    // from the yard to the heads of the platforms, over the way the buses take out
    over([-858.8, -1337.6], head(0), 5, 5.6), over([-848.6, -1340.4], head(1), 6, 5), over([-836.8, -1340.4], head(2), 6, 5), over([-829.8, -1341.6], head(3), 5, 5), over([-812, -1341], [head(4)[0] - 1, head(4)[1]], 4, 5),
    // through the yard along the front, to the lanes and round the trees
    { pts: [[-846, -1338.6], [-838.4, -1340.6], [-830.6, -1342], [-818.6, -1343.4]], count: 7, width: 1.2 }, { pts: [[-893.6, -1341], [-894.6, -1346], [-897.4, -1350.6], [-897.8, -1356]], count: 4, width: 1.2 },
    // over Bunder Road: by the mouth of Maidan 3rd Cross Road, before the stand, and on the worn zebra at the circle
    cross(206, 5), cross(246, 5), cross(287, 7),
    // footpaths
    { pts: side(1, 1.35, 104, 205), count: 12, width: 1.1 }, { pts: side(1, 1.35, 222, 284), count: 10, width: 1.1 }, { pts: side(-1, 1.25, 104, 188), count: 9, width: 1 }, { pts: side(-1, 1, 244, 262), count: 3, width: 1 },
    // both footpaths of 4th Cross Road; in the west between the boards at the kerb and the goods of the shops
    { pts: way(1.28, 28, 168), count: 17, width: 0.45, speed: 1.05 }, { pts: way(-0.95, 27, 97), count: 8, width: 0.4 }, { pts: way(-0.24, 98, 168), count: 8, width: 0.3, speed: 0.9 },
    // the two covered lanes and the walk between the tables of the fish market
    ...LANES.map((l, i) => ({ pts: [l.a, l.b], count: [15, 12][i], width: l.walk - 1.7, speed: 0.9, blocked: roofed })), ...[-0.85, 0.85].map((z) => ({ pts: [H.at(0.8, z), H.at(H.L - 0.8, z)], count: 9, width: 0.9, speed: 0.85, blocked: roofed })),
  ];
}
/** o: {scene, height, camera, bg, traffic(): the Traffic of the streets, grid: the walls people and players keep to, crowd(): 0 to 1, how many people are wanted}. Returns what to call once a picture. */
export function standLife({ scene, height, camera, bg, traffic = () => null, grid = null, crowd = () => 1 }) {
  let M = [], people = null, busy = false, wait = 0, last = 0, amount = 1; const up = floors(height), solid = [], mark = () => { for (const [e, n] of solid) grid.mark(e, n, 0.9); };
  const steps = function* (T0) {
    const H = halls(), F = fishrows(H); yield null; const L = lanerows(); yield null; const O = rows(); yield null; const make = [[F, (e, n) => up(e, n), [14, 25, 60], [28, 60, 115]], [[...L, ...O], height, [16, 38, 180], [28, 70, 180]]].map(([list, h, reach, full]) => new Market({ height: h, reach, full }).add(list)); /* under the roofs of the fish market goods are left out from further off, less so at the level full; the covers outside stay */ M = make;
    if (grid) for (const p of O) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); for (let x = -p.stall.w / 2 + 0.1; x < p.stall.w / 2; x += 0.2) for (let z = -p.stall.d + 0.1; z < -0.05; z += 0.2) solid.push([p.e + x * c + z * s, p.n + x * s - z * c]); }
    for (const m of make) { for (const _ of m.build()) yield null; scene.add(m.root); } if (grid) mark(); yield null;
    // sellers and buyers. Behind the fish sit women (seen); in the lanes and at the hawkers' it is estimated.
    const all = [...F, ...L, ...O].flatMap((q) => { const m = new Market(); m.set(q.stall, q.e, q.n, q.yaw); return m.people().map((p, j) => ({ ...p, up: q.up ?? q.stall.people[j].up })); });
    const goods = all.map((p, i) => { const fish = p.stall === 'fishtable', y = p.up; return { e: p.e, n: p.n, h: p.h, pose: p.pose === 'wait' ? 'stand' : p.pose, seat: p.seat || undefined, shelter: p.shelter || fish, ...(fish ? { up: y } : y ? { y } : {}), rec: person(90000 + i * 17, p.kind === 'seller' ? { ...(fish && p.pose === 'sit' ? { sex: 'f', group: i % 3 ? 'woman' : 'older' } : { sex: p.pose === 'squat' ? (i % 5 ? 'f' : 'm') : i % 4 ? 'm' : 'f' }) } : { sex: i % 9 < 5 ? 'f' : 'm' }) }; });
    const taken = (e, n) => inBus(e, n) || !!grid?.at(e, n), T = traffic; yield null;
    people = yield* crowdSteps(scene, { seed: 929, height: up, spots: [...goods, ...spots()], walks: walks(T0), blocked: taken, busy: (e, n) => { const t = T(); return !!t && t.cars.some((c) => { if (c.out) return false; const b = c.box, x = e - b.e, y = n - b.n; return Math.abs(x) < 9 && Math.abs(y) < 9 && Math.abs(x * b.c + y * b.s) < b.l + 0.5 + c.v * 0.5 && Math.abs(x * b.s - y * b.c) < b.w + 0.35; }); }, night: 0.55, rainy: 0.35, near: 4, nearAt: 6, midAt: 18, midFull: 32, far: 120 }); people.root.name = 'people stand'; { const stay = new Set(goods.filter((_, i) => all[i].kind === 'seller').map((g) => g.rec)); for (const x of people.people) if (stay.has(x.rec)) x.rank *= 0.3; } /* whoever sells stays by the goods also at night and in the rain */ for (const x of people.people) if (x.bar === roofed) { x.sun = x.wantsBrolly = false; x.shelter = true; } people.setAmount((amount = crowd()));
  };
  const life = () => {
    const e = camera.position.x, n = -camera.position.z, d = Math.hypot(Math.max(BOX[0] - e, 0, e - BOX[1]), Math.max(BOX[2] - n, 0, n - BOX[3])), now = performance.now() / 1000, dt = last ? Math.min(0.08, now - last) : 0; last = now;
    if (!people && !busy && d < NEAR && traffic()) { busy = true; bg.add('life of the bus stand', steps(traffic()), { end: () => { busy = false; } }); }
    if (people) { people.root.visible = amount > 0 && d < 130; if (people.root.visible) people.update(dt, camera); }
    if (busy || !people || wait-- > 0) return; wait = 30; const k = crowd(); if (k !== amount) people.setAmount((amount = k)); if (grid && solid.length && !grid.at(...solid[solid.length >> 1])) mark();
    if (d > FAR) { for (const m of M) m.dispose(); people.root.removeFromParent(); people.root.traverse((m) => m.geometry?.dispose()); M = []; people = null; solid.length = 0; }
  };
  life.stats = () => ({ market: M.map((m) => m.stats), people: people?.people.length, ...people?.stats }); return life;
}
