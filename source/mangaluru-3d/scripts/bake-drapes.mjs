// Lets the free end of a sari settle on a standing body and stores the shapes: node scripts/bake-drapes.mjs -> src/people/drapes.js
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { WAYS, Cloth, shapeOf, pins, guess, N } from '../src/people/cloth.js';
import { outlineOf } from '../src/people/outline.js';
import { form } from '../src/people/sari.js';
import { kurtaForm } from '../src/people/kurta.js';
import { weights } from '../src/people/body.js';
import { skeleton, NB } from '../src/people/pose.js';
export const BUILDS = [-0.4, 0.2, 0.9];
const settle = (way, build) => {
  const rec = { H: 1.7, sex: 'f', build, wide: 1, group: 'woman', head: 1 }, J = skeleton(rec), sc = WAYS[way].scarf, F = sc ? kurtaForm(outlineOf(rec), { ...rec, top: { kind: 'kurti', len: 0.42, flare: 0.05 } }).form : form(Math.max(0, build)), shape = shapeOf(outlineOf(rec), F, J, build, sc ? 0 : undefined), M = new Float32Array(NB * 12); for (let i = 0; i < NB; i++) M[i * 12] = M[i * 12 + 5] = M[i * 12 + 10] = 1;
  const c = new Cloth(shape, pins(way, shape, F, weights(J), 1), 1, guess(way), way); c.body(M, 1 / 60, true); const T = 420; for (let t = 0; t < T; t++) c.step(1 / 60, { n: 6, iter: 2, damp: t < 60 ? 0.9 : t < 330 ? 0.97 : 0.93, friction: t < 150 ? 0.08 : 0.3, wind: [0, 0, 0] });
  let v = 0, st = 0; for (let i = 0; i < N * 3; i++) v = Math.max(v, Math.abs(c.p[i] - c.q[i]) * 360); for (let e = 0; e < c.a.length; e++) if (c.k[e] === 1) { const a = c.a[e] * 3, b = c.b[e] * 3; st = Math.max(st, Math.hypot(c.p[a] - c.p[b], c.p[a + 1] - c.p[b + 1], c.p[a + 2] - c.p[b + 2]) / c.l[e]); } return { p: Array.from(c.p), v, st };
};
if (!isMainThread) parentPort.postMessage(settle(...workerData)); else {
  const jobs = Object.keys(WAYS).flatMap((w) => BUILDS.map((b) => [w, b])), out = {}; await Promise.all(jobs.map(([w, b], i) => new Promise((ok, no) => { const k = new Worker(fileURLToPath(import.meta.url), { workerData: [w, b] }); k.on('error', no); k.on('message', (r) => { (out[w] ||= [])[BUILDS.indexOf(b)] = r; console.log(w, b, 'still moving', r.v.toFixed(3), 'm/s, most stretched', r.st.toFixed(2)); ok(); }); void i; })));
  const enc = (p) => { const a = new Int16Array(p.length); p.forEach((v, i) => { a[i] = Math.round(v * 10000); }); return Buffer.from(a.buffer).toString('base64'); };
  writeFileSync(new URL('../src/people/drapes.js', import.meta.url), `// Made by scripts/bake-drapes.mjs: the end of a sari settled on a standing body 1.7 m tall, tenths of a millimetre. Three ways of wearing it, three builds.\nexport const BUILDS = ${JSON.stringify(BUILDS)};\nexport const DRAPES = {\n${Object.entries(out).map(([w, l]) => `  ${w}: [${l.map((r) => `'${enc(r.p)}'`).join(', ')}],`).join('\n')}\n};\n`); console.log('written');
}
