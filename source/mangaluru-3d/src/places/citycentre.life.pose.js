// Postures that only the City Centre mall needs: sitting at a table, leaning on a rail, carrying a tray, mopping. Same rules as src/people/pose.js: J skeleton, t seconds, r the person's own numbers 0..1, p the place they were given; facing -z, feet at y = 0.
// They join the list of postures there, so that a crowd can use their names; the people of the streets never ask for them.
import { POSES } from '../people/pose.js';
import { SEATED, NOBAG } from '../people/index.js';
import { ss, lerp3 } from '../people/mesh.js';

const TOP = 0.76; // table
/** Where the mouth is, for this lean of the back. */
const mouth = (J, o) => { const u = J.eye[1] - 0.075 * J.s - J.pelvis[1], a = o.lean + o.hunch * 0.5; return [0, o.hip[1] + u * Math.cos(a) - 0.01, o.hip[2] - u * Math.sin(a) - 0.115 * J.s]; };
/** Sitting at a table whose edge is p.edge in front of the hips. p.act: eat, talk, phone, rest, back. */
export function table(J, t, r, p = {}) {
  const s = J.s, E = p.edge ?? 0.27, act = p.act || 'eat', o = POSES.sit(J, t, r, { seat: p.seat ?? 0.45 }), y = TOP + 0.024, reach = -Math.max(E + 0.13, 0.36 * s), x0 = 0.15 * s; o.breath = 0.012 * Math.sin(t * 1.55 + r[2] * 6.3); o.hunch = 0.06; o.lean = { eat: 0.17, talk: 0.12, phone: 0.1, rest: 0.2, back: -0.12 }[act] + 0.05 * r[5]; o.pelvis = act === 'back' ? -0.2 : -0.02;
  if (s < 0.93) o.hip[1] += 0.03; o.feet = [[-0.1 * s - 0.02 * r[1], 0, -0.36 * s - 0.08 * r[2]], [0.1 * s + 0.02 * r[3], 0, -0.36 * s - 0.08 * r[4]]]; o.knee = [0.1, 0.6, -1];
  if (act === 'back') { o.hands = [[-0.09 * s, o.hip[1] + 0.105 * s, -0.17 * s], [0.1 * s, o.hip[1] + 0.105 * s, -0.16 * s]]; o.palm = [[0, -1, 0], [0, -1, 0]]; return o; }
  // both forearms rest on the edge, elbows out and a little above it
  o.hands = [[-x0 * 0.55, y, reach], [x0 * 0.55, y, reach - 0.015]]; o.palm = [[0.15, -1, 0], [-0.15, -1, 0]]; o.handDir = [[0.62, -0.02, -0.75], [-0.62, -0.02, -0.75]]; o.elbow = [0.95, -0.12, 0.35]; o.curl = ['easy', 'easy'];
  const k = J.right || r[7] < 0.86 ? 1 : 0, g = k ? 1 : -1;
  if (act === 'eat') { const T = 6 + 3 * r[8], u = (t / T + r[9]) % 1, up = ss(0.02, 0.2, u) * ss(0.46, 0.3, u), low = [g * 0.07 * s, y + 0.045, reach - 0.03], m = mouth(J, o), q = lerp3(low, [g * 0.018, m[1] - 0.012, m[2] - 0.045 * s], up); q[1] += 0.05 * Math.sin(Math.PI * up) * (1 - up); o.hands[k] = q; o.handDir[k] = [-g * (0.5 + 0.2 * up), -0.55 + 1.25 * up, -0.65 + 0.95 * up]; o.palm[k] = lerp3([-g * 0.3, -0.8, 0.3], [-g * 0.4, 0.1, 1], up); o.elbow = [[-0.95, -0.12, 0.35], [0.95, -0.12, 0.35]]; o.elbow[k] = [g * 0.95, -0.12 - 0.35 * up, 0.3 - 0.2 * up]; o.head = { turn: 0.08 * Math.sin(t * 0.3 + r[1] * 6), pitch: -0.3 + 0.12 * up }; }
  if (act === 'talk') { const T = 6 + 4 * r[8], u = (t / T + r[9]) % 1, on = ss(0, 0.1, u) * ss(0.62, 0.5, u), w = Math.sin(t * 2.9 + r[1] * 6), z = Math.sin(t * 1.7 + r[3] * 6); o.hands[k] = lerp3(o.hands[k], [g * (0.17 + 0.03 * w) * s, y + (0.17 + 0.03 * z) * s, reach + 0.02 - 0.03 * w], on); o.handDir[k] = lerp3(o.handDir[k], [-g * 0.2, 0.55, -0.8], on); o.palm[k] = lerp3(o.palm[k], [-g * 0.8, 0.3, 0.3], on); o.head = { turn: 0.12 * Math.sin(t * 0.5 + r[2] * 6), pitch: -0.06 + 0.05 * Math.sin(t * 1.3 + r[3] * 6) * on }; }
  if (act === 'phone') { o.hands[k] = [g * 0.05 * s, y + 0.2 * s, reach + 0.03]; o.handDir[k] = [-g * 0.42, 0.58, -0.62]; o.palm[k] = [-g * 0.12, 0.62, 0.75]; o.curl = ['easy', 'easy']; o.curl[k] = 'phone'; o.elbow = [[-0.95, -0.2, 0.3], [0.95, -0.2, 0.3]]; o.head = { turn: -0.05 * g, pitch: -0.42 - 0.04 * Math.sin(t * 0.21) }; o.phone = k; }
  if (act === 'rest') o.head.pitch -= 0.04; return o;
}
/** Forearms on the steel rail round the openings (its top 1.07 m over the floor, 0.43 m in front of the feet), looking down into the hall. */
export function railing(J, t, r, p = {}) {
  const s = J.s, y = 1.07 + 0.035, tall = J.side[1].shoulder[1] > y + 0.16, o = POSES.stand(J, t, r, 0); o.lean = tall ? 0.3 + 0.08 * r[5] : 0.08; o.pelvis = 0.08; o.hip[2] = tall ? 0.03 : -0.05; o.hands = tall ? [[-0.07 * s, y, -0.47], [0.08 * s, y + 0.012, -0.49]] : [[-0.15 * s, y, -0.4], [0.15 * s, y, -0.4]]; o.handDir = tall ? [[0.8, -0.05, -0.55], [-0.8, -0.05, -0.55]] : [[0.1, -0.1, -1], [-0.1, -0.1, -1]]; o.palm = [[0, -1, 0.1], [0, -1, 0.1]]; o.elbow = [0.95, -0.15, 0.3]; o.curl = tall ? ['easy', 'easy'] : ['grip', 'grip']; o.head = { turn: o.head.turn * 0.8, pitch: -0.28 - 0.14 * r[4] }; void p; return o;
}
/** Both hands under a tray 0.36 m in front, 1.05 m up. */
export function tray(J, t, r) { const s = J.s, o = POSES.stand(J, t, r, 0); o.hands = [[-0.2 * s, 1.045, -0.33], [0.2 * s, 1.045, -0.33]]; o.palm = [[0.5, 0.85, 0], [-0.5, 0.85, 0]]; o.handDir = [[0.12, 0.05, -1], [-0.12, 0.05, -1]]; o.elbow = [0.35, -0.9, 0.4]; o.curl = ['flat', 'flat']; o.roll = 0; return o; }
/** Two hands on a mop handle that leans away from the feet: from (0.1, 1.32, -0.24) down to the floor at (0.02, 0, -0.95). */
export const MOP = [[0.1, 1.38, -0.21], [0.02, 0.02, -0.95]];
export function mop(J, t, r) { const s = J.s, o = POSES.stand(J, t, r, 0), P = (y) => { const k = (MOP[0][1] - y) / (MOP[0][1] - MOP[1][1]); return MOP[0].map((v, i) => v + (MOP[1][i] - v) * k); }; o.lean = 0.2; o.hands = [P(0.88 * s), P(1.18 * s)]; o.handDir = [[0.75, -0.2, -0.5], [-0.75, 0.05, -0.4]]; o.palm = [[0.2, 0.1, 1], [-0.2, 0.1, -1]]; o.elbow = [0.8, -0.5, 0.2]; o.curl = ['grip', 'grip']; o.head = { turn: 0, pitch: -0.35 }; return o; }
Object.assign(POSES, { table, railing, tray, mop }); SEATED.add('table'); NOBAG.add('table');
