// Lifts the drawn road where a hump or a raised crossing lies (src/route/rises.js). The road's own mesh is cut along the corners of the rise and lifted, so paint, tar and water stay on it by themselves:
// nothing is laid on top, so nothing can flicker, and there is no further draw call. Only the few squares under the rise change, by a few hundred triangles.
import * as THREE from 'three';
import { RISES, rise, within } from './rises.js';

let NEAR = 0.04; const ON = 5e-4; // a corner of the mesh this close to a line of the rise counts as lying on it (set anew for thin ribs); a corner this close to an edge belongs to it
/** Cuts a polygon at x = v (k 0) or y = v (k 1): [what lies below, what lies above], either may be null. A point is { x: [across, along], w: [[corner of the mesh, share], ...] }. */
function split(P, k, v) {
  const D = P.map((p) => { const d = p.x[k] - v; return Math.abs(d) < NEAR ? 0 : d; }); if (D.every((d) => d <= 0)) return [P, null]; if (D.every((d) => d >= 0)) return [null, P]; const lo = [], hi = [];
  P.forEach((p, i) => { const j = (i + 1) % P.length, q = P[j]; if (D[i] <= 0) lo.push(p); if (D[i] >= 0) hi.push(p); if (D[i] * D[j] < 0) { const t = D[i] / (D[i] - D[j]), m = blend([[p, 1 - t], [q, t]]); lo.push(m); hi.push(m); } }); return [lo, hi];
}
/** The point between others. */
function blend(L) { const w = new Map(), x = [0, 0]; for (const [p, t] of L) { x[0] += p.x[0] * t; x[1] += p.x[1] * t; for (const [i, s] of p.w) w.set(i, (w.get(i) || 0) + s * t); } return { x, w: [...w] }; }
const area = (a, b, c) => (b.x[0] - a.x[0]) * (c.x[1] - a.x[1]) - (b.x[1] - a.x[1]) * (c.x[0] - a.x[0]);

/** g: a ground mesh with an index, x = east, z = -north. box: { e0, e1, n0, n1 } it covers. Returns g, changed in place. */
export function raise(g, box) {
  const L = RISES.filter((R) => R.box[1] > box.e0 && R.box[0] < box.e1 && R.box[3] > box.n0 && R.box[2] < box.n1); if (!L.length) return g;
  const A = Object.entries(g.attributes), old = g.attributes.position, V = old.count, more = [], lifted = new Set(), at = old.array; let I = g.index.array;
  for (const R of L) { NEAR = Math.min(0.04, ...R.Y.slice(1).map((q, i) => (q[0] - R.Y[i][0]) / 3));
    const [y0, y1] = [R.Y[0][0], R.Y[R.Y.length - 1][0]], polys = [], fresh = [], place = new Map(), en = (v) => (v < V ? [at[v * 3], -at[v * 3 + 2]] : more[v - V].en), spot = (v) => { let p = place.get(v); if (!p) place.set(v, (p = { x: within(R, ...en(v)), w: [[v, 1]], v })); return p; };
    // the squares under the rise are cut along its corners; those that share an edge with them only take over the new points on it, so no gap opens
    const n3 = I.length / 3, gone = new Uint8Array(n3), touched = new Set(), edges = new Set(), edge = (a, b) => (a < b ? a + ',' + b : b + ',' + a), T3 = (i) => [I[i * 3], I[i * 3 + 1], I[i * 3 + 2]];
    const E = new Float32Array(V + more.length), S = new Float32Array(V + more.length); for (let v = 0; v < E.length; v++) [E[v], S[v]] = v < V ? [at[v * 3], -at[v * 3 + 2]] : more[v - V].en; const past = (X, a, b, c, lo, hi) => (X[a] < lo && X[b] < lo && X[c] < lo) || (X[a] > hi && X[b] > hi && X[c] > hi);
    for (let i = 0; i < n3; i++) { if (past(E, I[i * 3], I[i * 3 + 1], I[i * 3 + 2], R.box[0], R.box[1]) || past(S, I[i * 3], I[i * 3 + 1], I[i * 3 + 2], R.box[2], R.box[3])) continue; const t = T3(i), T = t.map(spot), out = (f) => T.every((p) => f(p.x)); if (out((x) => x[0] < NEAR) || out((x) => x[0] > R.L - NEAR) || out((x) => x[1] < y0 + NEAR) || out((x) => x[1] > y1 - NEAR)) continue;
      gone[i] = 1; t.forEach((v, k) => { touched.add(v); edges.add(edge(v, t[(k + 1) % 3])); }); let P = T; for (const [k, v, side] of [[0, 0, 0], [0, R.L, 1], [1, y0, 0], [1, y1, 1]]) { const q = split(P, k, v); if (q[side]) polys.push(q[side]); P = q[1 - side]; if (!P) break; } if (!P) continue;
      let Z = [P]; for (const [k, C] of [[0, R.X], [1, R.Y]]) for (const [v] of C.slice(1, -1)) Z = Z.flatMap((q) => split(q, k, v).filter(Boolean)); polys.push(...Z); }
    if (!polys.length) continue; for (let i = 0; i < n3; i++) if (!gone[i] && (touched.has(I[i * 3]) || touched.has(I[i * 3 + 1]) || touched.has(I[i * 3 + 2]))) { const t = T3(i); if (t.some((v, k) => edges.has(edge(v, t[(k + 1) % 3])))) { gone[i] = 1; polys.push(t.map(spot)); } }
    // points that fall together become one
    const all = [], one = (p) => { const f = all.find((q) => Math.abs(q.x[0] - p.x[0]) < ON && Math.abs(q.x[1] - p.x[1]) < ON); if (f) { if (p.v !== undefined && f.v === undefined) f.v = p.v; return f; } const c = { ...p }; all.push(c); return c; }, shapes = polys.map((P) => P.map(one).filter((p, i, a) => p !== a[(i + 1) % a.length])).filter((P) => P.length > 2);
    const index = (p) => { if (p.v !== undefined) return p.v; const q = [0, 0]; for (const [i, t] of p.w) { const s = en(i); q[0] += s[0] * t; q[1] += s[1] * t; } p.v = V + more.length; more.push({ en: q, w: p.w }); return p.v; }, tri = (a, b, c) => { const t = [index(a), index(b), index(c)]; fresh.push(...t); for (const v of t) lifted.add(v); };
    for (const P of shapes) {
      const Q = P.flatMap((p, i) => { const q = P[(i + 1) % P.length], dx = q.x[0] - p.x[0], dy = q.x[1] - p.x[1], l = Math.hypot(dx, dy); return [p, ...all.map((o) => { const x = o.x[0] - p.x[0], y = o.x[1] - p.x[1], t = (x * dx + y * dy) / l; return o !== p && o !== q && t > 0 && t < l && Math.abs(x * dy - y * dx) / l < ON ? [t, o] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map((z) => z[1])]; }), n = Q.length;
      if (n === 3) { tri(...Q); continue; } let way = 0, best = null; for (let i = 1; i < n - 1; i++) way += area(Q[0], Q[i], Q[i + 1]); way = Math.sign(way); // from the corner that leaves the best shaped triangles; if every one leaves a flat one, from the middle
      for (let c = 0; c < n; c++) { let m = 1e9; for (let i = 1; i < n - 1; i++) m = Math.min(m, way * area(Q[c], Q[(c + i) % n], Q[(c + i + 1) % n])); if (!best || m > best.m) best = { m, c }; }
      if (best.m > 1e-4) for (let i = 1; i < n - 1; i++) tri(Q[best.c], Q[(best.c + i) % n], Q[(best.c + i + 1) % n]); else { const m = blend(Q.map((p) => [p, 1 / n])); for (let i = 0; i < n; i++) tri(m, Q[i], Q[(i + 1) % n]); }
    }
    const kept = []; for (let i = 0; i < n3; i++) if (!gone[i]) kept.push(I[i * 3], I[i * 3 + 1], I[i * 3 + 2]); I = kept.concat(fresh);
  }
  // new corners take everything from the ones they lie between, then all of them go up and lean with the rise
  const N = V + more.length; for (const [name, a] of A) { const z = a.itemSize, o = new a.array.constructor(N * z); o.set(a.array); more.forEach((p, i) => { for (let k = 0; k < z; k++) { let s = 0; for (const [v, t] of p.w) s += o[v * z + k] * t; o[(V + i) * z + k] = s; } }); g.setAttribute(name, new THREE.BufferAttribute(o, z, a.normalized)); }
  const P = g.attributes.position.array, Q = g.attributes.normal?.array, F = g.attributes.flo?.array, d = 0.03;
  for (const v of lifted) { const e = P[v * 3], n = -P[v * 3 + 2], h = rise(e, n), x = (rise(e + d, n) - rise(e - d, n)) / (2 * d), y = (rise(e, n + d) - rise(e, n - d)) / (2 * d); if (!h && !x && !y) continue; P[v * 3 + 1] += h; if (F) F[v * 3 + 2] -= h; /* water does not stand up there */
    if (Q) { const k = Q[v * 3 + 1] || 1, a = Q[v * 3] / k - x, c = Q[v * 3 + 2] / k + y, l = Math.hypot(a, 1, c); Q[v * 3] = a / l; Q[v * 3 + 1] = 1 / l; Q[v * 3 + 2] = c / l; } }
  g.setIndex(new THREE.BufferAttribute(N < 65536 ? Uint16Array.from(I) : Uint32Array.from(I), 1)); return g;
}
