// Names for the parts of a building: what a step, a flight, a door, a lift is, on which floor, and where its shape lies in the merged meshes.
// Given while drawing (Kit.open, Kit.tag in src/kit.js), so a name can never point at something else than what is on screen.
// An id goes from big to small and is the same path as in the dataset: xavierblock.b3.stair.flight2.step4, xavierblock.b3.x206.door1.leaf1
// Parts of one kind without a name of their own are numbered in the order they are drawn, from 1.
import * as THREE from 'three';
/** id -> {id, kind, up (id of what it belongs to), place (building.floor), frame (its frame, 4x4), parts: [{mesh, start, count}], and what was said about it: risers, rise, hinge, slide ...} */
export const TAGS = new Map();
const under = (id, of) => !of || id === of || id.startsWith(of + '.');
/** All parts of a kind (or of every kind) that belong to `of`: find('step', 'xavierblock.b3'). */
export const find = (kind = null, of = null) => [...TAGS.values()].filter((t) => (!kind || t.kind === kind) && under(t.id, of));
/** How many: count('step', 'xavierblock'). Without a kind: every kind with its number. */
export const count = (kind = null, of = null) => (kind ? find(kind, of).length : find(null, of).reduce((o, t) => { o[t.kind] = (o[t.kind] || 0) + 1; return o; }, {}));
/** Box round a part and all that belongs to it, in metres of the scene. */
export function box(id) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const t of find(null, id)) for (const { mesh, start, count: n } of t.parts) { const P = mesh.geometry.attributes.position; for (let i = start; i < start + n; i++) b.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld)); } return b; }
/** The smallest parts round a point, for asking what somebody stands on or looks at. */
export const at = (e, h, n, r = 0.05) => { const p = new THREE.Vector3(e, h, -n); return [...TAGS.values()].filter((t) => t.parts.length && box(t.id).expandByScalar(r).containsPoint(p)).sort((a, b) => b.id.length - a.id.length).map((t) => t.id); };
/** Puts a part and all that belongs to it somewhere else: M in the frame it was drawn in, always counted from where it was built. Letters on signs are not moved. */
export function pose(id, M) {
  const top = TAGS.get(id); if (!top) return false; const W = top.frame.clone().multiply(M).multiply(top.frame.clone().invert()), N = new THREE.Matrix3().getNormalMatrix(W), v = new THREE.Vector3(), used = new Set();
  for (const t of find(null, id)) for (const q of t.parts) { const { position: P, normal: R } = q.mesh.geometry.attributes; q.was ||= [P.array.slice(q.start * 3, (q.start + q.count) * 3), R.array.slice(q.start * 3, (q.start + q.count) * 3)]; for (let i = 0; i < q.count; i++) { v.fromArray(q.was[0], i * 3).applyMatrix4(W); P.setXYZ(q.start + i, v.x, v.y, v.z); v.fromArray(q.was[1], i * 3).applyMatrix3(N).normalize(); R.setXYZ(q.start + i, v.x, v.y, v.z); } used.add(P); used.add(R); }
  for (const a of used) a.needsUpdate = true; return true;
}
/** Turns a part round its hinge (doors, fans), in radians. */
export function turn(id, a) { const t = TAGS.get(id); if (!t?.hinge) return false; const [x, y, z] = t.hinge; return pose(id, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(a * (t.opens || 1))).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z))); }
/** Slides a part along the way it can go (doors of a lift): k from 0 to 1. */
export function slide(id, k) { const t = TAGS.get(id); return t?.slide ? pose(id, new THREE.Matrix4().makeTranslation(...t.slide.map((v) => v * k))) : false; }
