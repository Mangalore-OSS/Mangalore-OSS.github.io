// How people of this old view stand, walk, turn round and hold things: weight on one leg, the other knee loose, hips and shoulders turned against each other, every pair of hands doing something of its own.
// SEEN in pictures of this coast (links in SOURCES.js): a hand on the hip, arms folded, umbrellas laid back over the shoulder, a hand that lifts the cloth while walking. Who does what where the photograph does not show it is MADE UP.
import { POSES, gait, mix } from '../../people/pose.js';
import { clamp, lerp, ss, unit } from '../../people/mesh.js';

/** What one hand does. g: -1 left, 1 right; metres for somebody 1.7 m tall, from the middle of the hips, height from the ground, forward is minus. p: the palm, e: where the elbow points, n: where the palm looks, d: along the fingers, c: how the fingers lie. */
const HANDS = {
  hang: (g) => ({ p: [g * 0.235, 0.77, -0.03], e: [g * 0.35, -0.2, 0.9] }), loose: (g) => ({ p: [g * 0.215, 0.83, -0.13], e: [g * 0.5, -0.2, 0.85] }), swing: (g) => ({ p: [g * 0.235, 0.8, -0.12], e: [g * 0.35, -0.2, 0.9] }),
  hip: (g) => ({ p: [g * 0.2, 0.99, -0.035], e: [g * 1, -0.05, 0.5], n: [-g, -0.1, 0.1], d: [-g * 0.25, -0.5, -0.8] }), back: (g) => ({ p: [-g * 0.02, 0.89 + 0.015 * g, 0.205 + 0.012 * g], e: [g * 0.9, -0.1, 0.5], n: [0, 0, 1] }),
  chest: (g) => ({ p: [g * 0.045, 1.2, -0.215], e: [g * 0.75, -0.75, 0.15], n: [-g * 0.2, 0.15, 1], d: [-g * 0.85, 0.35, -0.25] }), mouth: (g) => ({ p: [g * 0.055, 1.395, -0.17], e: [g * 0.6, -1, -0.1], n: [-g * 0.3, 0.3, 1], d: [-g * 0.55, 0.75, 0.1] }),
  fore: (g) => ({ p: [g * 0.11, 1.03, -0.33], e: [g * 0.5, -0.6, 0.45], n: [-g * 0.3, 0.9, 0.2] }), talk: (g) => ({ p: [g * 0.24, 1.14, -0.32], e: [g * 0.55, -0.8, 0.45], n: [-g * 0.5, 0.8, 0], d: [g * 0.1, 0.35, -0.9], c: 'flat' }),
  tuck: (g) => ({ p: [g * 0.19, 1.06, -0.2], e: [g * 0.35, -0.5, 0.8], c: 'grip' }), hold: (g) => ({ p: [-g * 0.07, 1.27, -0.2], e: [g * 0.5, -0.95, 0], n: [0, 0, 1], d: [-g * 0.8, 0.5, 0], c: 'grip' }), cloth: (g) => ({ p: [g * 0.22, 0.76, -0.14], e: [g * 0.5, -0.1, 0.85], c: 'grip' }),
  load: (g) => ({ p: [g * 0.165, 1.76, -0.05], e: [g * 0.95, -0.15, 0.05], d: [-g * 0.3, 0.9, 0], n: [-g, 0, 0] }), hipcarry: (g) => ({ p: [g * 0.36, 0.93, -0.16], e: [g * 0.75, -0.1, 0.7], d: [g * 0.1, -0.5, -0.85], n: [-g, 0.1, 0.1], c: 'grip' }),
  /* an umbrella upright before the shoulder, and one laid back over it */ shade: (g) => ({ p: [g * 0.14, 1.16, -0.25], e: [g * 0.4, -0.9, 0.3], n: [-g * 0.6, 0, 0.8], d: unit([-g * 0.55, 0.2, -0.8]), c: 'grip' }), shoulder: (g) => ({ p: [g * 0.16, 1.2, -0.19], e: [g * 0.5, -0.9, 0.15], n: [-g * 0.7, 0, 0.7], d: unit([-g * 0.35, 0.35, -0.85]), c: 'grip' }),
};
const two = (e) => (Array.isArray(e?.[0]) ? e.map((v) => [...v]) : [[-(e?.[0] ?? 0.35), e?.[1] ?? -0.2, e?.[2] ?? 0.9], [e?.[0] ?? 0.35, e?.[1] ?? -0.2, e?.[2] ?? 0.9]]);
/** Gives one hand of the posture o something to do. */
function hand(J, o, side, what, t = 0) {
  if (what === 'swing') return o; const s = J.s, g = side ? 1 : -1, q = typeof what === 'string' ? HANDS[what](g) : what, w = 0.004 * Math.sin(t * 0.9 + side * 2 + s * 40); o.elbow = two(o.elbow); o.elbow[side] = q.e; o.hands = [...o.hands]; o.hands[side] = q.at ? [...q.at] : [o.hip[0] * 0.8 + q.p[0] * s + w, q.p[1] * s + w * 0.6, o.hip[2] + q.p[2] * s];
  for (const [k, v] of [['palm', q.n], ['handDir', q.d]]) { o[k] = [o[k]?.[0] || null, o[k]?.[1] || null]; o[k][side] = v ? unit(v) : null; } o.curl = [...(o.curl || ['easy', 'easy'])]; o.curl[side] = q.c || 'easy'; return o;
}
const folded = (J, o) => { const s = J.s, x = o.hip[0]; o.hands = [[x + 0.115 * s, 1.135 * s, -0.215 * s], [x - 0.12 * s, 1.165 * s, -0.2 * s]]; o.elbow = [[-0.62, -0.75, -0.1], [0.62, -0.75, -0.1]]; o.palm = [[0, 0, 1], [0, 0, 1]]; o.handDir = [[1, 0.12, 0.12], [-1, 0.1, 0.15]]; o.curl = ['flat', 'flat']; return o; };
/** What the hands of p hold: the grip of the fingers when the body is made. */
export const grips = (p) => [0, 1].map((i) => { const h = p.has?.find((q) => q.hand === i), w = p.way?.['LR'[i]] || p['LR'[i]]; return h ? 'grip' : p.photographer ? 'flat' : w && w !== 'swing' && w !== 'fold' ? HANDS[w](1).c || 'easy' : w === 'fold' ? 'flat' : 'easy'; });

/** Quiet standing. way: see people.js. */
function stand(J, t, r, way = {}) {
  const s = J.s, w = way.leg || 1, a = Math.sin(t * 0.42 + r[0] * 6.3) * 0.6 + Math.sin(t * 0.23 + r[1] * 6.3) * 0.4, out = way.out ? 1.5 : 1, sh = (w * (0.034 + 0.016 * r[7]) * out + a * 0.004) * s, far = 0.1 + 0.05 * r[8], ahead = lerp(-0.03, 0.13, r[9]), F = [], i = w > 0 ? 1 : 0;
  F[i] = [w * (0.052 + 0.014 * r[1]) * s, 0, 0.012]; F[1 - i] = [-w * far * s, 0, -ahead * s]; const turn = (way.turn ?? (r[5] - 0.5) * 0.3), toe = []; toe[i] = -w * (0.08 + 0.15 * r[1]); toe[1 - i] = w * (0.3 + 0.35 * r[5]);
  const look = way.head || [0, 0, 0], g = Math.sin(t * 0.19 + r[3] * 6.3), h = ss(0.25, 0.7, g) - ss(-0.25, -0.7, g); // now and then the head goes a little to one side, rests there, and comes back
  return { hip: [sh, J.pelvis[1] - 0.012 * s, 0], yaw: 0, lean: (way.lean ?? 0.02) + 0.03 * r[2], pelvis: -0.02, hunch: 0.03 + 0.05 * r[4], roll: -w * (0.06 + 0.03 * r[4]) * out, side: w * (0.045 + 0.02 * r[6]) * out, twist: turn + a * 0.012, breath: 0.012 * Math.sin(t * 1.55 + r[2] * 6.3), feet: F, footYaw: toe, hands: [[-0.235 * s, 0.77 * s, -0.03], [0.235 * s, 0.77 * s, -0.03]], head: { turn: turn - look[0] + 0.13 * h, pitch: look[1] + 0.03 * Math.sin(t * 0.31 + r[1] * 6), roll: look[2] + 0.03 * a }, knee: [0.12, 0.2, -1], curl: ['easy', 'easy'], elbow: [0.35, -0.2, 0.9], planted: true };
}
const spun = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [c * x - s * z, y, s * x + c * z]; };
/** When each foot is in the air while somebody turns round: [foot, from, to, where it goes: 1 half way round, 2 all the way], and how far round it is set down. */
const STEPS = [[0, 0, 0.24, 0.42], [1, 0.22, 0.48, 0.72], [0, 0.48, 0.74, 1], [1, 0.72, 0.98, 1]];
/** Feet while turning on the spot: each stays where it was set down until it is lifted again. w: 0 .. 1, body: how far round the body is, radians; G: the stride they stopped in, S: standing. */
function steps(G, S, w, body, spin, lead) {
  const feet = [], yaw = [], pitch = []; for (const i of [0, 1]) { const mine = STEPS.filter((q) => q[0] === (i === lead ? 0 : 1)), at = [[G.feet[i], 0, G.footYaw[i], G.footPitch?.[i] || 0], [S.feet[i], spin * Math.PI * mine[0][3], S.footYaw[i], 0], [G.feet[i], spin * Math.PI, G.footYaw[i], G.footPitch?.[i] || 0]], q1 = ss(mine[0][1], mine[0][2], w), q2 = ss(mine[1][1], mine[1][2], w), [A, B, k] = q2 > 0 ? [at[1], at[2], q2] : [at[0], at[1], q1], lift = 0.075 * Math.sin(Math.PI * k), a = spun(A[0], A[1]), b = spun(B[0], B[1]), ang = lerp(A[1], B[1], k); let p = [0, 1, 2].map((x) => lerp(a[x], b[x], k)); p[1] += lift; p = spun(p, -body); feet.push(p); yaw.push(lerp(A[2], B[2], k) - (ang - body)); pitch.push(lerp(A[3], B[3], k)); }
  return { feet, yaw, pitch };
}
/** The posture of p, t seconds after the picture was taken. st: where they are on their way (folk.js, state()). r: the person's own numbers. */
export function posture(J, t, r, p, st) {
  if (p.custom) return p.custom(J, t);
  if (p.squat) { const o = POSES.squat(J, t, r), s = J.s; o.hands = [[-0.16 * s, 0.5 * s, -0.36 * s], [0.03 * s, 0.47 * s, -0.4 * s]]; o.head = { turn: 0.25 + 0.1 * Math.sin(t * 0.3), pitch: 0.08 }; return o; }
  if (p.seat) { const o = POSES.sit(J, t, r, { seat: p.seat }); o.planted = false; return o; }
  const S = stand(J, t, r, p.way); let o = S; const does = (o2) => { for (const i of [0, 1]) { const k = p.way?.['LR'[i]] || p['LR'[i]], u = p.has?.find((q) => q.hand === i && q.it === 'umbrella'); if (u) hand(J, o2, i, u.back ? 'shoulder' : 'shade', t); else if (k && k !== 'fold') hand(J, o2, i, k, t); } if (p.way?.L === 'fold') folded(J, o2); return o2; };
  if (p.go && (st.k > 0 || st.round !== null)) { const G = gait(J, st.phase, Math.max(0.5, p.speed), r, {}); G.head.turn = p.look || G.head.turn; if (st.round === null) o = mix(S, G, st.k); else { const w = st.round, k = st.k, F = steps(G, S, w, st.body, p.spin || 1, G.feet[0][1] > G.feet[1][1] ? 0 : 1); o = mix(S, G, clamp(k, 0, 1)); o.feet = F.feet; o.footYaw = F.yaw; o.footPitch = F.pitch; o.twist = (o.twist || 0) - 0.25 * (p.spin || 1) * Math.sin(Math.PI * w); o.head = { turn: -0.55 * (p.spin || 1) * Math.sin(Math.PI * Math.min(1, w * 1.3)), pitch: -0.03 }; o.planted = true; } }
  does(o); o.planted = true; return o;
}
