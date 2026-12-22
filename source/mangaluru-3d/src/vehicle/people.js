// People built from joint positions. Hands and feet are given targets; elbows and knees are solved.
import * as THREE from 'three';
import { Parts, curve } from './hull.js';
const v = (a) => new THREE.Vector3(...a);
export const BODY = { upper: 0.285, fore: 0.25, thigh: 0.43, shin: 0.425 };
export function joint(a, b, l1, l2, pole) { const A = v(a), B = v(b), d = B.clone().sub(A), L = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = v(pole); p.addScaledVector(d, -p.dot(d)).normalize(); return A.addScaledVector(d, x).addScaledVector(p, h).toArray(); }
export function headOn(p, at, { helmet, hair = 'hair', turn = 0, pitch = 0, cap, moustache = true } = {}) {
  const q = new Parts(p.atlas), H = (sw, x, y, z, a, b, c) => q.ball(sw, x, y, z, a, b, c); void moustache; // a plain, smooth head: no face
  H('skin', 0, 0.02, 0, 0.074, 0.098, 0.09); H('skin', 0, -0.045, -0.018, 0.056, 0.062, 0.066); for (const s of [-1, 1]) H('skin', s * 0.075, 0, 0.008, 0.011, 0.027, 0.018);
  if (helmet) { H(helmet, 0, 0.035, 0.012, 0.125, 0.132, 0.145); q.loft('dark', [[0, 0.02, -0.125, 0.07, 0.042], [0, 0.02, -0.1, 0.098, 0.052], [0, 0.02, -0.03, 0.128, 0.05]], { n: 2.6 }); H(helmet, 0, -0.06, -0.085, 0.075, 0.032, 0.045); }
  else { H(hair, 0, 0.052, 0.018, 0.0815, 0.084, 0.09); H(hair, 0, 0.005, 0.046, 0.073, 0.075, 0.058); if (cap) { H(cap, 0, 0.066, 0.01, 0.086, 0.066, 0.096); q.box(cap, 0, 0.066, -0.1, 0.13, 0.01, 0.07); } }
  const g = q.merge(); g.rotateX(pitch); g.rotateY(turn); g.translate(...at); p.add(g, null);
}
/** p: Parts. o.hip [x,y,z], lean (radians, + forward), hands [L,R], feet [L,R] in the same space, facing -z. */
export function figure(p, o) {
  const [hx, hy, hz] = o.hip, lean = o.lean ?? 0.08, sh = o.shirt || 'shirt', tr = o.trouser || 'trouser', at = (x, y, z) => { const c = Math.cos(lean), s = Math.sin(lean); return [hx + x, hy + y * c - z * s * 0, hz + z - y * s]; };
  // torso, softly leaning forward from the hips
  const st = [[-0.09, 0.15, 0.105, 0.0], [0.0, 0.168, 0.12, 0.0], [0.12, 0.156, 0.112, -0.005], [0.27, 0.168, 0.118, -0.004], [0.39, 0.176, 0.112, 0.004], [0.455, 0.155, 0.09, 0.008], [0.49, 0.085, 0.062, 0.008], [0.52, 0.056, 0.052, 0.004]].map(([y, a, b, z]) => { const q = at(0, y, z); return [q[0], q[1], q[2], a, b]; });
  p.loft(sh, st, { ax: 'y', n: 2.5, seg: 20, sub: 3 }); const nk = at(0, 0.5, 0), hd = at(0, 0.66, -0.014); if (!o.headless) p.limb('skin', [nk, at(0, 0.6, -0.004)], [0.052, 0.049]); if (!o.headless) headOn(p, hd, o.head || {});
  // collar and shirt placket
  p.tube(sh, [at(-0.055, 0.5, -0.03), at(0, 0.482, -0.062), at(0.055, 0.5, -0.03)], 0.012, 0.012, 6); p.tube('dark', [at(0, 0.45, -0.083), at(0, 0.3, -0.1175), at(0, 0.12, -0.1165)], 0.0022, 0.0022, 4);
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const S = at(s * 0.178, 0.435, 0.002), h = o.hands[i], E = joint(S, h, BODY.upper, BODY.fore, o.elbow ? [s * o.elbow[0], o.elbow[1], o.elbow[2]] : [s * 0.75, -0.6, 0.35]); const mid = S.map((c, k) => c + (E[k] - c) * 0.62);
    p.limb(sh, [S.map((c, k) => c + (k === 0 ? -s * 0.03 : k === 1 ? 0.004 : 0)), S.map((c, k) => c + (E[k] - c) * 0.3), mid], [0.062, 0.058, 0.056]); p.limb('skin', [S.map((c, k) => c + (E[k] - c) * 0.55), E, E.map((c, k) => c + (h[k] - c) * 0.45), h], [0.043, 0.038, 0.037, 0.026]); hand(p, E, h, s);
    const H = [hx + s * 0.088, hy - 0.03, hz], f = o.feet[i], K = joint(H, [f[0], f[1] + 0.08, f[2]], BODY.thigh, BODY.shin, o.knee || [s * 0.18, 0.5, -1]); p.limb(tr, [H, H.map((c, k) => c + (K[k] - c) * 0.5), K, [f[0] + (K[0] - f[0]) * 0.4, f[1] + 0.08 + (K[1] - f[1] - 0.08) * 0.4, f[2] + (K[2] - f[2]) * 0.4], [f[0], f[1] + 0.1, f[2]]], [0.092, 0.08, 0.061, 0.056, 0.052]);
    p.loft('skin', [[f[0], f[1] + 0.05, f[2] + 0.05, 0.03, 0.045], [f[0], f[1] + 0.05, f[2], 0.036, 0.048], [f[0], f[1] + 0.032, f[2] - 0.09, 0.043, 0.026], [f[0], f[1] + 0.024, f[2] - 0.16, 0.034, 0.014]], { n: 2.3 }); p.loft('black', [[f[0], f[1] + 0.006, f[2] + 0.07, 0.03, 0.01], [f[0], f[1] + 0.006, f[2], 0.04, 0.01], [f[0], f[1] + 0.006, f[2] - 0.1, 0.05, 0.01], [f[0], f[1] + 0.006, f[2] - 0.17, 0.034, 0.008]], { n: 3 }); p.tube('black', [[f[0] - 0.044, f[1] + 0.02, f[2] - 0.07], [f[0], f[1] + 0.06, f[2] - 0.08], [f[0] + 0.044, f[1] + 0.02, f[2] - 0.07]], 0.009, 0.009, 6);
  }
  return p;
}
function hand(p, E, h, s) { // palm in line with the forearm, fingers closed round whatever is held
  const d = v(h).sub(v(E)).normalize(), side = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(), n = new THREE.Vector3().crossVectors(side, d), at = (f, a, u) => v(h).addScaledVector(d, f).addScaledVector(side, a).addScaledVector(n, u).toArray();
  p.limb('skin', [at(-0.035, 0, 0), at(0.005, 0, 0.002), at(0.045, 0, 0.004), at(0.072, 0, 0.002)], [0.026, 0.03, 0.037, 0.03], 12, 1);
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.0185, l = [0.9, 1, 0.97, 0.82][i]; p.limb('skin', [at(0.06, a, 0.008), at(0.06 + 0.032 * l, a, 0.004), at(0.062 + 0.036 * l, a, -0.026 * l), at(0.045, a, -0.044 * l), at(0.026, a, -0.034 * l)], [0.0115, 0.0108, 0.0102, 0.0095, 0.008], 8); }
  p.limb('skin', [at(0.01, -s * 0.026, -0.004), at(0.038, -s * 0.046, -0.014), at(0.062, -s * 0.044, -0.032), at(0.07, -s * 0.028, -0.044)], [0.0145, 0.0125, 0.0112, 0.009], 8);
}
