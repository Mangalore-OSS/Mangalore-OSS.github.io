// One pass against z-fighting. Two faces flicker when they lie in (almost) the same plane, face the same
// way and overlap. This finds every such pair, keeps the larger face where it is and lifts the smaller one
// clear of it. Run it again afterwards and it should find nothing: that is the check.
import * as THREE from 'three';

const clipArea = (A, B) => { // overlap area of two 2D triangles (Sutherland-Hodgman)
  let P = A; const s = Math.sign((B[1][0] - B[0][0]) * (B[2][1] - B[0][1]) - (B[1][1] - B[0][1]) * (B[2][0] - B[0][0])) || 1;
  for (let i = 0; i < 3 && P.length; i++) { const a = B[i], b = B[(i + 1) % 3], side = (p) => s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), O = []; for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], x = side(p), y = side(q); if (x >= 0) O.push(p); if (x * y < 0) { const t = x / (x - y); O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } P = O; }
  let r = 0; for (let i = 1; i < P.length - 1; i++) r += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i][1] - P[0][1]) * (P[i + 1][0] - P[0][0]); return Math.abs(r) / 2;
};
const Q = new Float64Array(9); // the three corners at hand
/** The ways a direction can be rounded: near the border between two numbers, both. */
const turns = (v) => { const q = v * 90, r = Math.round(q), f = q - r; return f > 0.4 ? [r, r + 1] : f < -0.4 ? [r, r - 1] : [r]; };
/** What is kept under this direction. One that is there already under the neighbouring number is taken, so that parallel faces always meet. */
const under = (M, nx, ny, nz, make) => { for (const x of turns(nx)) for (const y of turns(ny)) for (const z of turns(nz)) { const q = M.get(((x + 90) * 181 + y + 90) * 181 + z + 90); if (q !== undefined) return q; } const k = ((Math.round(nx * 90) + 90) * 181 + Math.round(ny * 90) + 90) * 181 + Math.round(nz * 90) + 90, v = make(k); M.set(k, v); return v; };
/**
 * list: [{ geo, matrix?, pieces?: start vertices/indices of each part, mesh? }]
 * fixed: true on a piece that is on screen already: it stays, and whatever lies in its plane moves, however large. Only its triangles inside `zone` (Box3) are looked at.
 * gap: smallest safe distance between two overlapping faces, metres. fix: move faces, or only count.
 */
export function coplanar(list, o) { const g = coplanarSteps(list, o); for (;;) { const q = g.next(); if (q.done) return q.value; } }
/** The same in small steps, for work between frames: yields every few milliseconds, returns the result. */
export function* coplanarSteps(list, { gap = 0.008, minArea = 0.002, fix = true, zone = null } = {}) {
  // Plain numbers instead of objects and text keys: this runs over a million triangles while the visitor waits.
  // A face is everything of one piece that lies in one plane. Its direction and place are those of its largest triangle: far from the middle of the map the numbers of a small one are too rough, and two halves of one wall were taken for two faces and lifted apart, so that one saw through the slit.
  const buckets = new Map(), faces = new Map(), names = new Map(), pick = []; let ids = 0, O = null;
  let work = 0; for (const [li, L] of list.entries()) {
    const { geo } = L, P = geo.attributes.position, A = P.isInterleavedBufferAttribute || P.normalized ? null : P.array, X = geo.userData.whole || geo.index?.array, N = X ? X.length : P.count, st = L.pieces || [0], E = L.matrix?.elements; let pi = 0; faces.clear();
    const get = (v, o) => { const x = A ? A[v * 3] : P.getX(v), y = A ? A[v * 3 + 1] : P.getY(v), z = A ? A[v * 3 + 2] : P.getZ(v); if (!E) { Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; return; } const w = 1 / (E[3] * x + E[7] * y + E[11] * z + E[15]); Q[o] = (E[0] * x + E[4] * y + E[8] * z + E[12]) * w; Q[o + 1] = (E[1] * x + E[5] * y + E[9] * z + E[13]) * w; Q[o + 2] = (E[2] * x + E[6] * y + E[10] * z + E[14]) * w; };
    for (let i = 0; i < N; i += 3) { if (++work > 6000) { work = 0; yield; }
      if (pi + 1 < st.length && st[pi + 1] <= i) { while (pi + 1 < st.length && st[pi + 1] <= i) pi++; faces.clear(); }
      const v0 = X ? X[i] : i, v1 = X ? X[i + 1] : i + 1, v2 = X ? X[i + 2] : i + 2; get(v0, 0); get(v1, 3); get(v2, 6);
      if (L.fixed && zone && ((Q[0] < zone.min.x && Q[3] < zone.min.x && Q[6] < zone.min.x) || (Q[0] > zone.max.x && Q[3] > zone.max.x && Q[6] > zone.max.x) || (Q[1] < zone.min.y && Q[4] < zone.min.y && Q[7] < zone.min.y) || (Q[1] > zone.max.y && Q[4] > zone.max.y && Q[7] > zone.max.y) || (Q[2] < zone.min.z && Q[5] < zone.min.z && Q[8] < zone.min.z) || (Q[2] > zone.max.z && Q[5] > zone.max.z && Q[8] > zone.max.z))) continue;
      const ax = Q[0], ay = Q[1], az = Q[2], ux = Q[3] - ax, uy = Q[4] - ay, uz = Q[5] - az, wx = Q[6] - ax, wy = Q[7] - ay, wz = Q[8] - az; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const len = Math.sqrt(nx * nx + ny * ny + nz * nz), area = len / 2; if (!(area >= minArea)) continue; nx /= len; ny /= len; nz /= len;
      const same = under(faces, nx, ny, nz, () => []); let f = null;
      for (let j = same.length - 1, e = Math.max(0, j - 24); j >= e && !f; j--) { const g = same[j], n = g.n, p = g.at, big = area > g.most; if (n.x * nx + n.y * ny + n.z * nz < 0.9999) continue; let ok = true; for (let i = 0; i < 9 && ok; i += 3) ok = Math.abs(big ? nx * (p[i] - ax) + ny * (p[i + 1] - ay) + nz * (p[i + 2] - az) : n.x * (Q[i] - p[0]) + n.y * (Q[i + 1] - p[1]) + n.z * (Q[i + 2] - p[2])) < 0.003; if (ok) f = g; }
      if (!f) { f = { li, pi, n: new THREE.Vector3(nx, ny, nz), at: Q.slice(), most: area, area: 0, verts: [], up: 0, id: ids++, fixed: !!L.fixed, name: -1, done: 0 }; same.push(f); } else if (area > f.most) { f.most = area; f.n.set(nx, ny, nz); f.at.set(Q); }
      f.area += area; f.verts.push(v0, v1, v2); pick.push(f); O ||= [ax, ay, az];
    }
    // now that every face has its direction: each triangle as seen from the front
    for (const f of pick) { if (++work > 6000) { work = 0; yield; } const i = f.done; f.done += 3; get(f.verts[i], 0); get(f.verts[i + 1], 3); get(f.verts[i + 2], 6); for (let j = 0; j < 9; j++) Q[j] -= O[j % 3];
      const { x: nx, y: ny, z: nz } = f.n, cx = (Q[0] + Q[3] + Q[6]) / 3, cy = (Q[1] + Q[4] + Q[7]) / 3, cz = (Q[2] + Q[5] + Q[8]) / 3, d = nx * cx + ny * cy + nz * cz; if (f.name < 0) f.name = under(names, nx, ny, nz, (k) => k);
      let ex = 1, ez = 0; if (Math.abs(ny) <= 0.9) { const k = 1 / Math.sqrt(nx * nx + nz * nz); ex = -nz * k; ez = nx * k; } const fx = ny * ez, fy = nz * ex - nx * ez, fz = -ny * ex, a0 = Q[0] * ex + Q[2] * ez, a1 = Q[3] * ex + Q[5] * ez, a2 = Q[6] * ex + Q[8] * ez, b0 = Q[0] * fx + Q[1] * fy + Q[2] * fz, b1 = Q[3] * fx + Q[4] * fy + Q[5] * fz, b2 = Q[6] * fx + Q[7] * fy + Q[8] * fz;
      const T = { f, d, cx: cx + O[0], cy: cy + O[1], cz: cz + O[2], a0, b0, a1, b1, a2, b2, x0: Math.min(a0, a1, a2), x1: Math.max(a0, a1, a2), y0: Math.min(b0, b1, b2), y1: Math.max(b0, b1, b2) }, cell = Math.floor(d / 0.05), kk = f.name * 131072 + cell + 65536; let B = buckets.get(kk); if (!B) buckets.set(kk, (B = { kk, a: [], w: 0 })); B.a.push(T); if (T.x1 - T.x0 > B.w) B.w = T.x1 - T.x0;
    } pick.length = 0;
  }
  /** How far T lies above S: from the plane of the larger face to the middle of the other's triangle. */
  const above = (S, T) => { const own = S.f.area >= T.f.area, f = own ? S.f : T.f, c = own ? T : S, v = f.n.x * (c.cx - f.at[0]) + f.n.y * (c.cy - f.at[1]) + f.n.z * (c.cz - f.at[2]); return own ? v : -v; };
  const pairs = new Map(), tri = (T) => [[T.a0, T.b0], [T.a1, T.b1], [T.a2, T.b2]], hit = (S, T) => { if (S.y1 <= T.y0 || T.y1 <= S.y0 || S.f === T.f || (S.f.fixed && T.f.fixed) || (S.f.li === T.f.li && S.f.pi === T.f.pi)) return; const v0 = above(S, T); if (Math.abs(v0) >= gap) return; const lo = Math.min(S.f.id, T.f.id), hi = Math.max(S.f.id, T.f.id), k = lo * 4194304 + hi; const p = pairs.get(k), v = p && p[0] !== S.f ? -v0 : v0; if (p && v >= p[2] && v <= p[3]) return; if (clipArea(tri(S), tri(T)) > minArea * 0.4) { if (p) { p[2] = Math.min(p[2], v); p[3] = Math.max(p[3], v); } else pairs.set(k, [S.f, T.f, v, v]); } };
  for (const B of buckets.values()) { B.a.sort((p, q) => p.x0 - q.x0); if ((work += B.a.length) > 20000) { work = 0; yield; } }
  /** Both lists run along x. Nothing in B is wider than w, so whatever starts more than w before S cannot reach it. */
  const sweep = (A, B, w, own) => { let j = 0; for (let i = 0; i < A.length; i++) { const S = A[i]; while (j < B.length && B[j].x0 < S.x0 - w) j++; for (let k = own ? i + 1 : j; k < B.length && B[k].x0 < S.x1; k++) if (B[k].x1 > S.x0) hit(S, B[k]); } };
  for (const B of buckets.values()) { if ((work += B.a.length) > 4000) { work = 0; yield; } if (B.a.length > 1) sweep(B.a, B.a, B.w, true); const C = buckets.get(B.kk + 1); if (C) sweep(B.a, C.a, C.w, false); }
  if (!fix) return { pairs: pairs.size, list: [...pairs.values()] };
  // Largest faces stay. Each smaller one rises until it clears every larger face it overlaps.
  const near = new Map(); for (const [f, g, least, most] of pairs.values()) { const [big, small] = f.fixed || g.fixed ? (f.fixed ? [f, g] : [g, f]) : f.area > g.area || (f.area === g.area && f.id < g.id) ? [f, g] : [g, f]; (near.get(small) || near.set(small, []).get(small)).push([big, big === g ? most : -least]); }
  let moved = 0; for (const f of [...near.keys()].sort((p, q) => q.area - p.area || p.id - q.id)) { let up = 0; for (const [g, over] of near.get(f)) up = Math.max(up, over + g.up + gap * 1.25); if (up <= 0) continue; f.up = up; moved++;
    const L = list[f.li], P = L.geo.attributes.position; if (L.mesh) { L.mesh.position.addScaledVector(f.n, up); L.mesh.updateMatrixWorld(); continue; }
    const dir = f.n.clone(); if (L.matrix) dir.transformDirection(L.matrix.clone().invert()); for (const v of new Set(f.verts)) P.setXYZ(v, P.getX(v) + dir.x * up, P.getY(v) + dir.y * up, P.getZ(v) + dir.z * up); P.needsUpdate = true; }
  return { pairs: pairs.size, moved };
}
/** Collect the solid, static meshes of a scene (not foliage, instances or vehicles). */
export function solids(root) { const out = []; root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || !m.userData.solid) return; out.push({ geo: m.geometry, pieces: m.geometry.userData.pieces || m.geometry.userData.boards /* each board for itself: taken together, the signs of five floors were larger than the box each of them hangs on, and the box was lifted over its sign */, matrix: m.userData.solid === 'board' ? m.matrixWorld : null, mesh: m.userData.solid === 'board' ? m : null }); }); return out; }
