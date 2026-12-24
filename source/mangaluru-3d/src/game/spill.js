// Falling off a motorbike or a scooter, and getting up again. Nobody is hurt: the machine lies down on its side, the rider sails off, lands on the bottom, sees stars,
// shakes it off, walks back, picks the machine up and rides on. Pure numbers, so it can be tested without drawing (scripts/check-handling.mjs); the picture is made by rider().
import * as THREE from 'three';
import { toss, tumble, tumbled, dazed } from '../people/tumble.js';
import { POSES, habits, mix, skeleton } from '../people/pose.js';
import { figureFor } from '../people/index.js';
import { ME } from '../people/me.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), FLAT = 1.25, DROP = 0.45, LIFT = 1.05, QUICK = 1.45, HURRY = 2.1, LONGEST = 9.5;
/** Knocks slower than this only make the machine wobble, m/s. */
export const HOLDS = 4;
const REC = { ...ME, helmet: '#1c1d21' };
/** The machine at me = {e, n, h} ran into something at v m/s. side: 1 falls to the right, -1 to the left. w: as for people/tumble.js. */
export function begin(me, v, side, w, r = Math.random) {
  const c = Math.cos(me.h), s = Math.sin(me.h), f = Math.sign(v) || 1, x = { e: me.e, n: me.n, y: w.height(me.e, me.n), h: me.h, v: 0, J: skeleton(REC), r: habits(REC.seed) };
  toss(x, { de: s * f, dn: c * f, v: clamp(Math.abs(v) * 0.42, 1, 4.5), side: side * f }, w, r); x.fall.alt = 0.55; const at = ([k, b]) => ({ e: me.e + c * k + s * b, n: me.n - s * k + c * b }), room = (p) => !w.hard(p.e, p.n) && !w.taken(p.e, p.n), near = [-0.62 * side, 0], to = [near, [0.62 * side, 0], [0, -1.35], [0, 1.35]].map(at).find(room) || at([0, 0]); // picked up from the side the wheels point to
  x.fall.way = [{ ...to, y: w.height(to.e, to.n), h: me.h + side * Math.PI / 2, home: true }]; const round = at([0.3 * side, -1.45 * f]); if (at(near).e === to.e && room(round)) x.fall.way.push(round); /* round the end of the machine: neither over it nor into the corner of what was hit */ me.v = 0; return (me.spill = { t: 0, all: 0, k: 'down', side, x, to });
}
/** One moment of it. Sets me.spill.tip (radians, + to the right) and .up (how far the machine is lifted by what sticks out). Returns false when one rides on. */
export function step(me, dt, w) {
  const q = me.spill; if (!q) return false; q.t += dt; q.all += dt; if (q.x.fall && !tumble(q.x, dt * ({ fly: 1, back: HURRY }[q.x.fall.k] || QUICK), w)) q.x.fall = null;
  if (q.k === 'down') { const k = clamp(q.t / DROP), b = q.t > DROP ? 0.09 * Math.abs(Math.sin((q.t - DROP) * 14)) * Math.exp(-(q.t - DROP) * 7) : 0; q.tip = q.side * (FLAT * k * k - b); if (!q.x.fall || q.all > LONGEST) { Object.assign(q.x, { e: q.to.e, n: q.to.n, y: w.height(q.to.e, q.to.n), h: me.h + q.side * Math.PI / 2, fall: null }); q.k = 'lift'; q.t = 0; } }
  else { q.tip = q.side * FLAT * (1 - ease(clamp((q.t - 0.25) / (LIFT - 0.25)))); if (q.t >= LIFT + 0.12) { me.spill = null; return false; } }
  q.up = 0.12 * Math.abs(Math.sin(q.tip)); return true;
}
/** The posture of the rider for this moment, and whether they see stars. */
export function posture(q, now) {
  if (q.x.fall) return tumbled(q.x, now); const J = q.x.J, s = J.s, k = Math.sin(Math.PI * clamp(q.t / LIFT)) ** 0.7, stand = POSES.stand(J, now, q.x.r), low = { ...stand, hip: [0, 0.62 * s, 0.16 * s], lean: 0.7, pelvis: 0.35, hands: [[-0.24 * s, 0.52 * s, -0.42 * s], [0.24 * s, 0.52 * s, -0.42 * s]], elbow: [0.6, -0.1, 0.6], palm: undefined, handDir: undefined, head: { turn: 0, pitch: -0.15 } }; return { ...mix(stand, low, k), curl: stand.curl };
}
export const giddy = (q) => dazed(q.x);
/** The rider on their own feet, for as long as they are off the machine. */
export function rider() {
  const m = figureFor(REC, { pose: 'stand' }, 'near'), G = new THREE.Group(), own = POSES.stand(skeleton(REC), 0, habits(REC.seed)); m.frustumCulled = false; G.add(m); G.visible = false;
  G.userData.show = (q, now) => { G.visible = !!q; if (!q) return; m.userData.pose({ ...posture(q, now), pose: 'stand', curl: own.curl, phone: own.phone }, now); G.position.set(q.x.e, q.x.y, -q.x.n); G.rotation.y = -q.x.h; }; return G;
}
