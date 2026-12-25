// Vehicles for further off: the light shape with most of its triangles taken out. The corners, colours, drawings and lamps are those of the light shape itself, only the list of triangles is shorter, so nothing can look different but the outline, by the metres given.
// Worked out beside the page while people already look around; until a list has come the light shape stands in. Phones do not load this.
import * as THREE from 'three';

let W = null, no = 0; const open = new Map(), done = new WeakMap();
const post = (d, steps) => new Promise((ok, bad) => {
  if (W === null) try { W = new Worker(new URL('./lesser.worker.js', import.meta.url), { type: 'module' }); W.onmessage = ({ data: q }) => { const o = open.get(q.id); open.delete(q.id); if (q.error) o?.[1](new Error(q.error)); else o?.[0](q.L); }; W.onerror = () => { W = false; for (const [, no_] of open.values()) no_(new Error('no worker')); open.clear(); }; } catch { W = false; }
  if (!W) { bad(new Error('no worker')); return; } open.set(++no, [ok, bad]); W.postMessage({ id: no, d, steps });
});
/** The same corners, own list of triangles, room for more attributes. */
export function shell(g, index = g.index) { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(index); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; return o; }
/** steps: see lesserwork.js. Resolves to one list of triangles (a BufferAttribute) for each step, once for each shape. */
export function lesser(g, steps) {
  let p = done.get(g); if (p) return p; const I = g.index, P = g.attributes.position, d = { index: I ? Uint32Array.from(I.array) : Uint32Array.from({ length: P.count }, (_, i) => i), pos: P.array, nor: g.attributes.normal.array, uv: g.attributes.uv.array };
  p = post(d, steps).catch(async () => (await import('./lesserwork.js')).lessen(d, steps)).then((L) => L.map((a) => new THREE.BufferAttribute(P.count < 65536 ? Uint16Array.from(a) : Uint32Array.from(a), 1))); done.set(g, p); return p;
}
