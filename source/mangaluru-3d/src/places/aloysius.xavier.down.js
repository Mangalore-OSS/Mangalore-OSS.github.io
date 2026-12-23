// The way from the pool lane down to the Medicare block on KRR Road: steps along the fence of the pool, a turn, a lane. Points and evidence: DOWN in aloysius.xavier.data.js.
import * as THREE from 'three';
import { wall } from '../kit.js';
import { DOWN, LANE, poolAt } from './aloysius.xavier.data.js';
import { side, rail } from './aloysius.xavier.tools.js';

/** Paved ribbon w wide along points [e, n, h]. */
function ribbon(k, R, w, mat, c) {
  const pos = [], uv = [], id = []; let q = 0; const nrm = R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  R.forEach((p, i) => { if (i) q += Math.hypot(p[0] - R[i - 1][0], p[1] - R[i - 1][1]); for (const s of [1, -1]) { pos.push(p[0] + nrm[i][0] * s * w / 2, p[2] + 0.02, -(p[1] + nrm[i][1] * s * w / 2)); uv.push(s * w / 2, q); } if (i) { const a = i * 2 - 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); k.frame(); k.add(mat, g, c);
}
export function* down({ kg: k, kb }) {
  const S = DOWN.steps, w = DOWN.wide / 2, end = k.open('steps', { name: 'steps', up: 'campus.medicaresteps' }); let j = 0;
  for (let i = 1; i < S.length; i++) { const [a, b] = [S[i - 1], S[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), drop = a[2] - b[2], n = Math.round(drop / 0.165); k.frame(a[0], a[2], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
    if (n < 1) k.box('conc', -0.35, -0.5, -w, L + 0.7, 0.51, 2 * w, '#97907f'); else for (let q = 0; q < n; q++) { const d = L / n, r = drop / n; k.tag('step', { name: `step${++j}`, up: 'campus.medicaresteps' }, () => { k.box('coursed', d * q, -r * (q + 1) - 0.9, -w, d + 0.02, 0.9, 2 * w, q % 3 ? '#a59c8c' : '#968d7d'); k.box('conc', d * (q + 1) - 0.05, -r * (q + 1) + 0.002, -w, 0.05, 0.012, 2 * w, '#7f786b'); }); }
    kb.m = k.m.clone(); rail(kb, [[0.1, 0, w - 0.08], [L - 0.1, -drop, w - 0.08]], { h: 0.95, bars: [0.5, 1], c: '#7e8789', gap: 2 }); yield null; }
  end(); ribbon(k, DOWN.lane, DOWN.lanewide, 'conc', '#8d877b'); yield null;
  // what holds the deck of the pool up beside the steps
  const hold = (a, b) => { const L = side(kb, poolAt(...a), poolAt(...b), LANE); kb.box('laterite', 0, -5.5, 0, L, 5.75, 0.3, '#a47a66'); kb.box('conc', -0.02, 0.25, -0.03, L + 0.04, 0.08, 0.36, '#97907f'); }; hold([41, 15.2], [41, 34]); hold([41.3, 34], [21.5, 34]); void wall; yield null;
}
