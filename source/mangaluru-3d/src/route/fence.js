// Which part of the city is finished and open to walk and drive in. One route, Bunts Hostel, KRR Road, Court Road, Bishop's House, City Centre, and the way round it: KRR Road on to PVS Circle and KS Rao Road past Inland Ornate.
// Pure numbers. To open more, add a road here or move its end. from / to = metres along the road; shut = this end is closed by police barricades.
import { road } from './roads.js';
import { LAMPS_ALL } from '../places/index.js';
import { LEAN } from '../lean.js';

const ALL = [
  { id: 'krr-1' }, { id: 'krr-2' }, { id: 'krr-3' }, { id: 'kadri', to: 46, shut: ['to'] }, { id: 'balmatta' },
  { id: 'court-1' }, { id: 'court-2' }, { id: 'court-3' }, { id: 'courts-lane', to: 22, shut: ['to'] }, { id: 'court-4' },
  { id: 'ksr-1' }, { id: 'ksr-2', to: 348, shut: ['to'] },
  { id: 'pvs-krr-1' }, { id: 'pvs-krr-2' }, { id: 'pvs-krr-3' }, { id: 'pvs-krr-4' }, { id: 'pvs-mg', to: 42, shut: ['to'] }, { id: 'pvs-ksr' },
  { id: 'orn-1' }, { id: 'orn-2' }, { id: 'orn-3' }, { id: 'orn-4' }, { id: 'orn-n', to: 20, shut: ['to'] }, { id: 'orn-w', to: 13, shut: ['to'] }, { id: 'orn-sw', to: 20, shut: ['to'] },
  // up to Light House Hill: Balmatta Road over Jyoti Circle, for computers
  { id: 'jyoti-n1' }, { id: 'jyoti-n2' }, { id: 'jyoti-n3' }, { id: 'jyoti-n4' }, { id: 'jyoti-hill3' }, { id: 'jyoti-hill2' }, { id: 'jyoti-hill1' }, { id: 'jyoti-link' }, { id: 'jyoti-sw', to: 86, shut: ['to'] }, { id: 'jyoti-e', to: 58, shut: ['to'] }, { id: 'jyoti-bridge', to: 24, shut: ['to'] },
];
/** Phones keep to the one route for now, Bunts Hostel, Court Road, City Centre: KRR Road ends just past the mouth of Court Road, KS Rao Road by Bishop's House. PVS Circle and Inland Ornate are for computers (decided on 2026-12-23, until a phone has shown that it can carry both). */
const ENDS = { balmatta: { to: 46, shut: ['to'] }, 'krr-1': { from: 90, shut: ['from'] }, 'ksr-1': { from: 5, shut: ['from'] } }, PHONES = (o) => !/^(pvs|orn|jyoti|hampan|clock)/.test(o.id), ONE = LEAN.on ? ALL.filter(PHONES).map((o) => ({ ...o, ...ENDS[o.id] })) : null;
export const OPEN = ONE || ALL;
/** Is this place left out on phones? */
export const beyond = (e, n) => !!ONE && room(e, n, true) < -25;
const R = OPEN.map((o) => { const r = road(o.id), a = o.from ?? 0, b = o.to ?? r.length; return { r, a, b, sa: !!o.shut?.includes('from'), sb: !!o.shut?.includes('to') }; });
/** Ways for feet only, besides the open roads: the loop from City Centre up to Light House Hill, along St Aloysius College Road and down past the courts to Court Road. w = width in metres. Wheels have a list of their own (WHEELS), the barricades know nothing of them, and phones, which do not have the hill, have none.
 *  Checked by scripts/check-loop.mjs. The upper half of College Road lies inside the college's Gate 1, and the last 20 m to the yard of the courts are in no picture: see the records of the hill and of the PU college. */
const flat = (id) => (road(id)?.pts || []).map((p) => [p[0], p[1]]);
export const WALKS = LEAN.on ? [] : [
  { id: 'citycentre-road', w: 9, pts: [...flat('mall-drive'), ...flat('mall-lane'), [-192.7, -543.5], [-183, -540.4], [-163.8, -533.7], [-145.1, -525.8], [-128.2, -520.5], [-114, -521]] },
  { id: 'hill-road', w: 26, pts: [[-125.4, -564], [-122.1, -544.4], [-119, -534.6], [-114.8, -525], [-101, -508], [-80, -490], [-64, -475.5], [-50, -468], [-20, -466], [10, -468.5], [40, -473], [66, -476], [88, -477]] },
  { id: 'college-road', w: 20, pts: [[-50, -462], [-36, -443], [-20, -421], [-7, -404], [-3, -388]] },
  { id: 'gate-loop', w: 20, pts: [[-7, -404], [16, -406], [33, -410], [46, -415], [57, -429], [63, -445], [70, -460], [78, -474]] },
  { id: 'gate-lot', w: 38, pts: [[39, -410], [40, -396], [46, -384], [66, -388]] },
  { id: 'tagore-park', w: 24, pts: [[-66.6, -466], [-73.6, -459.5], [-83.6, -453.6], [-96.4, -457.6], [-101, -464.4], [-110, -474], [-108.6, -486]] },
  { id: 'tagore-park-back', w: 16, pts: [[-96.4, -457.6], [-94, -447.6], [-103, -439], [-86, -445.4], [-69.6, -447], [-57.6, -448.4], [-60.4, -442], [-56.4, -429]] },
  { id: 'college-road-up', w: 11, pts: [[-3, -388], [-0.4, -382.4], [4.6, -376.5], [7.8, -369.5], [10.6, -362.5], [14, -354], [17.4, -344.5], [20.6, -334], [23, -323], [23.8, -312], [22.6, -300], [19.5, -289], [16.3, -278], [13.6, -269], [12, -262], [14, -246], [13.8, -236], [11, -226], [0.4, -219], [-13.7, -205], [-23.5, -191], [-39.2, -167.5], [-48.8, -158.5], [-57.5, -152.2], [-69.1, -146.4], [-81.6, -140.3], [-90.8, -135.8], [-103, -134.4]] },
  { id: 'courts-way', w: 11, pts: [[-103, -134.4], [-114, -131], [-126, -125], [-130.4, -113], [-134, -102], [-147, -98.8], [-160, -99.2], [-190, -98.2], [-213, -92.6], [-232, -84.6], [-249.6, -75.2], [-257.4, -71]] },
  { id: 'courts-yard', w: 9, pts: [[-207, -96], [-190, -98.2], [-175, -102.3], [-160, -106.6], [-146, -109.5], [-134.6, -109.4], [-130.4, -113]] },
  { id: 'courts-pass', w: 4.5, pts: [[-203, -96.5], [-201.6, -101.8], [-204.7, -107], [-206.6, -113], [-208.9, -121], [-211.6, -130], [-214.4, -137.2]] },
  { id: 'courts-drive', w: 6, pts: [[-291.8, -110.6], [-287.6, -112], [-279, -115], [-270, -118.1], [-255, -123.2], [-239, -128.7], [-230, -132], [-215, -137], [-206, -139.7], [-191, -143], [-172.8, -147.1], [-160, -150.4], [-150, -153], [-141, -155.2], [-134.6, -154], [-131.6, -148], [-131, -140], [-131, -126], [-130.4, -113]] },
];
/** Open to wheels too, for whoever drives there in the race over the hill or in the open city; ordinary traffic does not come here. On from Balmatta Road: Light House Hill Road to the court of Lobo Prabhu, the foot of College Road as far as Gate 1, and the loop by the gate with its parking.
 *  City Centre Road behind the mall, College Road above Gate 1 and Tagore Park stay for feet. w = the paved width and a little of the verge; kerbs and walls stop a vehicle before that. */
export const WHEELS = LEAN.on ? [] : [
  { id: 'hill-road', w: 17, pts: [[-129, -520.6], [-114, -517], [-101, -506.5], [-80, -489], [-64, -475.5], [-50, -468], [-20, -466], [10, -468.5], [40, -473], [66, -476], [88, -477], [100, -474.5]] },
  { id: 'college-road', w: 14, pts: [[-52, -466], [-36, -443], [-20, -421], [-7, -402]] },
  { id: 'gate-loop', w: 15, pts: [[-14, -411], [-6, -404], [16, -406], [33, -410], [46, -415], [57, -429], [63, -445], [70, -460], [78, -474]] },
  { id: 'gate-lot', w: 26, pts: [[39, -410], [42, -400]] },
];
const wide = (list) => list.map(({ pts, w }) => ({ P: pts, w: w / 2 + 2, E: Math.min(...pts.map((p) => p[0])) - 60, F: Math.max(...pts.map((p) => p[0])) + 60, N: Math.min(...pts.map((p) => p[1])) - 60, O: Math.max(...pts.map((p) => p[1])) + 60 })), W = wide(WALKS), V = wide(WHEELS);
/** Which 32 m squares of walls a page needs (scripts/bake-walls.mjs): 1 on the route of the phones, 2 only on computers, 0 nobody gets there. e, n = middle of the square. */
export function wallsFor(e, n) { const D = 75, near = (o) => { const r = road(o.id), q = r.near(e, n); return q.d < D + Math.max(r.left, r.right) && q.s > (o.from ?? 0) - D && q.s < (o.to ?? r.length) + D; }; if (ALL.some((o) => PHONES(o) && near(o))) return 1; return ALL.some(near) || onWay(e, n) > -D || onWay(e, n, V) > -D ? 2 : 0; }
/** Metres left on the ways for feet; two metres more than their width, so that nobody sticks to the edge. */
function onWay(e, n, ways = W) { let best = -1e9; for (const { P, w, E, F, N, O } of ways) { if (e < E || e > F || n < N || n > O) continue; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], x = P[i][0] - a, y = P[i][1] - b, t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y))), d = w - Math.hypot(a + x * t - e, b + y * t - n); if (d > best) best = d; } } return best; }
/** The limits of each way of going. side = how far off the edge of a road one may be, short = how long before a closed end the middle of it stops (half its length and a little more).
 *  All of WHEELS is open to everything on wheels: a bus may drive the loop by the college gate, but is too long for the corner at the foot of College Road (-46, -455) and has to shunt there. Everything here follows ALL above, so a street that is opened there is open to every way of going that fits. */
export const LIMITS = { walk: { side: 14, short: 1, feet: true }, car: { side: 8, short: 3.5 }, auto: { side: 8, short: 3 }, bus: { side: 6, short: 6.5 } };
/** Metres left before the edge of the open area: above 0 inside, below 0 outside. how: 'walk', 'car', 'auto', 'bus' (or true for feet, false for any wheels). walks: count the ways for feet as well. */
export function room(e, n, how = 'car', walks = null) {
  const M = LIMITS[how === true ? 'walk' : how || 'car'] || LIMITS.car, feet = !!M.feet, { side, short } = M; let best = feet ? ((walks ?? true) ? onWay(e, n) : -1e9) : onWay(e, n, V); if (!feet && walks) best = Math.max(best, onWay(e, n));
  for (const { r, a, b, sa, sb } of R) { const q = r.near(e, n), w = (q.r > 0 ? r.right : r.left) + side; let d = w - q.d; if (d <= best) continue;
    if (sa) d = Math.min(d, q.s - a - short - (q.s <= 0 ? q.over || 0 : 0)); if (sb) d = Math.min(d, b - short - q.s - (q.s >= r.length - 1e-6 ? q.over || 0 : 0)); if (d > best) best = d; }
  return best;
}
/** The nearest place on an open street, a little in from its edge and from a closed end: where somebody on foot runs back to. */
export function nearestStreet(e, n) {
  let best = null; for (const { r, a, b, sa, sb } of R) { const q = r.near(e, n), s = Math.max(a + (sa ? 9 : 0.5), Math.min(b - (sb ? 9 : 0.5), q.s)); if (s < 0) continue; const x = Math.max(0.5 - r.left, Math.min(r.right - 0.5, q.r)), [E, N] = r.at(s, x), d = Math.hypot(E - e, N - n); if (!best || d < best.d) best = { e: E, n: N, h: r.at(s)[3], d, road: r.id, s }; }
  return best;
}
/** Where each closed end lies: {R, s, out}, out = 1 if the closed side is further along the road, -1 if it is back towards its start. */
export const CLOSED = R.flatMap(({ r, a, b, sa, sb }) => [...(sa ? [{ R: r, s: a, out: -1 }] : []), ...(sb ? [{ R: r, s: b, out: 1 }] : [])]);
/** Where a way for feet goes through a closed end: metres to the right of the middle of the road, or null. There the barricades leave a gap for one person, too narrow for anything on three or four wheels. */
const footGap = (r, s) => { for (const { pts } of WALKS) for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], x = pts[i][0] - a, y = pts[i][1] - b, L = Math.hypot(x, y); for (let q = 0; q < L; q += 0.5) { const o = r.near(a + x * q / L, b + y * q / L); if (Math.abs(o.s - s) < 0.4 && o.d < (o.r > 0 ? r.right : r.left)) return o.r; } } return null; };
/** Barricades across the closed ends, a little uneven, leaving the lanes of the passing traffic free. paths = the lines vehicles follow. */
export function barriers(paths, busy = (e, n) => LAMPS_ALL.some((l) => Math.hypot(l.e - e, l.n - n) < 0.7)) {
  const P = Object.values(paths).flatMap((p) => p.p), out = []; let k = 0; const j = (a, b) => { k += 1; const f = Math.sin(k * 78.233) * 43758.5453; return a + (b - a) * (f - Math.floor(f)); };
  for (const { R: r, s, out: o } of CLOSED) { const near = P.filter(([e, n]) => { const c = r.at(s); return Math.hypot(e - c[0], n - c[1]) < 30; }); let gap = footGap(r, s);
    for (let x = -r.left - 1.4; x < r.right + 1.4; x += 0.35) { const w = j(1.45, 1.75), at = s + j(-0.55, 0.55), c = r.at(Math.max(0, Math.min(r.length, at)), x + w / 2), yaw = c[3] + (o > 0 ? 0 : Math.PI) + j(-0.16, 0.16); // it faces the open side
      const u = [Math.cos(yaw), -Math.sin(yaw)], ends = [-w / 2, -w / 4, 0, w / 4, w / 2].map((t) => [c[0] + u[0] * t, c[1] + u[1] * t]);
      if (ends.some(([e, n]) => near.some((q) => Math.hypot(q[0] - e, q[1] - n) < 2.15) || busy(e, n))) continue; out.push({ road: r.id, e: c[0], n: c[1], yaw, w, kind: out.length % 3 }); const on = j(0.1, 0.7); x += w + on; if (gap !== null && x > gap - 0.6) { x += 0.9 - on; gap = null; } } }
  return out;
}
