// Traffic as plain logic (no drawing), so it can be tested on its own: scripts/check-traffic.mjs.
// Every vehicle is an oriented box. It follows the vehicle ahead, slows for bends, gives way at the
// junction, and never moves into a space that another box occupies.
import { TrafficRules, boxOf, overlap, corners, STEP, ROUND } from './traffic-rules.js';
import SETTLED from './data/parked-settled.json' with { type: 'json' };
import { krrCentre, courtPoint } from './site.js';
import { road, roads, around } from './route/roads.js';
import { PLACES, LAMPS_ALL } from './places/index.js';
import { LEAN } from './lean.js';
import { OPEN } from './route/fence.js';
import { TRAFFIC as HK } from './places/hampan.data.js';
import { ways as mallWays, signals as mallSignals, SHARES } from './places/mgroad.mall.js';
import { WAYS as SB, SHARE, HALTS, YIELD } from './places/statebank.stand.traffic.js';
import { ways as stationWays, SHARE as ST_SHARE, YIELD as ST_YIELD, FORK as ST_FORK } from './places/stationroad.traffic.js';

/** Balmatta Road goes on to Jyoti Circle, for computers. Phones do not load that stretch: there both ways end below Bunts Hostel as before. */
const FAR = !LEAN.on && !!road('jyoti-n1');
/** Hampankatta Junction: KS Rao Road goes on to it, and Balmatta Road runs over it. Only once it is open in src/route/fence.js; globalThis.openSouth = true tries it before that. On KS Rao Road the ways hksr, hksrh and hksrn are the ends of these: */
export const SOUTH = FAR && (globalThis.openSouth ?? OPEN.some((o) => o.id === 'hampan-bal'));
/** State Bank: the lanes round the maidan and the bus stand (src/places/statebank.stand.traffic.js). */
export const WEST_SIDE = SOUTH && !!road('sb-bunder');
/** George Fernandes Road from Lalbagh to the mall and Lalbagh Road (src/places/mgroad.mall.js), once they are open. gfi keeps the way of ks from Lalbagh on, gfo that of kn. */
export const MALL = FAR && OPEN.some((o) => o.id === 'pvs-lalbagh');
/** Railway Station Road (src/places/stationroad.traffic.js), once it is open. */
const STATION = WEST_SIDE && OPEN.some((o) => o.id === 'stationroad-1');
const gf = (L) => L.flatMap((k) => (MALL && k === 'ks' ? ['ks', 'gfi'] : MALL && k === 'kn' ? ['kn', 'gfo'] : [k]));
/** hksr, the turn round the upper end of the divider on Balmatta Road, is driven by nobody: no picture shows it, and those who turned there and those who came down the hill stood face to face for good after some minutes. */
const JOINS = { hksr: [], hksrh: gf(['climb', 'ks', 'thru', 'jin']), hksrn: gf(['down', 'kn', 'back', 'jout']) }, named = (L) => L.flatMap((k) => JOINS[k] || [k]);
/** Whoever comes down from Hampankatta drives on over Maidan Road and Telecom House Road and leaves the open streets beyond Hamilton Circle, all in one lane with those who drive round the maidan: hdown and heast, with the buses, 130 m up 4th Cross Road; the end of KS Rao Road's way (hksr), which has no buses, on the road to the south. ESTIMATED, as are the lanes there. */
const ONWARD = { hdown: 'sbloop', heast: 'sbloop', hksr: 'sbdown' }, WHOLE = Object.keys(ONWARD), FROM = [-534.8, -1243.1], TILL = [-920, -1386.4];
function onward(k, L) { const S = WEST_SIDE && ONWARD[k] && SB[ONWARD[k]]; if (!S) return L; const same = (A, [e, n]) => A.findIndex((p) => Math.hypot(p[0] - e, p[1] - n) < 1), a = same(L, FROM), b = same(S, FROM), c = same(S, TILL); return a < 0 || b < 0 ? L : [...L.slice(0, a), ...S.slice(b, c < 0 ? S.length : c + 1)]; }

export { boxOf, overlap, corners, ROUND };

// ---- paths
/** The same line with a point every half metre. */
function even(D) { const o = [D[0]]; let acc = 0; for (let i = 1; i < D.length; i++) { const a = D[i - 1], b = D[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let at = 0; while (acc + L - at >= STEP) { at += STEP - acc; acc = 0; o.push([a[0] + (b[0] - a[0]) * at / L, a[1] + (b[1] - a[1]) * at / L]); } acc += L - at; } return o; }
/** Where two lanes meet at an angle the line is eased, only there, until a vehicle can follow it: no bend under about 5.5 m radius. */
function relax(p) { for (let k = 0; k < 400; k++) { const hot = new Uint8Array(p.length); let any = false; for (let i = 3; i < p.length - 3; i++) { const a = p[i - 3], b = p[i], c = p[i + 3], h = Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1]); if (Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) > 1.5 / 5.5) { any = true; for (let j = Math.max(1, i - 8); j <= Math.min(p.length - 2, i + 8); j++) hot[j] = 1; } } if (!any) break; p = p.map((q, i) => (hot[i] ? [0, 1].map((j) => q[j] * 0.5 + (p[i - 1][j] + p[i + 1][j]) * 0.25) : q)); } return even(p); }
/** Where two pieces of road meet at a slight angle, the end of one lane and the start of the next lie side by side or even the wrong way round, and the line would double back there (17 places on MG Road: a vehicle stood, turned about and went on). Such a pair becomes one point half way. */
function joined(P) { const p = P.map((q) => q.slice(0, 2)); for (let i = 1; i < p.length - 2;) { const a = p[i - 1], b = p[i], c = p[i + 1], d = p[i + 2], x = c[0] - b[0], y = c[1] - b[1], L = Math.hypot(x, y); if (L < 0.9 || (L < 4 && x * (d[0] - a[0]) + y * (d[1] - a[1]) < 0)) p.splice(i, 2, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]); else i++; } return p; }
const drawn = new Map(), BLOCK = 16; // the same lanes are asked for several times while the page opens
/** Boxes round every 16 points of a line, so that a search can leave out most of it: [e0, e1, n0, n1] each. */
function boxed(p) { const o = new Float64Array(Math.ceil(p.length / BLOCK) * 4); for (let k = 0; k * BLOCK < p.length; k++) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = k * BLOCK; i < Math.min(p.length, (k + 1) * BLOCK); i++) { const [x, y] = p[i]; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; } o.set([a, b, c, d], k * 4); } return o; }
/** At least this far, squared, from box k. */
const gapTo = (B, k, e, n) => { const x = e < B[k * 4] ? B[k * 4] - e : e > B[k * 4 + 1] ? e - B[k * 4 + 1] : 0, y = n < B[k * 4 + 2] ? B[k * 4 + 2] - n : n > B[k * 4 + 3] ? n - B[k * 4 + 3] : 0; return x * x + y * y - 1e-9; };
export class Path {
  constructor(name, points) { const pts = joined(points); this.name = name; const key = JSON.stringify(pts), old = drawn.get(key); if (old) { this.p = old.p.slice(); this.L = old.L; this.limit = old.limit.slice(); return; } const D = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))]; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; D.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } D.push(pts[pts.length - 1]);
    this.p = relax(even(D)); this.L = (this.p.length - 1) * STEP; this.limit = this.p.map((_, i) => { const a = this.heading(i * STEP - 2), b = this.heading(i * STEP + 2); let d = Math.abs(b - a); if (d > Math.PI) d = 2 * Math.PI - d; return Math.min(30, Math.sqrt(1.7 / Math.max(1e-3, d / 4))); }); drawn.set(key, { p: this.p.slice(), L: this.L, limit: this.limit.slice() }); }
  get blocks() { if (this.of !== this.p) { this.of = this.p; this.bx = boxed(this.p); } return this.bx; }
  at(s) { const f = s / STEP, i = Math.max(0, Math.min(this.p.length - 2, Math.floor(f))), t = f - i, a = this.p[i], b = this.p[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  heading(s) { const a = this.at(s - 0.4), b = this.at(s + 0.4); return Math.atan2(b[0] - a[0], b[1] - a[1]); }
  nearest(e, n) { let q = 1e9, s = 0; const p = this.p, B = this.blocks; for (let k = 0; k * 4 < B.length; k++) { if (gapTo(B, k, e, n) >= q) continue; for (let i = k * BLOCK, z = Math.min(p.length, i + BLOCK); i < z; i++) { const d = (p[i][0] - e) ** 2 + (p[i][1] - n) ** 2; if (d < q) { q = d; s = i * STEP; } } } return { s, d: Math.sqrt(q) }; }
}
const span = (a, b, st) => { const o = []; for (let x = a; st > 0 ? x <= b : x >= b; x += st) o.push(x); return o; };
export const EAST = 1.75, WEST = -4.75, UP = -2.25, DOWN = 2.2; // lane centres: metres from the road's own centre line
/** One lane of a road: forward along its line or back, off = metres left of the centre as the driver sees it. */
function lane(id, off, back = false, a = 0, b = 0) { const R = road(id), o = [], n = Math.max(2, Math.round((R.length - a - b) / 6)); for (let i = 0; i <= n; i++) { const s = a + (R.length - a - b) * i / n; o.push(R.at(back ? R.length - s : s, back ? off : -off).slice(0, 2)); } return o; }
/** A turn drawn as one even curve from the end of lane a into the start of lane b. */
function turn(a, b) { const A = a[a.length - 1], B = b[0], u = [A[0] - a[a.length - 2][0], A[1] - a[a.length - 2][1]], v = [b[1][0] - B[0], b[1][1] - B[1]], D = u[0] * v[1] - u[1] * v[0], t = Math.abs(D) < 1e-6 ? 0 : ((B[0] - A[0]) * v[1] - (B[1] - A[1]) * v[0]) / D, C = [A[0] + u[0] * t, A[1] + u[1] * t], N = Math.max(3, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3)), o = []; for (let i = 1; i < N; i++) { const k = i / N, q = 1 - k; o.push([0, 1].map((j) => q * q * A[j] + 2 * q * k * C[j] + k * k * B[j])); } return [...a, ...o, ...b]; }
export function makePaths() {
  // KRR Road and the Bunts Hostel circle
  const kE = (a, b) => span(a, b, 6).map((e) => [e, krrCentre(e) + EAST]), kW = (a, b) => span(a, b, -6).map((e) => [e, krrCentre(e) + WEST]);
// KRR Road on to PVS Circle, MG Road, and KS Rao Road past Inland Ornate: round the poet's circle clockwise. On the left of the dividers, as measured.
  const over1 = (e, x, y) => { const w = Math.max(0, Math.min(1, (-88 - e) / 62)), u = w * w * (3 - 2 * w); return [e, (krrCentre(e) + x) * (1 - u) + (0.5 - (e + 150) * 0.095 + y) * u]; }; // from the junction's own lanes over to the measured road, too gently to notice
  const ring = (a, b, R) => { const o = []; for (let d = a; d <= b; d += 12) o.push([-532 + Math.sin(d * Math.PI / 180) * R, -131.4 + Math.cos(d * Math.PI / 180) * R]); return o; };
  const west = ['pvs-krr-1', 'pvs-krr-2', 'pvs-krr-3', 'pvs-krr-4'], mgr = ['pvs-mg-2', 'pvs-mg-3', 'pvs-mg-4', 'pvs-mg-5', 'pvs-mg-6', 'pvs-mg-7', 'pvs-mg-8', 'pvs-mg-9', 'pvs-mg-10', 'pvs-mg-11', 'pvs-mg-12', 'pvs-mg-13', 'pvs-mg-14'], last = mgr.length - 1, fromLalbagh = (r) => [...mgr].reverse().flatMap((id, i) => lane(id, r, true, i ? 0 : 24, i === last ? 10 : 0)), /* MG Road: they come and go beyond the barricades */ mgIn = [...fromLalbagh(2.6), ...lane('pvs-mg', 3.4, true, 6, 14)], mgOut = [...lane('pvs-mg', 5.4, false, 16, 6), ...mgr.flatMap((id, i) => lane(id, 4.2, false, i ? 0 : 10, i === last ? 24 : 0))], kIn = west.flatMap((id, i) => lane(id, 3.7, true, i ? 0 : 4, i === 3 ? 6 : 2)), kOut = [...west].reverse().flatMap((id, i) => lane(id, 3.5, false, i ? 0 : 14, i === 3 ? 4 : 2));
  const out0 = [...fromLalbagh(4.9), ...lane('pvs-mg', 5, true, 6, 32), [-320.4, 36], [-316.2, 28.8], [-311.4, 23.6], [-306, 19.6], ...kOut], in0 = turn(kIn, mgOut); // between the kerb and the triangle with the camera mast
  const past = [...turn([...lane('pvs-ksr', 4.2, false, 12), ...lane('orn-1', 4, false, 3, 14)], lane('orn-3', 4, false, 20, 2)), ...lane('orn-4', 4, false, 2, 8)], home = [...lane('orn-4', 4, true, 0, 2), ...lane('orn-3', 4, true, 2, 20), ...ring(192, 384, 12.2), ...lane('orn-1', 4, true, 14, 3), ...lane('pvs-ksr', 4.2, true, 0, 12)];
  const round1 = [[-322.8, 21], [-326, 12.6], [-332.4, 6.2], ...past], north1 = [...home, [-341.6, 8.2], [-335.6, 10], [-331.6, 14.2], [-330.4, 20.6]], down1 = [...mgIn, ...round1], up1 = [...north1, ...mgOut]; // round the paid booth on its triangle
  const eastEnd = lane('krr-2', 2.9, false, 12, 6).concat(lane('krr-3', 4.2, false, 8, 6)), westStart = lane('krr-3', 4.2, true, 6, 8).concat(lane('krr-2', 3.2, true, 6, 12));
  const kadriOut = lane('kadri', 3.5, false, 14), kadriIn = lane('kadri', 3.5, true, 0, 14);
  // Court Road from the junction over the top, and down to KS Rao Road
  // Over the hilltop the footpath corner comes to 2.3 m from the middle and the yellow house stands right at the road, so everyone going down keeps in; at the foot straight past the college gate's barricades.
  const c3 = road('court-3'), c4 = road('court-4'), top = [[c3, 70, -1.7], [c3, 76, -1], [c4, 2, -0.35], [c4, 8, -0.8], [c4, 14, -1.15]].map(([R, s, x]) => R.at(s, x).slice(0, 2)), foot = [[-337.5, -254], [-337.2, -260], [-336.2, -266.5], [-333.4, -276]];
  // The tip of the island with the tree reaches 2 m into the way up: both ways swing out round it.
  const swing = (s, by) => by * Math.max(0, 1 - Math.abs(s - 57) / 21) ** 0.7, c3at = (s, x, by) => c3.at(s, x + swing(s, by)).slice(0, 2), over = span(6, c3.length - 20, 5).map((s) => c3at(s, -2.4, 1.75)), under = span(c3.length - 4, 6, -5).map((s) => c3at(s, 2.6, 1.1));
  const up = span(16, 164, 5).map((s) => courtPoint(s, UP).slice(0, 2)).concat(lane('court-2', 2.4, false, 4), over, top, lane('court-4', 1.4, false, 22, 24), foot), back = lane('court-4', 1.6, true, 16, 6).concat(under, lane('court-2', 2.6, true, 0, 4), span(164, 16, -5).map((s) => courtPoint(s, DOWN).slice(0, 2)));
  const hk = (k) => (SOUTH ? onward(k, HK.ways[k].parts.flatMap((q) => (typeof q[0] === 'string' ? lane(...q) : [q]))) : []);
  const tail = (k) => lane('ksr-2', 4.2, false, 20, 3).concat(lane('ksr-3', 4.2, false, 3, SOUTH ? 2 : 0), hk(k)), round2 = tail('hksrh'), south = tail('hksrh'), north = hk('hksrn').concat(lane('ksr-3', 4.2, true, SOUTH ? 2 : 0, 3), lane('ksr-2', 4.2, true, 3, 16)), // they run on beyond the barricades, so nobody vanishes in plain sight
    ksIn = lane('ksr-1', 4.2, false, 8, 8), ksOut = lane('ksr-1', 4.2, true, 14);
  // To Court Road from the south: past its mouth on the far carriageway, round the end of the divider where it is open (52.5 to 75.5 m), and back.
  const K = road('ksr-1'), round = [15, 45, 75, 105, 135, 165].map((a) => K.at(67 - 4.7 * Math.sin(a * Math.PI / 180), 4.7 * Math.cos(a * Math.PI / 180)).slice(0, 2)), toCourt = [...lane('ksr-1', 4.2, true, 14, 70), ...round, ...lane('ksr-1', 4.3, false, 70, K.length - 99), [-352.6, -265.4], [-346.8, -264.6], [-342.6, -261.2], [-340.9, -256]];
  const turnUp = [[9, -6.7], [3, -8.6], [-3, -12.2]], turnOut = [[-8.6, -10.6], [-4.9, -6.3], [0.6, -2.4], [7, -0.1], [14, 0.6]];
  // Balmatta Road past Bunts Hostel over Jyoti Circle, and the main stream straight over the circle (jyb, down Balmatta Cross Road, which is one-way to the south-west: way 1538932912 of OpenStreetMap, looked at on 25 December 2026; whoever goes up comes by Light House Hill Road). Their ends follow the lines of OpenStreetMap some 170 m past the barricades, so nobody comes or goes in plain sight.
  const beside = (pts, d) => pts.map((q, i) => { const a = pts[i - 1] || q, b = pts[i + 1] || q, L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / L * d, q[1] + (b[0] - a[0]) / L * d]; }), E1 = [[523.9, -316.2], [568.2, -304], [609, -295]], SW = [1, 2, 3, 4, 5].map((i) => 'balmattacross-' + i); // SW: Balmatta Cross Road, on from the end of jyoti-sw
  const NE = [[-79, 258.6], [-70, 270], [-58.6, 287.9], [-39.9, 310.6], [-26.6, 327.3], [-12.3, 348.2]], JR = ['jail-0', 'jail-1', 'jail-2', 'jail-3', 'jail-4', 'jail-5'], JAIL = FAR ? { in: [...beside([...NE].reverse(), 2.4), ...[...JR].reverse().flatMap((id) => lane(id, 2.4, true, 2, 2))], out: [...JR.flatMap((id) => lane(id, 2.4, false, 2, 2)), ...beside(NE, 2.4)] } : { in: [], out: [] };
  const toE = FAR ? [...lane('jyoti-e', 5.2, false, 30, 6), ...beside(E1, 5.2)] : [], fromE = FAR ? [...beside([...E1].reverse(), 5), ...lane('jyoti-e', 5, true, 6, 30), [404, -367.6], [394.6, -371.2]] : [];
  const JO = FAR ? [...['jyoti-n1', 'jyoti-n2', 'jyoti-n3'].flatMap((id) => lane(id, 3.7, false, 4, 2)), ...lane('jyoti-n4', 3.9, false, 3, 14), [386.2, -350.4], [390.4, -355.2], [397.6, -357.6], [405.6, -357], ...toE] : [], JI = FAR ? [...fromE, [385.6, -371], [379, -366], [376.8, -358.6], [377.2, -352.6], ...['jyoti-n4', 'jyoti-n3', 'jyoti-n2', 'jyoti-n1'].flatMap((id, i) => lane(id, 3.8, true, i ? 2 : 20, 4))] : [];
  const across = !FAR ? {} : { jyb: [...fromE, [386, -374.8], [378.6, -377.4], ...lane('jyoti-sw', 2.6, false, 28, 8), ...SW.flatMap((id) => lane(id, 2.6, false, 1, 1))] };
  const hampan = SOUTH ? Object.fromEntries(Object.keys(HK.ways).filter((k) => !JOINS[k]).map((k) => [k, hk(k)])) : {};
  return Object.entries({ ...across, ...hampan, ...(WEST_SIDE ? SB : {}), ...(STATION ? stationWays({ lane, turn, loop: SB.sbloop, south: SB.sbdown }) : {}),
    east: [...out0, ...span(-148, -88, 6).map((e) => over1(e, EAST, 3.5)), ...kE(-82, 80), ...eastEnd, ...kadriOut], out: turn([...out0, ...span(-148, -88, 6).map((e) => over1(e, EAST, 3.5)), ...kE(-82, 80), ...lane('krr-2', 2.9, false, 12, 6), ...lane('krr-3', 4.2, false, 8, 14)], [...lane('balmatta', 3.4, false, 22), ...JO]),
    west: [...kadriIn, ...westStart, ...kW(80, -82), ...span(-88, -148, -6).map((e) => over1(e, WEST, -3.7)), ...in0], balm: [...turn([...JI, ...lane('balmatta', 3.4, true, 0, 22)], [...lane('krr-3', 4.2, true, 20, 8), ...lane('krr-2', 3.2, true, 6, 12)]), ...kW(80, -82), ...span(-88, -148, -6).map((e) => over1(e, WEST, -3.7)), ...in0],
    climb: [...kadriIn, ...westStart, ...kW(80, 16), ...turnUp, ...up, ...round2], down: [...north, ...toCourt, ...back, ...turnOut, ...kE(22, 80), ...eastEnd, ...kadriOut],
    ks: [...down1, ...ksIn, ...south], kn: [...north, ...ksOut, ...up1],
    ...(MALL ? mallWays({ lane, turn, length: road('pvs-fern').length, mgr, out: [...north, ...ksOut, ...north1, ...lane('pvs-mg', 5.4, false, 16, 6)], home: [...lane('pvs-mg', 3.4, true, 6, 14), ...round1, ...ksIn, ...south] }) : {}),
    // out of Jail Road to the left, and into it across the gap in the divider; on computers from and to the bend by the institute, and beyond it along the line of the open map
    jin: [...turn([...JAIL.in, ...lane('pvs-jail', 2.4, true, 4, 10)], lane('pvs-mg-2', 4.6, true, 11, 0)), ...lane('pvs-mg', 3.4, true, 6, 14), ...round1, ...ksIn, ...south], jout: turn([...north, ...ksOut, ...north1, ...lane('pvs-mg', 5.4, false, 16, 6), ...lane('pvs-mg-2', 2.6, false, 24, 0), ...lane('pvs-mg-3', 2.6, false, 2, road('pvs-mg-3').length - 11)], [...lane('pvs-jail', 2.3, false, 12, 4), ...JAIL.out]),
    // the long way between Bunts Hostel and City Centre, straight on at PVS Circle: thru goes there, back comes home
    thru: [...kadriIn, ...westStart, ...kW(80, -82), ...span(-88, -148, -6).map((e) => over1(e, WEST, -3.7)), ...turn(kIn, past), ...ksIn, ...south], back: [...north, ...ksOut, ...turn(home, kOut), ...span(-148, -88, 6).map((e) => over1(e, EAST, 3.5)), ...kE(-82, 80), ...eastEnd, ...kadriOut],
  }).reduce((o, [k, v]) => ((o[k] = new Path(k, v)), o), {});
}
/** Who waits for whom. P waits before the place where its way first meets one of the others, within r metres of at. wide = the middles of the two ways count as meeting from this many metres apart (2.5 if left out): more where the others use the whole width of the road. */
export const GIVE = [
  ...(STATION ? ST_YIELD.map((G) => ({ ...G, with: [...G.with, ...named(WHOLE)], merge: [...G.merge, ...named(WHOLE)] })) : []),
  ...(SOUTH ? HK.give.flatMap((G) => named([G.P]).map((P) => ({ ...G, P, with: named(G.with) }))) : []),
  ...(WEST_SIDE ? YIELD.map((G) => (G.at[1] < -1590 ? { ...G, with: [...G.with, ...named(WHOLE)] } : G)) : []), /* on Telecom House Road and at Hamilton Circle those from Hampankatta drive in the same lane */ ...(WEST_SIDE ? ['sbloop', 'sbdown', 'sbbus2', 'sbbus3'].map((P) => ({ P, with: named(WHOLE), at: [-533, -1241], r: 8, merge: named(WHOLE) /* two lanes becoming one, not a crossing: with the rule for crossings one vehicle at a time went through, 9 a minute instead of 25, and the queue reached round the clock tower */ })).concat({ P: 'sbbus3', with: ['sbbus2'], at: [-849.6, -1345.5], r: 9 }) : []), // where Maidan Road begins, whoever comes round from Bunder Road lets in those who come down from Hampankatta; out of the stand one bus lane after the other
  { P: 'down', with: ['west', 'balm', 'thru', 'east', 'out', 'back'], at: [-3, -6], r: 13, box: [-14, 8], merge: ['east', 'out', 'back'] },
  { P: 'out', with: ['west', 'climb', 'thru'], at: [320, 89], r: 26 }, { P: 'balm', with: ['west', 'climb', 'thru'], at: [312, 80], r: 30 },
  { P: 'west', with: gf(['ks', 'jin', 'kn', 'back', 'jout']), at: [-326, 12], r: 19 }, { P: 'balm', with: gf(['ks', 'jin', 'kn', 'back', 'jout']), at: [-326, 12], r: 19 }, // out of KRR Road into MG Road. jin comes round the booth in the same lane as ks: left out here, it met west nose to nose in the middle, kn stopped behind west, and the three blocked each other for good
  ...gf(['ks', 'jin']).map((P) => ({ P, with: ['back'], at: [-326, 12], r: 14 })), { P: 'thru', with: gf(['ks', 'jin']), at: [-338, 3], r: 13 }, { P: 'back', with: ['east', 'out'], at: [-304, 17], r: 13 }, // PVS Circle: whoever goes straight on
  { P: 'jin', with: gf(['ks', 'east', 'out']), at: [-383, 231.5], r: 11, wide: 4.5 }, { P: 'jout', with: gf(['ks', 'east', 'out']), at: [-387.6, 241.4], r: 12 }, // Jail Road. Whoever comes down MG Road on ks may drive close to the kerb: a bus that came out of Jail Road met a rickshaw there, and the two held each other for minutes
  { P: 'climb', with: gf(['ks', 'thru', 'jin']), at: [-337, -274], r: 24, back: 9 }, { P: 'down', with: gf(['ks', 'thru', 'jin']), at: road('ksr-1').at(65, -2).slice(0, 2), r: 8.5 },
  // Junctions with signals, Lalbagh and the mall: green alone is not enough. Whoever comes from P waits at his line until those of the last green are out of his way and there is room for him beyond (lit); the others let out whoever of P is still inside. Without this a car that was caught in the middle stood there for minutes. Each pair stands here once and always the same way round, so nobody waits in a ring.
  ...(MALL ? [{ P: 'gfm', with: ['gfo', 'east', 'out', 'ks'], at: [-664, 1067], r: 17 }, { P: 'gfm', with: ['west', 'balm', 'kn'], at: [-674, 1077], r: 9 }, { P: 'gfo', with: ['east', 'out', 'ks'], at: [-662, 1065], r: 14 }, { P: 'gfo', with: ['gfn'], at: [-633, 1072], r: 14 }, { P: 'gfi', with: ['east', 'out'], at: [-658, 1040], r: 14 },
    { P: 'gfm', with: ['gfs', 'gfo'], at: [-419, 1110], r: 15 }, { P: 'gfm', with: ['gfi'], at: [-436, 1100], r: 14 }, { P: 'gfs', with: ['gfo', 'gfn'], at: [-420, 1111], r: 15 }, { P: 'gft', with: ['gfo'], at: [-406, 1112], r: 14 }].map((G) => ({ ...G, lit: true })) : []),
];

/** Things that really stand on the road: the line pole at the end of the divider by Hotel Sai Palace, the two triangles and the paid booth at PVS Circle. */
const IN_ROAD = [{ ...boxOf(-320.4, -465.7, 0.03, 0.9, 0.7), kind: 'pole' },
  { ...boxOf(-316.4, 21.7, Math.PI / 2, 5.6, 2.4), kind: 'island' }, { ...boxOf(-335.3, 18, 0.2, 4.4, 3.6), kind: 'island' }, { ...boxOf(-335.7, 14.7, 0, 2.8, 2.8), kind: 'booth' }]; // PVS Circle
/** Bus stops of the Jyoti stretch: [path, where a bus stands]. Every bus pulls in there and goes on after a while. */
const STOPS = FAR ? [['out', [412.7, -230.6]], ['out', [425, -350]], ['balm', [388.6, -254]], ...(WEST_SIDE ? HALTS : [])] : [];
/** Where two ways that ran together part: whoever leaves to the left keeps left before it, whoever leaves to the right keeps right, as drivers do. Side by side the wrong way round, each stands in the way of the other for good: a car turning into Jail Road beside a scooter going straight on held up MG Road for three minutes. [place, to the left, to the right]; scripts/check-forks.mjs finds the ones that are missing. */
const FORKS = [
  ...(STATION ? [[ST_FORK[0], ST_FORK[1], [...ST_FORK[2], 'hdown', 'heast', ...named(['hksrh'])]]] : []),
  [[-398, 245], ['west', 'balm', 'kn', 'gfo'], ['jout']], [[-314, 10], ['thru'], ['west', 'balm']], [[-333, 12], ['kn', 'gfo', 'jout'], ['back']], [[3, -6], ['climb'], ['west', 'balm', 'thru']], [[-351, -265], ['down'], ['ks', 'gfi', 'jin', 'thru']], [[-391, -264], ['jout'], []],
  ...(FAR ? [[[391, -372], ['jyb', 'hdown'], ['balm']], [[352, -400], ['jyb'], ['hdown']]] : []), ...(SOUTH ? [[[-99, -728], ['heast', 'htheresa'], ['hlink']]] : []),
  ...(WEST_SIDE ? [[[-844, -1604], ['sbdown'], ['hdown', 'heast', 'sbloop', 'sbservice', 'sbbus2', 'sbbus3']], [[-920, -1356], ['sbservice', 'sbbus2', 'sbbus3', 'sbup'], ['sbloop']], [[-815, -1310], ['sbloop', 'sbdown'], ['sbservice']]] : []),
];
const turnOf = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
/** Metres to each side of a lane round a corner over the open space of a junction: two scooters side by side, or a scooter beside a car. */
const TURNING = 2.2;
/** Room to each side of a path, one value per 2 m: how far a vehicle's side may go left (to the kerb or what stands there) and right (to the divider, or half way to oncoming traffic). */
function rooms(P, all, still) {
  const N = Math.ceil(P.L / 2) + 1, l = new Float32Array(N), r = new Float32Array(N), bare = new Uint8Array(N), none = new Uint8Array(N), against = all.filter((Q) => Q !== P);
  for (let i = 0; i < N; i++) {
    const s = Math.min(P.L, i * 2), [e, n] = P.at(s), h = P.heading(s), q = around(e, n).find((o) => o.over < 0.5); if (!q) { l[i] = r[i] = 1.6; continue; } bare[i] = none[i] = 1; /* on the open space of a junction no record says where the road ends */ if (q.gap > 0) continue;
    const c = Math.cos(q.R.at(q.s)[3] - h); if (Math.abs(c) < 0.86) continue; bare[i] = none[i] = 0; const m = q.R.median || q.R.planted, inM = m && q.s > (m.from ?? 0) - 4 && q.s < (m.to ?? 1e9) + 4, w = inM ? (m.w || 0.5) / 2 + 0.2 : 0;
    const [wl, wr] = q.R.widthAt(q.s), [L, R] = c > 0 ? [wl + q.r, inM && q.r < 0 ? -q.r - w : wr - q.r] : [wr - q.r, inM && q.r > 0 ? q.r - w : wl + q.r]; l[i] = Math.max(0, Math.min(5.5, L - 0.25)); r[i] = Math.max(0, Math.min(3.6, R - 0.25));
    for (const Q of against) { let best = 64, k = -1; const B = Q.blocks; for (let j = 0; j < Q.p.length; j += 4) { if (j % BLOCK === 0 && gapTo(B, j / BLOCK, e, n) >= best) { j += BLOCK - 4; continue; } const d = (Q.p[j][0] - e) ** 2 + (Q.p[j][1] - n) ** 2; if (d < best) { best = d; k = j; } } if (k >= 0 && turnOf(Q.heading(k * STEP), h) > 2.2) r[i] = Math.min(r[i], Math.sqrt(best) / 2 - 0.12); }
  }
  // Where two pieces of road meet a few metres are left out, and there the lane had no width at all: with the easing below, everybody fell into single file 45 m before each seam. At Hampankatta fifteen vehicles got away in 44 seconds of green, and Balmatta Road stood empty behind the queues. Straight on, the road is as wide in the seam as beside it.
  for (let a = 1; a < N - 1; a++) if (none[a]) { let b = a; while (b < N - 1 && none[b]) b++; const x = P.heading(b * 2) - P.heading(a * 2 - 2), bend = Math.abs(Math.atan2(Math.sin(x), Math.cos(x))), most = bend < 0.3 ? (b - a <= 9 ? 9 : 0) : bend < 2 && b - a <= 16 ? TURNING : 0; if (b < N - 1 && most) for (let i = a; i < b; i++) { l[i] = Math.min(l[a - 1], l[b], most); r[i] = Math.min(r[a - 1], r[b], most); } a = b; } // round a corner two scooters find room side by side, or a scooter beside a car
  for (const b of still) { if (P.nearest(b.e, b.n).d > 9) continue; for (const [x, y] of corners(b)) { const q = P.nearest(x, y); if (q.s < 0.5 || q.s > P.L - 0.5 || q.d > 7) continue; const [e, n] = P.at(q.s), h = P.heading(q.s), side = (x - e) * Math.cos(h) - (y - n) * Math.sin(h), A = side < 0 ? l : r; for (let i = Math.floor(q.s / 2) - 1; i <= Math.ceil(q.s / 2) + 1; i++) if (i >= 0 && i < N) A[i] = Math.min(A[i], Math.max(0, q.d - 0.2)); } }
  const calm = (A) => A.map((_, i) => { let v = 1e9; for (let k = -3; k <= 3; k++) v = Math.min(v, A[Math.max(0, Math.min(N - 1, i + k))]); return v; }), ease = (A) => { for (let i = 1; i < N; i++) A[i] = Math.min(A[i], A[i - 1] + 0.17); for (let i = N - 2; i >= 0; i--) A[i] = Math.min(A[i], A[i + 1] + 0.17); return A; }; // narrows gently, so that nobody is caught beside a parked car
  P.edgeL = l.map((v, i) => (bare[i] ? TURNING : v)); P.edgeR = r.map((v, i) => (bare[i] ? TURNING : v)); // the road itself, for src/watch.js: roomL and roomR close in some metres before every junction, so that everybody falls into line there, but the road does not
  P.roomL = ease(calm(l)); P.roomR = ease(calm(r)); for (let i = 0; i < N; i++) if (bare[i]) { P.edgeL[i] = Math.max(TURNING, P.roomL[i]); P.edgeR[i] = Math.max(TURNING, P.roomR[i]); } /* in the seam between two pieces of road there is as much of it as the drivers are given */ sweeps(P);
}
/** Ways without buses. */
const NOBUS = new Set(['climb', 'down', ...Object.entries(WEST_SIDE ? { ...SHARE, ...ST_SHARE } : {}).filter(([, [sort]]) => sort === 'small').map(([k]) => k)]);
/** How far the longest vehicle of a way reaches to each side of it, one value per 2 m: in a tight bend the corners of a bus swing out up to a metre more than on a straight. People keep off that much (reach in src/people/cross.js). */
function sweeps(P) { const [L, W, wb] = NOBUS.has(P.name) ? [5.9, 2, 3.32] : [10.4, 2.46, 5.4], N = P.roomL.length, l = (P.sweepL = new Float32Array(N)), r = (P.sweepR = new Float32Array(N)); for (let s = wb; s < P.L - wb; s += 1) { const f = P.at(s + wb / 2), b = P.at(s - wb / 2), h = Math.atan2(f[0] - b[0], f[1] - b[1]), x = Math.sin(h), y = Math.cos(h), e = (f[0] + b[0]) / 2, n = (f[1] + b[1]) / 2; for (const a of [1, 0.75, 0.5, 0, -0.5, -0.75, -1]) for (const d of [-1, 1]) { const at = Math.max(0, Math.min(P.L, s + a * L / 2)), pe = e + x * a * L / 2 + y * d * W / 2, pn = n + y * a * L / 2 - x * d * W / 2; let q = 1e9, k = at; for (let t = Math.max(0, at - 3); t <= Math.min(P.L, at + 3); t += 0.5) { const p = P.p[Math.round(t / STEP)] || P.p[P.p.length - 1], D = (p[0] - pe) ** 2 + (p[1] - pn) ** 2; if (D < q) { q = D; k = t; } } const A = d < 0 ? l : r, i = Math.round(k / 2); for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < N) A[j] = Math.max(A[j], Math.sqrt(q)); } } }

/** Where traffic is held up when the roads are full: police at the circle let one side go at a time, and the road beyond the route is full. [paths, near this point, turn: 0 or 1 go in opposite halves] */
const HOLD = [[['east', 'out', 'down', 'back'], [297, 79], 0], [['west', 'climb', 'balm', 'thru'], [344, 107], 1], [['west', 'balm', 'thru'], [-52, -5], 0], [gf(['climb', 'ks', 'thru']), [-326, -565], 1], [gf(['kn', 'down', 'back']), [-316, -418], 0], [gf(['kn', 'back']), [-392, -254], 1]];
/** The signals of Hampankatta Junction, one round in seconds: Balmatta Road both ways, then KS Rao Road, then a while for people on foot. Lengths estimated. [way, where it waits, green from, green to] */
const BAL = [0, 42], KSR = [46, 74]; // KS Rao Road had 21 seconds: too few for those who come, half a minute of queue stood there at all times
export const SIGNALS = SOUTH ? HK.stops.flatMap(([k, e, n, side]) => named([k]).map((w) => [w, [e, n], ...(side === 'ksr' ? KSR : BAL)])) : [];
if (MALL) SIGNALS.push(...mallSignals()); // Lalbagh and the T-junction at the mall
export class Traffic extends TrafficRules {
  /** fleet: [{kind, L, W, wb, path, off, v0, s, lane}], still: boxes that never move. jam: 0 the road beyond is free, 1 it hardly moves */
  constructor(fleet, still = [], { jam = 0 } = {}) {
    super();
    still = [...still, ...IN_ROAD];
    this.paths = makePaths(); this.still = still; this.guests = []; this.jam = jam; this.t = 0; const all = Object.values(this.paths);
    for (const P of all) { rooms(P, all, still); P.still = Array.from({ length: Math.ceil(P.L / 10) + 1 }, () => []); for (const b of still) { const q = P.nearest(b.e, b.n); if (q.d > 12) continue; const k = Math.floor(q.s / 10); for (let i = k - 1; i <= k + 1; i++) P.still[i]?.push(b); } }
    this.held = []; for (const P of all) P.holds = []; HOLD.forEach(([names, at], i) => { for (const k of names) { const q = this.paths[k].nearest(...at); if (q.d < 9) this.paths[k].holds.push({ i, s: q.s }); } });
    for (const P of all) P.lights = []; for (const [k, at, from, to] of SIGNALS) { const q = this.paths[k].nearest(...at); if (q.d < 9) this.paths[k].lights.push({ s: q.s, from, to }); }
    for (const [name, side] of [['east', -1], ['down', -1], ['back', -1], ['out', 1]]) { const P = this.paths[name]; (P.keep ||= []).push([P.nearest(262, 61).s, P.nearest(314, 88).s, side, 0.55]); } // before the Bunts Hostel circle everyone picks a side: Kadri to the left, Balmatta to the right
    for (const [name, side] of [...gf(['kn']).map((k) => [k, -1]), ['back', -1], ['down', 1]]) { const P = this.paths[name]; (P.keep ||= []).push([P.nearest(-360, -272).s, P.nearest(-398, -259).s, side, 0.8]); } // and before the gap in the divider by Bishop's House: turning round on the right, straight on past them on the left
    if (SOUTH) for (const [name, side] of [['hup', 1], ...named(['hksrn']).map((k) => [k, -1])]) { const P = this.paths[name]; (P.keep ||= []).push([P.nearest(-366, -946).s, P.nearest(-306, -880).s, side, 0.85]); } // and before Hampankatta Junction: into KS Rao Road on the left, up Balmatta Road on the right
    if (SOUTH) for (const [name, side] of [['htheresa', -1], ['heast', 1], ['hdown', 1]]) { const P = this.paths[name]; (P.keep ||= []).push([P.nearest(-246, -828).s, P.nearest(-290, -877).s, side, 0.85]); } // the same coming down Balmatta Road: into Mother Theresa Road on the left, straight on to the right. An SUV and a rickshaw had shut the junction for good
    if (MALL) for (const [from, to, left, right] of [ // and at Lalbagh and at the mall, on every arm: a car turning left into Lalbagh Road stood to the right of a motorcycle going straight on, each in the way of the other, and the junction was shut for two and a half minutes
      [[-478, 1093], [-425, 1112], ['gfn'], ['gfo']], [[-352, 1100], [-412, 1104], ['gfi'], ['gfs']], [[-385, 1152], [-409, 1121], ['gft'], ['gfm']],
      [[-682, 1128], [-665, 1084], ['gfn'], ['ks', 'east', 'out']], [[-655, 1000], [-665, 1044], ['west', 'balm', 'kn'], ['gfo']], [[-595, 1072], [-644, 1060], ['gfi'], ['gfm']]])
      for (const [names, side] of [[left, -1], [right, 1]]) for (const k of names) { const P = this.paths[k], a = P.nearest(...from), b = P.nearest(...to); if (b.d < 9 && b.s > a.s) (P.keep ||= []).push([a.s, b.s, side, 0.7]); }
    for (const [at, left, right] of FORKS) for (const [names, side] of [[left, -1], [right, 1]]) for (const k of names) { const P = this.paths[k], q = P?.nearest(...at); if (q && q.d < 9) (P.keep ||= []).push([Math.max(0, q.s - 46), q.s + 2, side, 0.7]); }
    for (const P of all) P.stops = STOPS.filter((q) => this.paths[q[0]] === P).map((q) => P.nearest(...q[1]).s).sort((a, b) => a - b);
    this.give = GIVE.map((G) => {
      const M = this.paths[G.P], cross = G.with.map((name) => { const P = this.paths[name], near = (i) => P.nearest(...M.p[i]).d < (G.wide || 2.5), inside = (i) => i >= 0 && Math.hypot(M.p[i][0] - G.at[0], M.p[i][1] - G.at[1]) <= G.r; let first = 0; if (!G.box) for (let i = 1; i < M.p.length; i++) if (inside(i) && near(i) && !near(i - 1)) { first = i; break; } /* a bus of the stand passes the same place twice, first in one lane with the others: the rule is for the time it comes in from the side */ let best = 1e9, a = null, b = 0, a1 = 0, b0 = 1e9, b1 = 0, done = false; for (let i = first; i < M.p.length; i++) { const [e, n] = M.p[i]; if (G.box ? e < G.box[0] || e > G.box[1] || Math.abs(n - G.at[1]) > 14 : Math.hypot(e - G.at[0], n - G.at[1]) > G.r) continue; const q = P.nearest(e, n); if (G.box ? q.d < best - 0.02 : q.d < (G.wide || 2.5) && a === null) { best = q.d; a = i * STEP; b = q.s; } if (!G.box && a !== null && !done) { if (q.d < (G.wide || 2.5) && i * STEP - a <= (G.wide ? 20 : 16)) { a1 = i * STEP; b0 = Math.min(b0, q.s); b1 = Math.max(b1, q.s); } else done = true; } } if (G.box) { a1 = a; b0 = b1 = b; } return a === null ? null : { name, mine: a, mineEnd: a1, other: b0, otherEnd: b1, room: G.box ? 5 : 1.5, merge: !!G.merge?.includes(name) }; }).filter(Boolean);
      const first = Math.min(...cross.filter((c) => !c.merge).map((c) => c.mine)), line = G.lit ? Math.max(...M.lights.filter((l) => l.s < first).map((l) => l.s)) : null; return { P: M, cross, lit: G.lit, stop: G.lit ? line : first - (G.back || (G.box ? 4.2 : 2.6)), end: Math.max(...cross.map((k) => k.mineEnd)), let: null, since: 0 };
    });
    for (const G of this.give) G.spot = G.P.at(G.stop);
    // Nobody who goes straight on passes to the right of somebody who waits to turn right out of the same lane: a scooter that had squeezed in there stood in the way of the car, the car in the way of the scooter, and KS Rao Road was shut for good behind them.
    const turned = (P, a, b) => { const x = P.heading(b) - P.heading(a); return Math.atan2(Math.sin(x), Math.cos(x)); };
    for (const G0 of this.give) { const G = isFinite(G0.stop) || !G0.cross.length ? G0 : { P: G0.P, stop: Math.min(...G0.cross.map((k) => k.mine)) - 2.6, end: Math.max(...G0.cross.map((k) => k.mineEnd)) }; if (!isFinite(G.stop)) continue; if (turned(G.P, G.stop - 6, Math.min(G.P.L, G.end + 4)) < 0.6) continue; for (const Q of Object.values(this.paths)) { if (Q === G.P || !Q.roomR) continue; const q = Q.nearest(...G.P.at(G.stop - 6)); if (q.d > 1 || Math.cos(Q.heading(q.s) - G.P.heading(G.stop - 6)) < 0.95 || Math.abs(turned(Q, q.s, Math.min(Q.L, q.s + 6 + G.end - G.stop + 4))) > 0.35) continue; for (let i = Math.max(0, Math.round((q.s - 18) / 2)); i <= Math.min(Q.roomR.length - 1, Math.round((q.s + 14) / 2)); i++) if (Q.roomR[i] > 0.3) { Q.roomR[i] = 0.3; if (globalThis.process?.env.TELL) console.log('keep left', Q.name, 'at', Q.at(i * 2).map((x) => x.toFixed(0)).join(), 'of', G.P.name); } } }
    this.cars = fleet.map((f, i) => ({ id: i, off: 0, v0: 8, a: 0, steer: 0, out: false, wait: 0, held: 0, think: (i % 10) * 0.1, ...f, v: 0, roll: 0 })); this.all = this.cars; for (const c of this.cars) { c.P = this.paths[c.path]; c.s = Math.min(c.s, c.P.L - c.L); c.v = c.v0 * 0.7; if (c.lane !== undefined) c.off = this.aim(c, c.s); this.pose(c); }
    // Nobody starts out inside another vehicle or standing in a crossing.
    const put = []; for (const c of this.cars) { let k = 0; for (; k < 500 && (this.blocked(c, c.box, 0.8, put) || this.inCrossing(c)); k++) { c.s += 2; if (c.s > c.P.L - c.L) c.s = c.L; if (c.lane !== undefined) c.off = this.aim(c, c.s); this.pose(c); } if (k >= 500) { c.out = true; c.wait = 2 + c.id % 9; } else put.push(c); }
  }
  get holdTable() { return HOLD; }
}

// ---- a small repeatable dice, so the street is the same every time
let seed = 1; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, rr = (a, b) => a + (b - a) * rnd();
const POLES = PLACES.flatMap((p) => p.poles || []), TREES = PLACES.flatMap((p) => p.trees || []); void roads;

// ---- parking: metres and compass degrees. kerbside slots are laid out from the kerb, not by eye.
export function parking(EDGE, lamps = LAMPS_ALL, paths = null, raw = false /* as placed, before SETTLED */) {
  seed = 4242; const out = [], deg = Math.PI / 180, up = (s) => courtPoint(s, 0)[2], add = (kind, e, n, h, L, W, o = {}) => out.push({ kind, e, n, h, L, W, ...o });
  const free = (e, n, h, L, W, pad = 0.1) => { const b = boxOf(e, n, h, L, W, pad); return !out.some((o) => overlap(b, boxOf(o.e, o.n, o.h, o.L, o.W))) && !lamps.some((l) => overlap(b, boxOf(l.e, l.n, 0, 0.5, 0.5))) && !POLES.some((l) => overlap(b, boxOf(l[0], l[1], 0, 0.5, 0.5))) && !TREES.some((t) => overlap(b, boxOf(t.e, t.n, 0, 1.1, 1.1))); };
  const kerb = (kind, s, L, W, dir, o) => { const p = courtPoint(s, EDGE.kerbL + W / 2 + 0.28); add(kind, p[0], p[1], up(s) + (dir ? 0 : Math.PI), L, W, o); };
  const ways = Object.values(paths || makePaths()), near = (e, n, h, L, W) => ways.some((P) => { const q = P.nearest(e, n); return q.d < 6 && overlap(boxOf(e, n, h, L, W), boxOf(...P.at(q.s), P.heading(q.s), 8, 2.9)); });
  { const a = [8.9, -15], b = [4.6, -16.9], h = Math.atan2(b[0] - a[0], b[1] - a[1]); add('van', 5, -12.8, h, 3.37, 1.41, { v: { windows: '#4f9a63', stripe: '#d99a25' } }); }
  kerb('van', 17.0, 3.37, 1.41, false, { v: { stripe: '#d9772a' } }); kerb('suv', 24.3, 4.0, 1.79, true, { color: '#73777a' });
  // The long row of bikes. Nobody lines them up: gaps, angles and depth differ, some lean the other way, one or two stick out.
  for (let i = 0, s = 28.2; s < 55.6; i++) {
    const lean = rnd() < 0.08 ? rr(-34, -14) : rr(-7, 7), h = up(s) + (76 + lean) * deg; let out2 = rnd() < 0.1 ? rr(0.18, 0.4) : rr(-0.06, 0.12), p = courtPoint(s, EDGE.kerbL + 1.22 + out2);
    for (let k = 0; k < 6 && near(p[0], p[1], h, 2, 0.74); k++) { out2 -= 0.1; p = courtPoint(s, EDGE.kerbL + 1.22 + out2); } // pushed back in if it would stand in the way of traffic
    if (free(p[0], p[1], h, 2, 0.74, 0.07)) add(rnd() < 0.42 ? 'scooter' : 'bike', p[0], p[1], h, 2.0, 0.74, { two: true, i: Math.floor(rnd() * 97) }); s += rnd() < 0.09 ? rr(1.7, 2.6) : rr(0.86, 1.16);
  }
  [['suv', '#262a2f'], ['mpv', '#d6d8d7'], ['hatch', '#8b9298']].forEach(([k, color], i) => kerb(k, 72 + i * 5.6, [4.0, 4.395, 3.85][i], [1.79, 1.735, 1.735][i], true, { color }));
  [['hatch', '#e2e3e2'], ['sedan', '#2c2f34'], ['tall', '#b01c22'], ['suv', '#d9dbdb'], ['hatch', '#5f7f9e']].forEach(([k, color], i) => { const L = [3.85, 3.995, 3.655, 4.0, 3.85][i], W = [1.735, 1.735, 1.62, 1.79, 1.735][i], h = 164 * deg, front = 7.0; add(k, -13.2 - i * 2.72 - Math.sin(h) * L / 2 + [0, 0.14, -0.1, 0.12, -0.05][i], krrCentre(-14) + front + 1.0 + [0, 0.35, -0.2, 0.5, 0.1][i] - Math.cos(h) * L / 2, h + [0, 2.4, -1.6, 1, -3][i] * deg, L, W, { color }); });
  for (let i = 0; i < 3; i++) add(i === 1 ? 'eauto' : 'auto', -29.2 - i * 2.1, krrCentre(-30) + 8.1 + 1.35, 172 * deg, 2.66, 1.3, { empty: i !== 0, i });
  add('scooter', -0.9, 7.7, 256 * deg, 2.0, 0.74, { two: true, i: 31 }); add('bike', 6.2, 8.7, 238 * deg, 2.0, 0.74, { two: true, i: 32 }); add('bike', 9.6, 8.2, 58 * deg, 2.0, 0.74, { two: true, i: 33 });
  for (let i = 0, e = 11.2; e < 22.9; i++) { const n = 8.9 + rr(-0.18, 0.16) - (i % 6 === 4 ? 0.22 : 0), h = (8 + rr(-9, 9) + (i === 9 ? 176 : 0)) * deg; if (free(e, n, h, 2, 0.74, 0.05)) add(i % 5 === 2 || i % 7 === 3 ? 'bike' : 'scooter', e, n, h, 2.0, 0.74, { two: true, i: 40 + i * 3 }); e += rnd() < 0.12 ? rr(1.25, 1.6) : rr(0.8, 0.98); } // about fourteen, May 2025
  add('mpv', 23.6, 5.5, 88 * deg, 4.395, 1.735, { color: '#e9eae9' }); 
  // ---- along the routes: [road, side, from, to, what] from the place data
  const CARS = [['hatch', 3.85, 1.735], ['suv', 4, 1.79], ['tall', 3.655, 1.62], ['sedan', 3.995, 1.735], ['hatch', 3.85, 1.735], ['mpv', 4.395, 1.735], ['bigsuv', 4.33, 1.82]], TONE = ['#dfe1e0', '#8b9298', '#23262b', '#8e1c1e', '#d9dbdb', '#5f7f9e'];
  /** A place with a seed of its own (hosabettu/street.js) draws its vehicles from that, so that adding it moves no vehicle anywhere else. On phones, where it is closed, its vehicles are left out. */
  const drawn = function* () { for (const p of PLACES) { if (p.seed && LEAN.on) continue; const kept = seed; if (p.seed) seed = p.seed; yield p; if (p.seed) seed = kept; } };
  for (const p of drawn()) for (const [id, side, a, b, what] of p.parked || []) {
    const R = road(id), sg = side === 'L' ? -1 : 1, half = sg < 0 ? R.left : R.right, foot = sg < 0 ? R.foot.l : R.foot.r, kept = foot && a < (foot.to ?? 1e9);
    for (let s = a; s < b;) {
      const w = what === 'mixed' ? ['cars', 'bikes', 'bikes', 'autos', 'cars'][Math.floor(rnd() * 5)] : what; let kind, L, W, tilt = 0, o = {}, step;
      if (w === 'bikes') { kind = rnd() < 0.45 ? 'scooter' : 'bike'; L = 2; W = 0.74; tilt = (rnd() < 0.1 ? rr(20, 50) : rr(62, 84)) * (rnd() < 0.06 ? -1 : 1); o = { two: true, i: Math.floor(rnd() * 97) }; step = rnd() < 0.12 ? rr(1.6, 3) : rr(0.8, 1.2); }
      else if (w === 'autos') { kind = rnd() < 0.2 ? 'eauto' : 'auto'; L = 2.66; W = 1.3; tilt = rr(-4, 4) + (rnd() < 0.12 ? rr(8, 16) : 0); o = { empty: rnd() < 0.7, i: Math.floor(rnd() * 5) }; step = L + rr(0.45, 1.5); }
      else if (w === 'trucks') { kind = rnd() < 0.5 ? 'ace' : 'truck'; L = kind === 'ace' ? 3.8 : 5.9; W = kind === 'ace' ? 1.5 : 2; tilt = rr(-2, 2); step = L + rr(0.9, 2.4); }
      else { [kind, L, W] = CARS[Math.floor(rnd() * CARS.length)]; tilt = rr(-2.5, 2.5) + (rnd() < 0.1 ? rr(3, 6) : 0); o = { color: TONE[Math.floor(rnd() * TONE.length)] }; step = L + (rnd() < 0.15 ? rr(2.5, 5) : rr(0.6, 1.6)); }
      const across = w === 'bikes' ? 1.9 : W, r = sg * (kept ? half - across / 2 - rr(0.12, 0.34) : half + across / 2 - rr(0.1, 0.55)), q = R.at(Math.min(s + step / 2, R.length - 0.5), r), h = q[3] + (sg < 0 ? 0 : Math.PI) + tilt * deg; s += step; if (free(q[0], q[1], h, L, W, 0.12) && !near(q[0], q[1], h, L, W)) add(kind, q[0], q[1], h, L, W, o);
    }
  }
  // Vehicles stood off the road, each where a photograph shows one: [kind, e, n, compass degrees, extras]
  for (const p of drawn()) for (const [kind, e, n, deg0, o = {}] of p.standing || []) { const [L, W] = kind === 'mpv' ? [4.395, 1.735] : kind === 'van' ? [3.37, 1.41] : SIZE[kind === 'eauto' ? 'auto' : kind], h = (deg0 + rr(-4, 4)) * deg, x = e + rr(-0.12, 0.12), y = n + rr(-0.12, 0.12); if (free(x, y, h, L, W, 0.1) && !near(x, y, h, L, W)) add(kind, x, y, h, L, W, { ...(kind === 'bike' || kind === 'scooter' ? { two: true, i: Math.floor(rnd() * 97) } : kind === 'auto' || kind === 'eauto' ? { empty: rnd() < 0.7, i: Math.floor(rnd() * 5) } : { color: TONE[Math.floor(rnd() * TONE.length)] }), ...o }); }
  if (raw) return out; // where a floor was built at a parking place: on it, beside it, or not at all (scripts/settle-parked.mjs)
  return out.filter((p) => { const q = SETTLED.vehicles.find((q) => Math.abs(q.e - p.e) < 0.02 && Math.abs(q.n - p.n) < 0.02); if (q?.to) [p.e, p.n] = q.to; if (q?.up !== undefined) p.y = q.up; return !q?.off; });
}
// kind, path, start, side offset, speed, length, width, wheelbase, two-wheeler
const SIZE = { bus: [10.4, 2.46, 5.4, 7.4], busNight: [10.4, 2.46, 5.4, 7.4], busRose: [10.4, 2.46, 5.4, 7.2], busCollege: [10.4, 2.46, 5.4, 7.4], suv: [4, 1.79, 2.5, 8.6], auto: [2.66, 1.3, 2, 7.2], bike: [2.02, 0.74, 1.32, 8.6], scooter: [1.78, 0.74, 1.23, 8], hatch: [3.85, 1.735, 2.45, 8.7], ace: [3.8, 1.5, 2.1, 7.6], gas: [3.25, 1.34, 2.3, 6.6], ape: [3.25, 1.34, 2.3, 6.4], sedan: [3.995, 1.735, 2.45, 8.7], truck: [5.9, 2, 3.32, 6.8], bigsuv: [4.33, 1.82, 2.67, 8.2], tall: [3.655, 1.62, 2.435, 8] };
// The first ones are always out; a slower device drops them from the end. Numbers are metres along the path.
export const FLEET = [
  ['bus', 'west', 470], ['auto', 'east', 330], ['suv', 'west', 500], ['bike', 'west', 520, -1.5], ['auto', 'climb', 530], ['scooter', 'climb', 560, -0.6], ['bike', 'down', 700, 0.35], ['hatch', 'east', 290], ['bus', 'ks', 180], ['auto', 'kn', 200], ['tall', 'down', 640], ['busRose', 'kn', 330], ['scooter', 'ks', 240, -1.5], ['hatch', 'ks', 270], ['auto', 'east', 420],
  ['busNight', 'east', 250], ['auto', 'west', 610], ['sedan', 'climb', 800], ['auto', 'down', 480], ['gas', 'east', 350], ['bike', 'kn', 140, -1.6], ['suv', 'kn', 60], ['auto', 'ks', 330], ['bigsuv', 'climb', 640], ['truck', 'east', 200], ['scooter', 'east', 390, -1.6], ['ace', 'west', 560], ['hatch', 'balm', 40], ['auto', 'balm', 120], ['bike', 'out', 560, -1.2], ['auto', 'out', 640],
  ['bus', 'west', 660], ['sedan', 'kn', 260], ['bike', 'ks', 90, 0.8], ['auto', 'climb', 960], ['hatch', 'down', 260], ['scooter', 'down', 120, -0.5], ['ape', 'ks', 40], ['suv', 'east', 540], ['auto', 'west', 180], ['bike', 'west', 260, 0.9], ['scooter', 'west', 330, -1.5], ['tall', 'east', 700], ['hatch', 'west', 380], ['auto', 'kn', 420], ['bike', 'climb', 720, 0.4], ['ace', 'ks', 420], ['sedan', 'west', 90], ['auto', 'east', 120], ['bike', 'east', 480, 1.0], ['hatch', 'kn', 20], ['scooter', 'kn', 370, 1.1], ['bus', 'east', 30], ['bigsuv', 'out', 420], ['auto', 'down', 380], ['bike', 'balm', 200, -1.4],
].map(([kind, path, s, off = 0]) => { const [L, W, wb, v0] = SIZE[kind]; return { kind, path, s, off, v0: v0 * (0.92 + ((s * 7) % 17) / 100), L, W, wb, two: kind === 'bike' || kind === 'scooter' }; });

// ---- more of it
/** Which kinds come how often, per path. No bus on Court Road: none was seen there in Street View (May 2025). Shares by eye from Street View and the drives in data/sources.js. */
const MIX = [['bike', 24], ['scooter', 22], ['auto', 19], ['hatch', 10], ['suv', 6], ['sedan', 5], ['tall', 4], ['bigsuv', 3], ['ace', 2], ['ape', 1], ['gas', 1], ['truck', 1], ['bus', 3], ['busRose', 1], ['busNight', 1], ['busCollege', 1]], ROUTES = [['east', 18], ['west', 18], ['climb', 16], ['down', 16], ['ks', 8], ['kn', 8], ['out', 9], ['balm', 9], ['thru', 9], ['back', 9], ['jin', 4], ['jout', 4]];
/** How busy, against the 55 vehicles of FLEET: a day in Mangaluru by the hour. Estimated; evenings worst (as people who know the city say). */
const DAY = [0.4, 0.3, 0.25, 0.25, 0.3, 0.5, 1, 2.2, 3.5, 3.9, 3.6, 3.4, 3.5, 3.5, 3.3, 3.5, 4, 4.7, 5.1, 5, 4.1, 2.9, 1.5, 0.7];
export const LEVELS = { auto: null, light: [1, 0], normal: [3.2, 0.05], heavy: [4.4, 0.45], jam: [5.4, 1] };
/** {k, jam}: how many times the basic fleet, and how full the road beyond is. */
const LONGER = 1.2, /* the ways got longer with PVS Circle and Inland Ornate: that many more vehicles keep the street as full as before */ BASE = { east: 1050, out: 1000, west: 1060, balm: 990, climb: 1625, down: 1720, ks: 1160, kn: 1250, thru: 1925, back: 1955, jin: 1000, jout: 1050 };
/** Shares and lengths of the ways, worked out from the ways themselves on computers; the stream over Jyoti Circle has its own share (dense in Street View, share by eye). The number of vehicles stays the same: a fifth more of them brought people under vehicles at the gap on MG Road (check-people heavy). QUICK: how much a way that has grown since BASE adds to its share. Phones keep BASE. */
const QUICK = 0.25; let grown = null; const ways = () => (grown ||= !FAR ? { routes: ROUTES, len: BASE, more: 1 } : (() => { const P = makePaths(), len = Object.fromEntries(Object.entries(P).map(([k, q]) => [k, q.L - 12])), sum = (R) => R.reduce((a, [, w]) => a + w, 0);
  // Hampankatta: every way that goes on to it gets as many more vehicles as it got longer since WAS, and the whole fleet grows by the same (`more`), so the older streets stay exactly as full as they were
  const old = [...ROUTES.map(([k, w]) => [k, w * (1 + Math.max(0, (SOUTH ? WAS[k] : len[k]) / BASE[k] - 1) * QUICK)]), ['jyb', 9]]; if (!SOUTH) return { routes: old, len, more: 1 };
  const routes = [...old.map(([k, w]) => [k, WAS[k] && len[k] > WAS[k] + 9 ? w * len[k] / WAS[k] * FEWER[k === 'climb' || k === 'down' ? 0 : 1] : w]), ...(MALL ? SHARES : []), ['hdown', 6], ['hup', 3], ['heast', 4], ['hlink', 1], ['htheresa', 2]].map(([k, w]) => [k, w * (FULLER[k] ?? 1)]); return { routes, len, more: sum(routes) / sum(old) / (1 - PART) }; })());
/** The long ways had been left with so few vehicles that MG Road, Inland Ornate and Balmatta Road stood at a fifth to two thirds of what the pictures of May 2025 show (scripts/check-streetview-traffic.mjs, counted in 70 of them). That many times more drive there now; State Bank, the clock tower and KS Rao Road were about right. */
const FULLER = MALL ? { east: 1.4, west: 1.4, out: 1.4, balm: 1.4, kn: 2, gfo: 2, jout: 2, back: 2, down: 0.8, ks: 1.2, gfi: 1.2, jin: 1.2, thru: 1.2, climb: 0.6, hdown: 5, hup: 6, heast: 4, hlink: 6, htheresa: 34 } : {}; // htheresa: Balmatta Road down to the junction and into Mother Theresa Road, where the pictures show six vehicles and there was none; more of heast or hdown instead would fill the clock tower
/** Kinds that differ from the rest, from the same count. MG Road: two cars or buses for every two- or three-wheeler; here a little fewer, since small ones far off are easily missed in a picture. Hampankatta: most autos of all. */
const CARS = [['bike', 16], ['scooter', 14], ['auto', 14], ['hatch', 18], ['suv', 12], ['sedan', 9], ['tall', 6], ['bigsuv', 5], ['ace', 3], ['ape', 1], ['gas', 1], ['truck', 2], ['bus', 3], ['busRose', 1], ['busNight', 1], ['busCollege', 1]], AUTOS = [['bike', 13], ['scooter', 12], ['auto', 30], ['hatch', 13], ['suv', 9], ['sedan', 6], ['tall', 4], ['bigsuv', 3], ['ace', 2], ['ape', 1], ['gas', 1], ['truck', 1], ['bus', 5], ['busRose', 1], ['busNight', 1]];
const KINDS = MALL ? { ...Object.fromEntries(['east', 'west', 'out', 'balm', 'gfn', 'gfm', 'gfs', 'gft', 'gfi', 'gfo'].map((k) => [k, CARS])), ...Object.fromEntries(['hdown', 'hup', 'heast', 'htheresa'].map((k) => [k, AUTOS])) } : {};
/** Share of all vehicles that drive round State Bank. They are put between the others, so the older streets keep exactly theirs. */
const SUM = (o) => Object.values(o).reduce((a, [, w]) => a + w, 0), PART = WEST_SIDE ? (MALL ? 0.115 : 0.22) * (STATION ? 1 + SUM(ST_SHARE) / SUM(SHARE) : 1) /* those on Railway Station Road come on top */ : 0, HERE = Object.entries(STATION ? { ...SHARE, ...ST_SHARE } : SHARE).map(([k, [, w]]) => [k, w]);
const KIND_OF = { ...SHARE, ...ST_SHARE };
/** On a longer way fewer vehicles are waiting to set out again, so more of them are on the road at once: these shares, Court Road's ways and the others, keep the older streets about as full as before (counted at Bunts Hostel, City Centre and PVS Circle, before and after). */
const FEWER = [0.9, 0.66];
/** Lengths of the ways before they went on to Hampankatta. */
const WAS = { east: 1662, out: 2083, west: 1682, balm: 2124, climb: 1620, down: 1717, ks: 1733, kn: 1755, jin: 1358, jout: 1391, thru: 1922, back: 1954 };
export function busy(level, hour = 12) { const L = LEVELS[level]; const more = LONGER * ways().more; if (L) return { k: L[0] * more, jam: L[1] }; const h = ((hour % 24) + 24) % 24, i = Math.floor(h), f = h - i, k = DAY[i] + (DAY[(i + 1) % 24] - DAY[i]) * f; return { k: k * more, jam: Math.max(0, Math.min(0.9, (k - 3.3) * 0.48)) }; }
/** Where only the vehicles near the viewer really drive, the queues further on that hold them up are missing. That many times more vehicles keep the street as full as with everybody driving (scripts/check-near.mjs). MOST: vehicles there can be at once. */
export const AROUND = 1.35, MOST = WEST_SIDE ? 1080 : FAR ? 620 : 470; // a good fifth drives round State Bank
/** The basic fleet and more behind it, always the same ones in the same order. */
export function crowdFleet(n) {
  const keep = seed; seed = 977; const pick = (T) => { let x = rnd() * T.reduce((a, t) => a + t[1], 0); for (const t of T) if ((x -= t[1]) < 0) return t[0]; return T[0][0]; }, { len, routes } = ways(), out = []; let west = 0, own = 7331; const other = (f) => { const was = seed; seed = own; const v = f(); own = seed; seed = was; return v; };
  const add = (f, i) => { const home = f.two ? (rnd() < 0.3 ? rr(0.3, 1) : rr(-1, -0.1)) : f.L > 6 ? rr(-0.25, 0.1) : rnd() < 0.42 ? rr(0.35, 1) : rr(-0.8, 0.1); out.push({ ...f, off: 0, lane: home, home, i }); };
  for (let i = 0; i < n; i++) { if (i >= FLEET.length && Math.floor(i * PART) > west) { west++; other(() => { const path = pick(HERE), kind = KIND_OF[path][0] === 'bus' ? pick([['bus', 3], ['busRose', 1], ['busNight', 1]]) : pick(KIND_OF[path][0] === 'small' ? MIX.filter(([q]) => !q.startsWith('bus')) : MIX), [L, W, wb, v0] = SIZE[kind]; add({ kind, path, s: rnd() * len[path], off: 0, v0: v0 * rr(0.78, 1.02), L, W, wb, two: kind === 'bike' || kind === 'scooter' }, i); }); continue; }
    if (i < FLEET.length) { add(FLEET[i], i); continue; } const path = pick(routes); let kind = pick(KINDS[path] || MIX); if (kind.startsWith('bus') && (path === 'climb' || path === 'down')) kind = 'auto'; const [L, W, wb, v0] = SIZE[kind]; add({ kind, path, s: rnd() * len[path], off: 0, v0: v0 * rr(0.78, 1.02), L, W, wb, two: kind === 'bike' || kind === 'scooter' }, i); }
  seed = keep; return out;
}
