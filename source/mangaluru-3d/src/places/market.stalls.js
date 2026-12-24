// The market of State Bank, stalls and rows of them. Numbers only; market.draw.js draws them. The kinds stand in market.kinds.js, carts and sheets and scales in market.things.js, goods in market.goods.js.
//
// How to call it:
//   const s = stall('vegground', 12);                         one stall; the same kind and seed always give the same stall. s.w, s.d: its size in metres, s.people: where sellers and buyers are
//   const s = stall('fishslab', 3, { w: 2.6, d: 1.6, roof: false, month: 10 });      a size of your own; roof: false where a hall is over it already
//   const L = row(['vegground', 'vegcrates', 'onions'], 41, { R: road('sb-market'), side: -1, from: 26, to: 124, off: 0.5 }, { walk: 1.5 });      a row along a road, `off` metres behind its kerb, front to the road
//   const L = row('clothestable', 7, { pts: [[e, n], [e, n], ...], side: 1 }, { others: L1 });                      along any line: side 1 = the stalls stand right of it and look at it. others: rows it has to keep clear of
//   market.add(L)                                              see market.draw.js
//   problems(L) -> []                                          stalls that touch each other, things that stick out of their place
// seeds: one number (the rest follows from it) or a list with one number for each stall.
//
// KINDS (market.kinds.js) lists what there is. `seen` says what a film or picture showed (film-out/survey-statebank); everything else about a stall is ESTIMATED: which goods, how many, prices, sizes of carts and sheets, colours of crates other than orange, bulbs.
// Frame of a stall: x from left to right as the buyer sees it, z towards the buyer, front edge z = 0, everything behind it. Nothing solid stands before the front edge, so the walking width in front stays free.
import * as THREE from 'three';
import { Lot, dice } from './market.lot.js';
import { KINDS, STALLS } from './market.kinds.js';
export { KINDS, STALLS };

/** One stall. o: w, d its size; roof: 'tarp', 'umbrella', 'sheet', 'none', or false where something is over it already; month 1..12 for what is in season; high: height of its front edge or of a scaffold. */
export function stall(kind, seed = 1, o = {}) {
  const K = KINDS[kind]; if (!K) throw new Error(`there is no stall called "${kind}": ${Object.keys(KINDS).join(', ')}`); const lot = new Lot(seed * 131 + Object.keys(KINDS).indexOf(kind) * 7919), w = o.w ?? lot.r.rr(...K.w), d = o.d ?? lot.r.rr(...K.d); lot.roof = false; K.make(lot, w, d, { month: 10, ...o });
  { const over = reach({ list: lot.list }).front - 0.02; if (over > 0) for (const i of lot.list) { i.m[14] -= over; i.base = [i.base[0], i.base[1] - over]; } if (over > 0) for (const b of lot.bulbs) b.z -= over; } // a gourd or a basket that sticks out: the whole stall goes back by that much
  return { kind, seed, w, d, list: lot.list, people: lot.people, bulbs: lot.bulbs, roofed: lot.roof, seen: K.seen };
}

// ---- rows ----------------------------------------------------------------------------------------------------------------------------------------
/** A line as {at(s) -> [e, n], length}: `off` metres to its side. */
const lineOf = (L) => { if (L.R) { const { R, side = 1, off = 0 } = L; return { from: L.from ?? 0, to: L.to ?? R.length, at: (s) => R.at(s, side * (R.widthAt(s)[side < 0 ? 0 : 1] + off)).slice(0, 2) }; } const P = L.pts, S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const side = L.side ?? 1, off = L.off ?? 0; return { from: L.from ?? 0, to: L.to ?? S[S.length - 1], at(s) { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const [a, b] = [P[i - 1], P[i]], l = S[i] - S[i - 1] || 1, t = (s - S[i - 1]) / l, u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l; return [a[0] + (b[0] - a[0]) * t + v * side * off, a[1] + (b[1] - a[1]) * t - u * side * off]; } }; };
/** Corners of a placed stall; front: metres added before its front edge, side: to left and right. */
export const corners = (p, front = 0, side = 0) => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), W = p.stall.w / 2 + side; return [[-W, front], [W, front], [W, -p.stall.d], [-W, -p.stall.d]].map(([x, z]) => [p.e + x * c + z * s, p.n + x * s - z * c]); };
const apart = (A, B) => { for (const P of [A, B]) for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], x = b[1] - a[1], y = a[0] - b[0], f = (Q) => Q.map((q) => q[0] * x + q[1] * y), [p, q] = [f(A), f(B)]; if (Math.max(...p) <= Math.min(...q) + 1e-6 || Math.max(...q) <= Math.min(...p) + 1e-6) return true; } return false; };
/** Stalls side by side along a line. kinds: one or a list, picked by chance; seeds: a number, or one for each stall.
 *  line: { R: a road of src/route/roads.js, side: -1 left or 1 right, from, to, off: metres behind the kerb } or { pts: [[e, n], ...], side, from, to, off }
 *  gap: metres between two; miss: share of empty places; depth: no stall is deeper; walk: metres before the front that must stay free of `others` (rows placed before) and of `keep` ([[e, n, radius], ...]: posts, doors, trees) */
export function row(kinds, seeds, line, { gap = [0.08, 0.5], miss = 0.06, depth = 9, walk = 1.5, others = [], keep = [], most = 999, ...o } = {}) {
  const K = [kinds].flat(), r = dice(Array.isArray(seeds) ? seeds[0] : seeds), L = lineOf(line), left = (line.side ?? 1) < 0, out = []; let s = L.from + r.rr(0, 0.3), last = null;
  while (s < L.to && out.length < most) {
    const k = out.length, kind = K.length > 1 && last && r.maybe(0.75) ? r.pick(K.filter((q) => q !== last)) : r.pick(K), seed = Array.isArray(seeds) ? seeds[k] : Math.floor(r() * 1e5); if (seed === undefined) break; const M = KINDS[kind], w = o.w ?? r.rr(...M.w), d = Math.min(depth, o.d ?? r.rr(...M.d)); if (r.maybe(miss)) { s += w * r.rr(0.4, 1); continue; } if (s + w > L.to) break;
    let t = s + w; for (let i = 0; i < 6; i++) { const a = L.at(s), b = L.at(t); t += w - Math.hypot(b[0] - a[0], b[1] - a[1]); } const [a, b] = left ? [L.at(s), L.at(t)] : [L.at(t), L.at(s)], yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) + r.near(0, 0.02), back = r.rr(0, 0.08), p = { stall: null, e: (a[0] + b[0]) / 2 + Math.sin(yaw) * -back, n: (a[1] + b[1]) / 2 + Math.cos(yaw) * back, yaw }; p.stall = { w, d };
    const me = corners(p, 0, 0.02), way = corners(p, walk), hit = out.slice(-3).some((q) => !apart(me, corners(q))) || others.some((q) => !apart(way, corners(q)) || !apart(me, corners(q, walk))) || keep.some(([e, n, R]) => { const c = Math.cos(yaw), v = Math.sin(yaw), x = (e - p.e) * c + (n - p.n) * v, z = (e - p.e) * v - (n - p.n) * c; return Math.abs(x) < w / 2 + R && z < R && z > -d - R; }); if (hit) { s += 0.12; continue; }
    p.stall = stall(kind, seed, { ...o, w, d }); out.push(p); last = kind; s = t + r.rr(...gap);
  } return out;
}

// ---- checking ------------------------------------------------------------------------------------------------------------------------------------
const HALF = { ball: [[-1, -1, -1], [1, 1, 1]], rod: [[-1, 0, -1], [1, 1, 1]], long: [[-1, 0, -1], [1, 1, 1]], hand: [[-0.7, -1, -0.1], [0.7, 0.1, 0.8]], fish: [[-0.52, 0, -1], [0.5, 1, 1]], mound: [[-1, 0, -1], [1, 1, 1]], umbrella: [[-0.72, 0.1, -0.72], [0.72, 1, 0.72]], wheel: [[-0.5, -0.5, -0.05], [0.5, 0.5, 0.05]], cloth: [[-0.5, 0, -0.5], [0.5, 0, 0.5]], decal: null, sprite: null, card: [[-0.5, 0, 0], [0.5, 1, 0]], drape: [[-0.5, 0, 0], [0.5, 1, 0]] }, V = new THREE.Vector3(), MM = new THREE.Matrix4();
/** How far the things of a stall reach: {x0, x1, z0, z1, y0, front: furthest solid thing below 1.9 m}. */
export function reach(s) { const b = { x0: 9, x1: -9, z0: 9, z1: -9, y0: 9, front: -9, what: '' }; for (const i of s.list) { const q = i.s in HALF ? HALF[i.s] : [[-0.5, 0, -0.5], [0.5, 1, 0.5]]; if (!q) continue; MM.fromArray(i.m); for (let k = 0; k < 8; k++) { V.set(q[k & 1][0], q[(k >> 1) & 1][1], q[(k >> 2) & 1][2]).applyMatrix4(MM); b.x0 = Math.min(b.x0, V.x); b.x1 = Math.max(b.x1, V.x); b.z0 = Math.min(b.z0, V.z); b.z1 = Math.max(b.z1, V.z); if (i.s !== 'cloth') b.y0 = Math.min(b.y0, V.y); if (V.y < 1.9 && V.y > 0.04 && i.s !== 'cloth' && i.s !== 'umbrella' && V.z > b.front) { b.front = V.z; b.what = i.s; } } } return b; }
/** What is wrong with a row: an empty list when nothing is. */
export function problems(placed, slack = 0.16) { const bad = []; placed.forEach((p, i) => { const s = p.stall, b = reach(s), n = `${s.kind} ${s.seed}`; if (b.front > 0.06) bad.push(`${n}: ${b.what} stands ${b.front.toFixed(2)} m before the front`); if (b.x0 < -s.w / 2 - slack || b.x1 > s.w / 2 + slack) bad.push(`${n}: ${b.x0.toFixed(2)} to ${b.x1.toFixed(2)} m wide in a place of ${s.w.toFixed(2)}`); if (b.z0 < -s.d - slack) bad.push(`${n}: ${(-b.z0).toFixed(2)} m deep in a place of ${s.d.toFixed(2)}`); if (b.y0 < -0.16) bad.push(`${n}: something is ${(-b.y0).toFixed(2)} m in the ground`); for (let j = i + 1; j < placed.length; j++) if (!apart(corners(p), corners(placed[j]))) bad.push(`${n} and ${placed[j].stall.kind} ${placed[j].stall.seed} overlap`); }); return bad; }
