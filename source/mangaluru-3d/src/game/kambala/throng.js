// The closed rows round the ground, as the films of 2008 show them: the whole far bank, behind the start, round the finish, and along the road beyond the free line.
// INVENTED, all of them. A few groups of people are made once and set down again and again, so that about a thousand of them cost a handful of draws. Whoever stands close to the player is one of folk.js instead.
import * as THREE from 'three';
import { person, figureFor, material } from '../../people/index.js';
import { stream } from '../../people/mesh.js';
import { at, edge, face, LANES, LINE } from './field.js';

/** How wide a group stands, metres. */
export const WIDE = 2.9;
const DEEP = 5, SHALLOW = 3;
/** Where a group stands: {u, v} the middle of its front row, {tu, tv} what it looks at, flat: two rows only, k: which group. */
export function throngs() {
  const r = stream(808), L = [], put = (u, v, tu, tv, flat = false) => L.push({ u: u + r.range(-0.12, 0.12), v: v + r.range(-0.12, 0.12), tu, tv, flat, k: flat ? DEEP + L.length % SHALLOW : (L.length * 3 + Math.floor(r() * 2)) % DEEP, r: r() });
  for (let u = 15.5; u < 109; u += WIDE) if (Math.abs(u - 87) > 2.6) put(u, 38.75, u, 14); // the far bank, from end to end
  for (let v = 4.2; v < 35.5; v += WIDE) put(112.8, v, 60, v); // behind the start
  for (const v of [3.6, 14.3, 23.4]) put(0.9, v, 40, v); for (const l of LANES) for (const g of [-1, 1]) put(-2.6, l.v + g * 1.45, 40, l.v); put(-2.4, 5.6, 40, 5.6); put(-2.6, 21.6, 40, 21.6); // round the finish: open in front of the two lanes
  for (let u = LINE.u0 - 7.2; u > 15; u -= WIDE) put(u, edge(u) - 0.42, u + 14, 14, true); // along the road, south of the free line
  for (const u of [94, 100.4, 103.3, 106.2]) put(u, 0.62, u - 12, 14, true); // and north of it
  return L;
}

/** Corners closer together than `cell` become one: from forty metres on nobody sees the difference. */
function thin(g, cell) {
  const p = g.attributes.position.array, I = g.index.array, seen = new Map(), to = new Uint32Array(p.length / 3), out = []; for (let i = 0; i < to.length; i++) { const k = [0, 1, 2].map((c) => Math.round(p[i * 3 + c] / cell)).join(); if (!seen.has(k)) seen.set(k, i); to[i] = seen.get(k); }
  for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], c = to[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } return out;
}
/** Several people as one shape. men: [{g, tris, x, z, a}] */
function join(men) {
  const used = men.map((m) => { const at_ = new Map(); return m.tris.map((i) => { if (!at_.has(i)) at_.set(i, at_.size); return at_.get(i); }).reduce((q, i) => (q.idx.push(i), q), { idx: [], from: at_ }); }), n = used.reduce((s, q) => s + q.from.size, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), ca = new Uint8Array(n * 4), cb = new Uint8Array(n * 4), idx = []; let o = 0;
  used.forEach((q, j) => { const m = men[j], A = m.g.attributes, c = Math.cos(m.a), s = Math.sin(m.a); for (const [i, k] of q.from) { const t = o + k, x = A.position.getX(i), z = A.position.getZ(i), nx = A.normal.getX(i), nz = A.normal.getZ(i); pos[t * 3] = c * x + s * z + m.x; pos[t * 3 + 1] = A.position.getY(i); pos[t * 3 + 2] = -s * x + c * z + m.z; nor[t * 3] = c * nx + s * nz; nor[t * 3 + 1] = A.normal.getY(i); nor[t * 3 + 2] = -s * nx + c * nz; uv[t * 2] = A.uv.getX(i); uv[t * 2 + 1] = A.uv.getY(i); for (let e = 0; e < 4; e++) { ca[t * 4 + e] = A.ca.array[i * 4 + e]; cb[t * 4 + e] = A.cb.array[i * 4 + e]; } } for (const i of q.idx) idx.push(o + i); o += q.from.size; });
  const g = new THREE.BufferGeometry(); for (const [k, a, z, u] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['ca', ca, 4, true], ['cb', cb, 4, true]]) g.setAttribute(k, new THREE.BufferAttribute(a, z, !!u)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); return g;
}
/** Arms in the air, one arm, or hands together: each in their own way. */
const joy = (r, s) => { const k = r(); return { pose: 'stand', hands: k < 0.45 ? [[-0.32 * s, 1.8 * s, -0.12 * s], [0.31 * s, 1.78 * s, -0.14 * s]] : k < 0.75 ? [[-0.24 * s, 0.86 * s, -0.05 * s], [0.28 * s, 1.76 * s, -0.16 * s]] : [[-0.05 * s, 1.3 * s, -0.36 * s], [0.05 * s, 1.32 * s, -0.36 * s]] }; };

/** In steps. height(u, v): the ground. Gives {root, update(dt, cheer), reset()}. */
export function* throngSteps(height) {
  const root = new THREE.Group(), r = stream(5150), S = throngs(), sets = []; root.name = 'play-kambala-throng';
  for (let k = 0; k < DEEP + SHALLOW; k++) {
    const flat = k >= DEEP, rows = flat ? 2 : 4, calm = [], loud = []; for (let q = 0; q < rows; q++) for (let x = -WIDE / 2 + r.range(0.16, 0.34) + (q % 2) * 0.2; x < WIDE / 2 - 0.12; x += r.range(0.52, 0.78) * (1 + q * 0.1)) {
      const man = r() < 0.76, rec = person(Math.floor(r() * 9e5), { ...(man ? { sex: 'm', group: 'man' } : { sex: 'f' }), ...(man && r() < 0.36 ? { outfit: 'mundu' } : {}), bag: null }); rec.carry = null; const low = q === 0 && !flat && r() < 0.24, o = { x, z: q * (flat ? 0.62 : 0.72) + r.range(-0.12, 0.16), a: r.range(-0.3, 0.3) };
      const a = figureFor(rec, low ? 'squat' : 'stand', 'far').geometry, b = low || r() < 0.22 ? a : figureFor(rec, joy(r, (rec.H || 1.68) / 1.7), 'far').geometry, cell = flat ? 0.045 : 0.085; calm.push({ g: a, tris: thin(a, cell), ...o }); loud.push({ g: b, tris: thin(b, cell), ...o }); yield null;
    }
    const mine = S.filter((s) => s.k === k), pair = [calm, loud].map((m) => { const q = new THREE.InstancedMesh(join(m), material(), mine.length); q.name = 'throng'; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; root.add(q); return q; }); for (const m of [...calm, ...loud]) m.g.dispose(); sets.push({ mine, pair, count: calm.length }); yield null;
  }
  const M = new THREE.Matrix4(), NONE = new THREE.Matrix4().makeScale(0, 0, 0); let clock = 0;
  const lay = (all) => { for (const { mine, pair } of sets) { let touched = all; mine.forEach((s, i) => { const up = s.up, was = s.on; if (!all && !up && !was) return; touched = true; const hop = up ? 0.07 * Math.max(0, Math.sin(clock * (6 + 2 * s.r) + s.r * 40)) : 0; M.makeRotationY(-s.h).setPosition(s.e, s.y + hop, -s.n); pair[0].setMatrixAt(i, up ? NONE : M); pair[1].setMatrixAt(i, up ? M : NONE); s.on = up; }); if (touched) for (const q of pair) q.instanceMatrix.needsUpdate = true; } };
  for (const s of S) { [s.e, s.n] = at(s.u, s.v); s.h = face(s.u, s.v, s.tu, s.tv); s.y = height(s.u, s.v); s.up = false; } lay(true); for (const { pair } of sets) for (const q of pair) q.computeBoundingSphere();
  return { root, people: sets.reduce((n, q) => n + q.count * q.mine.length, 0), triangles: sets.reduce((n, q) => n + q.pair[0].geometry.index.count / 3 * q.mine.length, 0),
    update(dt, cheer) { clock += dt; for (const s of S) { const need = 0.12 + 0.6 * s.r; s.up = cheer > (s.on ? need - 0.05 : need); } lay(false); }, reset() { for (const s of S) s.up = false; lay(true); }, dispose() { for (const q of sets) for (const m of q.pair) { m.geometry.dispose(); m.dispose(); } } };
}
