// You, on foot. The same bodies and clothes as everybody else in the street, with finer cloth, because this one is seen from its own eyes:
// a hoodie with folds, ribbed cuffs and hem, a pouch pocket and cords, jeans, trainers, a watch, hands with knuckles and nails.
import * as THREE from 'three';
import { person, figureFor } from './index.js';
import { POSES, gait, habits, mix, skeleton } from './pose.js';
import { ss } from './mesh.js';
import { LEAN } from '../lean.js';

export const ME = { ...person(7301, { sex: 'm', outfit: 'hoodie', age: 27 }), H: 1.74, build: -0.15, wide: 1, style: 'crop', tail: null, wisp: 0, bag: null, carry: null, cap: null, helmet: null, scarf: null, watch: '#16181c', shoe: { kind: 'sneaker', color: '#c9ced3', sole: '#f1f0ea' }, top: { kind: 'hoodie', color: '#3f6382', color2: '#3f6382', pat: 'plain', sleeve: 'full', tuck: false }, bottom: { kind: 'jeans', color: '#262c38' } };

/** own: as seen from your own eyes: no head, and running fists held where a runner sees them. pose(u, v): u = 0..1 through a stride, v = metres a second; returns the length of a stride. air: 1 while off the ground, soft: metres the knees give on landing. */
export function me(own = false) {
  const rec = { ...ME, fine: !LEAN.on }, curl = own ? ['run', 'run'] : ['easy', 'easy'], m = figureFor(rec, { pose: 'stand', headless: own, curl }, 'near'), G = new THREE.Group(), J = skeleton(rec), r = habits(rec.seed), s = J.s; G.add(m); m.frustumCulled = false;
  const still = (t) => ({ ...POSES.stand(J, t, r), curl }); let t = 0, fly = 0;
  G.userData.pose = (u, v, dt = 0, air = 0, soft = 0) => {
    t += dt; fly += (air - fly) * (1 - Math.exp(-dt * 14)); const k = ss(0.7, 0.12, v), g = gait(J, u, Math.max(0.35, v), r), run = ss(2.1, 2.9, v); g.head = { turn: 0, pitch: 0 };
    if (own && run > 0) { const arm = Math.cos(2 * Math.PI * (u - 0.02)), top = g.hip[1] + 0.435 * s, to = [-1, 1].map((q) => { const w = 0.5 + 0.5 * arm * q; return [q * (0.235 - 0.045 * w) * s, top + (-0.2 + 0.28 * w) * s, (-0.22 - 0.33 * w) * s]; }); g.hands = g.hands.map((h, i) => h.map((x, c) => x + (to[i][c] - x) * run)); g.elbow = [0.4, -0.25, 0.9]; }
    let o = k > 0 ? mix(g, still(t), k) : g;
    if (fly > 0.02 || soft > 0.005) { // in the air: knees drawn up, one foot ahead, arms out for balance; on landing the knees give
      const p = o.hip, y = p[1], up = (f, i) => [f[0] + ((i ? 0.1 : -0.1) * s - f[0]) * fly, f[1] + ((i ? 0.2 : 0.12) * s - f[1]) * fly, f[2] + ((i ? 0.12 : -0.2) * s - f[2]) * fly];
      o = { ...o, hip: [p[0], y - soft, p[2]], feet: o.feet.map(up), lean: (o.lean || 0) + 0.12 * fly + soft * 0.8 }; if (fly > 0.3) { o.palm = undefined; o.handDir = undefined; o.elbow = [0.7, -0.3, 0.7]; }
      o.hands = o.hands.map((h, i) => { const a = [(i ? 0.42 : -0.42) * s, y + 0.12 * s, -0.16 * s]; return h.map((x, c) => (x + (a[c] - x) * fly) - (c === 1 ? soft : 0)); });
    } m.userData.pose({ ...o, pose: 'stand', curl }, 0); return g.stride;
  };
  G.userData.pose(0, 0); return G;
}
