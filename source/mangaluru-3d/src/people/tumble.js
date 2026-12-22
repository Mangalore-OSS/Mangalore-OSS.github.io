// Bumped into: nobody is ever hurt. People leap aside at the last moment, or they are bounced up with flailing arms, land on their bottom, see stars,
// get up, shake their head and walk back to what they were doing. Pure numbers and postures, so it can be tested without drawing (scripts/check-crash.mjs).
//
// w = {height(e, n), hard(e, n): a wall or the edge of one, taken(e, n): a vehicle stands or drives there, out(e, n): the way out from under the player's vehicle, [de, dn], or null}
import { clamp, lerp, ss } from './mesh.js';
import { POSES, gait, mix } from './pose.js';

const G = 9.8, DIZZY = 1.9, UP = 1.05, HOP = 0.5, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** May a body go from one place to the next? Never into a wall, up a wall or off an edge. */
const free = (w, e0, n0, e1, n1) => !w.hard(e1, n1) && Math.abs(w.height(e1, n1) - w.height(e0, n0)) < 0.3;
const begin = (x, k, o) => { const old = x.fall, way = old ? old.way : [{ e: x.e, n: x.n, y: x.y, h: x.h, home: true }]; if (old) way.push({ e: x.e, n: x.n }); x.fall = { k, t: 0, alt: Math.max(0, x.y - w0(o.w, x)), way, ...o, w: undefined }; x.v = 0; return x.fall; }, w0 = (w, x) => (x.fall ? w.height(x.e, x.n) : x.y);

/** Hit by something that moves (de, dn) at v m/s; side: -1 or 1, which way it is shorter out of its path. r: () => 0..1 */
export function toss(x, { de, dn, v, side }, w, r = Math.random) {
  const on = clamp(v * 1.02 + 0.5, 1, 9), out = side * (2.3 + 0.8 * r()), f = begin(x, 'fly', { w, ve: de * on + dn * out, vn: dn * on - de * out, vy: 3 + clamp(v * 0.09, 0, 1.1) + 0.4 * r(), spin: r() < 0.4 ? side * 7.2 : 0, seed: r() * 9, bounced: false }); x.h = Math.atan2(-f.ve, -f.vn); return f;
}
/** Out of the way in one leap. False when there is no room on either side. */
export function hop(x, { de, dn, side }, w, far = 1.35) {
  for (const s of [side, -side]) { const e = dn * s, n = -de * s; let ok = true, pe = x.e, pn = x.n; for (let d = 0.2; d <= far + 0.01 && ok; d += 0.2) { const qe = x.e + e * d, qn = x.n + n * d; if (!free(w, pe, pn, qe, qn) || w.taken(qe, qn)) ok = false; pe = qe; pn = qn; } if (!ok) continue; begin(x, 'hop', { w, ve: (e * far) / HOP, vn: (n * far) / HOP, look: Math.atan2(-de, -dn) }); return true; } return false;
}
/** Somebody on foot ran into them: a step or two sideways with their arms out. */
export const stagger = (x, { de, dn, side }, w) => begin(x, 'reel', { w, ve: de * 1.3 + dn * side * 0.9, vn: dn * 1.3 - de * side * 0.9, look: Math.atan2(-de, -dn) });

/** One moment of it. Sets x.e, x.n, x.y, x.h; returns false when they are back where they were. */
export function tumble(x, dt, w) {
  const f = x.fall; f.t += dt; const slide = () => { const L = Math.hypot(f.ve, f.vn) * dt, m = Math.max(1, Math.ceil(L / 0.12)); for (let i = 0; i < m; i++) { const e = x.e + (f.ve * dt) / m, n = x.n + (f.vn * dt) / m; if (free(w, x.e, x.n, e, n) && !w.taken(e, n, true)) { x.e = e; x.n = n; } else if (free(w, x.e, x.n, e, x.n)) { x.e = e; f.vn *= -0.2; } else if (free(w, x.e, x.n, x.e, n)) { x.n = n; f.ve *= -0.2; } else { f.ve *= -0.15; f.vn *= -0.15; break; } } }, next = (k) => { f.k = k; f.t = 0; }, slow = (k) => { const q = Math.exp(-k * dt); f.ve *= q; f.vn *= q; };
  const o = f.k !== 'back' && f.k !== 'hop' && w.out?.(x.e, x.n); if (o) { const s = 3.2 * dt, e = x.e + o[0] * s, n = x.n + o[1] * s; if (free(w, x.e, x.n, e, n)) { x.e = e; x.n = n; } } // nobody sits under a vehicle: they shuffle out to the side
  if (f.k === 'fly') { slide(); f.vy -= G * dt; f.alt += f.vy * dt; x.h += f.spin * dt; if (f.alt <= 0 && f.vy < 0) { f.alt = 0; if (!f.bounced) { f.bounced = true; f.vy *= -0.3; f.ve *= 0.5; f.vn *= 0.5; f.spin = 0; f.landed = true; } else next('sit'); } }
  else if (f.k === 'sit') { slide(); slow(5); if (f.t > DIZZY) next('up'); }
  else if (f.k === 'up') { if (f.t > UP) next('back'); }
  else if (f.k === 'hop') { slide(); f.alt = 1.05 * Math.sin(Math.PI * clamp(f.t / HOP)) * 0.27; if (f.t >= HOP) { f.alt = 0; f.ve = f.vn = 0; next('huff'); } }
  else if (f.k === 'reel') { slide(); slow(3.5); if (f.t > 0.65) next('huff'); }
  else if (f.k === 'huff') { x.h += clamp(wrap(f.look - x.h), -5 * dt, 5 * dt); if (f.t > 1.3) next('back'); }
  else if (f.k === 'back') {
    const to = f.way[f.way.length - 1], de = to.e - x.e, dn = to.n - x.n, d = Math.hypot(de, dn); if (d < 0.06) { if (!to.home) f.way.pop(); else { x.e = to.e; x.n = to.n; x.v = 0; x.h += clamp(wrap(to.h - x.h), -4 * dt, 4 * dt); x.y = lerp(x.y, to.y, Math.min(1, dt * 6)); if (Math.abs(wrap(to.h - x.h)) < 0.05 && Math.abs(x.y - to.y) < 0.02) { x.y = to.y; x.fall = null; return false; } return true; } }
    else { const go = Math.min(1.35, 0.35 + d * 2), e = de / d, n = dn / d, wait = w.taken(x.e + e * 0.5, x.n + n * 0.5) && !w.taken(x.e, x.n); x.v += clamp((wait ? 0 : go) - x.v, -4 * dt, 2.4 * dt); const s = Math.min(d, x.v * dt); x.e += e * s; x.n += n * s; x.h += clamp(wrap(Math.atan2(de, dn) - x.h), -5 * dt, 5 * dt); x.u = ((x.u || 0) + s / (x.stride || 1.3)) % 1; }
  }
  const y = w.height(x.e, x.n) + f.alt; x.y = f.k === 'fly' || f.k === 'hop' ? y : lerp(x.y, y, Math.min(1, dt * 14)); return true;
}

// ---- how it looks
const sat = (J, t, z) => { const s = J.s, a = Math.sin(t * 5.2), b = Math.cos(t * 5.2), k = ss(0.5, 0.9, t); return { hip: [0, 0.135 * s, 0], lean: -0.2 + 0.16 * k + 0.05 * a, pelvis: -0.12, side: 0.07 * b, feet: [[-0.19 * s, 0.0, -0.76 * s], [0.17 * s, 0.0, -0.7 * s]], footPitch: [1.05, 0.95], knee: [0.25, 1, -0.2], hands: [[-0.3 * s, 0.05 * s, 0.24 * s], [lerp(0.3, 0.12, k) * s, lerp(0.05, 0.78, k) * s, lerp(0.24, -0.1, k) * s]], elbow: [0.7, -0.1, 0.6], head: { turn: 0.3 * a, roll: 0.24 * b, pitch: -0.12 + 0.1 * b } }; };
const low = (J) => { const s = J.s; return { hip: [0, 0.4 * s, 0.1 * s], lean: 0.75, pelvis: 0.4, feet: [[-0.13 * s, 0, -0.16 * s], [0.13 * s, 0, -0.06 * s]], hands: [[-0.2 * s, 0.42 * s, -0.36 * s], [0.2 * s, 0.42 * s, -0.3 * s]], elbow: [0.6, 0, 0.6], head: { pitch: 0.1 } }; };
/** Arms and legs all over the place. */
const flail = (J, t, z) => { const s = J.s, q = t * 17 + z, a = Math.sin(q), b = Math.cos(q * 0.93), h = lerp(0.9, 0.62, ss(0, 0.25, t)) * s, k = ss(0, 0.2, t); return { hip: [0, h, 0], lean: -0.42 * k, pelvis: -0.3 * k, side: 0.1 * a, feet: [[-0.17 * s, h - (0.5 - 0.16 * a) * s, (-0.46 + 0.14 * b) * s], [0.17 * s, h - (0.5 + 0.16 * a) * s, (-0.46 - 0.14 * b) * s]], footPitch: [0.3 + 0.4 * a, 0.3 - 0.4 * a], knee: [0.3, 0.7, -0.8], hands: [[(-0.5 - 0.08 * b) * s, h + (0.62 + 0.24 * a) * s, (-0.12 + 0.2 * b) * s], [(0.5 + 0.08 * a) * s, h + (0.62 - 0.24 * a) * s, (-0.12 - 0.2 * b) * s]], elbow: [0.5, -0.5, 0.6], head: { pitch: 0.12, roll: 0.15 * b } }; };
/** The posture for this moment. curl and phone stay as they were, so the body need not be made again. */
export function tumbled(x, t) {
  const f = x.fall, J = x.J, u = f.t, still = () => POSES.stand(J, t, x.r); let q;
  if (f.k === 'fly') q = f.bounced ? mix(flail(J, u, f.seed), sat(J, 0, 0), 0.75) : flail(J, u, f.seed); else if (f.k === 'sit') q = mix(flail(J, 1, f.seed), sat(J, u, f.seed), ss(0, 0.16, u) * 0.25 + 0.75);
  else if (f.k === 'up') q = u < 0.5 ? mix(sat(J, DIZZY, f.seed), low(J), ss(0, 0.5, u)) : mix(low(J), still(), ss(0.5, UP, u));
  else if (f.k === 'hop') { const k = Math.sin(Math.PI * clamp(u / HOP)); q = mix(still(), flail(J, 0.12 + u * 0.4, 1.2), 0.3 + 0.6 * k); }
  else if (f.k === 'reel') q = mix(flail(J, 0.1 + u * 0.5, 0.5), still(), 0.35 + 0.65 * ss(0.1, 0.65, u));
  else if (f.k === 'huff') { const s = J.s, w = Math.sin(u * 13); q = still(); q.hands = [q.hands[0], [0.3 * s, (1.38 + 0.07 * w) * s, -0.3 * s]]; q.elbow = [0.5, -0.8, 0.3]; q.handDir = q.palm = undefined; q.head = { turn: 0.08 * w, pitch: 0.04 }; q = mix(still(), q, ss(0, 0.2, u) * ss(1.3, 1.1, u)); }
  else { const k = ss(0.45, 0.12, x.v); q = k < 1 ? gait(J, x.u || 0, Math.max(0.35, x.v), x.r, {}) : null; if (k > 0) q = q ? mix(q, still(), k) : still(); }
  const o = POSES[x.still ? x.pose : x.phone ? 'phone' : 'stand'] || POSES.stand, own = f.own || (f.own = (({ curl, phone }) => ({ curl, phone }))(o(J, t, x.r, x.p || {}))); q.curl = own.curl; q.phone = own.phone; return q;
}
/** Do they see stars now? */
export const dazed = (x) => !!x.fall && (x.fall.k === 'sit' || (x.fall.k === 'up' && x.fall.t < 0.5) || (x.fall.k === 'fly' && x.fall.bounced));
