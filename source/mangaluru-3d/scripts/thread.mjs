// Finds the way of somebody on foot between stalls, posts, trees and parked vehicles, from the walls of the game (20 cm cells), without a browser. For scripts/check-loop.mjs.
// A way there is a rough line along a footpath; the things beside it move with every detail pass, so the exact way is looked for anew each time. No way within ASIDE metres of the line is a fault of the street.
import * as THREE from 'three';
import { Obstacles } from '../src/game/play.js';
import { parking, boxOf } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL } from '../src/places/index.js';
import { room } from '../src/route/fence.js';
import { height } from './campus-ground.mjs';
import data from '../src/places/walls.data.js';
import more from '../src/places/walls.more.js';
import west from '../src/places/walls.west.js';
const C = 0.2, LOW = 36, BODY = 0.26, FREE = 0.62, ASIDE = 5, grid = new Obstacles(height); for (const t of [data, more, west]) await grid.load(t, new THREE.Group());
const still = parking(EDGE, LAMPS_ALL).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), hits = (e, n, r) => still.some((q) => { const x = e - q.e, y = n - q.n; return Math.abs(x) < 9 && Math.abs(y) < 9 && Math.abs(x * q.c + y * q.s) < q.l + r && Math.abs(x * q.s - y * q.c) < q.w + r; });
const solid = (e, n, r) => { for (let x = -r; x <= r + 1e-9; x += r / 2) for (let y = -r; y <= r + 1e-9; y += r / 2) if (Math.hypot(x, y) <= r * 1.02 && grid.top(e + x, n + y) >= LOW) return true; return hits(e, n, r); };
const off = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
/** @returns {{at: number[][], aside: number, fault: string | null}} the way, how far it leaves the rough line, and where there is none */
export function thread(P) {
  const memo = new Map(), key = (i, j) => i * 100003 + j, at = (i, j) => [i * C, j * C];
  const cell = (i, j) => { const k = key(i, j); let v = memo.get(k); if (v === undefined) { const p = at(i, j); let d = 1e9; for (let q = 1; q < P.length; q++) d = Math.min(d, off(p, P[q - 1], P[q])); v = d > ASIDE || room(...p, 'walk') < 0.3 || solid(...p, BODY) ? null : { d, h: height(...p), c: 1 + d * 1.2 + (solid(...p, 0.4) ? 2.5 : 0) + (solid(...p, FREE) ? 0.8 : 0) }; memo.set(k, v); } return v; };
  const nearest = (p) => { const i0 = Math.round(p[0] / C), j0 = Math.round(p[1] / C); let b = null, w = 1e9; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const d = Math.hypot(i, j); if (d < w && cell(i0 + i, j0 + j)) { w = d; b = [i0 + i, j0 + j]; } } return b; };
  /** Every free place within a metre of the end of the line, or the nearest one: the end itself may lie in a gap of a shop front. */
  const around = (p) => { const i0 = Math.round(p[0] / C), j0 = Math.round(p[1] / C), L = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (Math.hypot(i, j) <= 5 && cell(i0 + i, j0 + j)) L.push([i0 + i, j0 + j, Math.hypot(i, j) * C]); if (L.length) return L; const q = nearest(p); return q ? [[...q, 0]] : []; };
  const A = around(P[0]), Z = new Set(around(P.at(-1)).map(([i, j]) => key(i, j))); if (!A.length || !Z.size) return { at: P, aside: 0, fault: `no room to stand at ${(A.length ? P.at(-1) : P[0]).map((v) => v.toFixed(1)).join(', ')}` };
  const best = new Map(), heap = [], done = new Set(), up = (x) => { let q = heap.push(x) - 1; while (q > 0) { const p = (q - 1) >> 1; if (heap[p][0] <= heap[q][0]) break; [heap[p], heap[q]] = [heap[q], heap[p]]; q = p; } }, pop = () => { const o = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let q = 0; for (;;) { let m = q; for (const c of [2 * q + 1, 2 * q + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === q) break; [heap[m], heap[q]] = [heap[q], heap[m]]; q = m; } } return o; }, a = A[0];
  for (const [i, j, d] of A) { best.set(key(i, j), { g: d, from: null, i, j }); up([d, i, j]); }
  let end = null, far = a, reach = 0; const line = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), along = (p) => { let s = 0, w = 1e9, o = 0; line.forEach((L, i) => { const d = off(p, P[i], P[i + 1]); if (d < w) { w = d; o = s + Math.min(L, Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); } s += L; }); return o; };
  while (heap.length) { const [, i, j] = pop(), k = key(i, j); if (done.has(k)) continue; done.add(k); if (Z.has(k)) { end = k; break; } const c = cell(i, j), g = best.get(k).g; if (done.size % 40 === 0) { const s = along(at(i, j)); if (s > reach) { reach = s; far = [i, j]; } }
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) if (x || y) { const q = cell(i + x, j + y), m = key(i + x, j + y); if (!q || done.has(m) || Math.abs(q.h - c.h) > 0.4) continue; const v = g + Math.hypot(x, y) * C * (c.c + q.c) / 2; if (v < (best.get(m)?.g ?? 1e9)) { best.set(m, { g: v, from: k, i: i + x, j: j + y }); up([v, i + x, j + y]); } } }
  if (end === null) return { at: P, aside: 0, fault: `no way through past ${at(...far).map((v) => v.toFixed(1)).join(', ')}` };
  const W = []; for (let k = end; k !== null; k = best.get(k).from) W.push([best.get(k).i, best.get(k).j]); W.reverse(); let aside = 0; for (const w of W) aside = Math.max(aside, cell(...w).d);
  // as few points as possible: straight on as long as the straight line keeps as clear as the way itself
  const clear = (p, q) => { const [a, b] = [at(...p), at(...q)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.1)); let worst = 0; for (let t = 0; t <= n; t++) { const e = a[0] + (b[0] - a[0]) * t / n, m = a[1] + (b[1] - a[1]) * t / n; if (solid(e, m, 0.36)) worst++; if (solid(e, m, BODY + 0.03)) return false; } return worst < 3 && L < 14; }, out = [at(...W[0])]; for (let i = 0; i < W.length - 1;) { let j = Math.min(W.length - 1, i + 70); while (j > i + 1 && !clear(W[i], W[j])) j--; out.push(at(...W[j])); i = j; }
  return { at: out.map((p) => p.map((v) => +v.toFixed(2))), aside, fault: null };
}
