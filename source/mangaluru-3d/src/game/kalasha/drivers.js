// Vehicles on the old NH 66: two rows that never cross, towards the south round the east side of the circle and towards the north round the west side. IMAGINED: the pictures show what kinds drove there, not these ones.
import * as THREE from 'three';
import { lodVehicle, movingDress, seat } from '../../fleet.js';
import { BRIDGE, MID, place } from './site.js';
import { height } from './ground.js';

const KINDS = ['hatch', 'bus', 'auto', 'sedan', 'truck', 'hatch', 'auto'], SPEED = 7.2, A = BRIDGE.from + 4, B = BRIDGE.to - 4, STEP = 2;
/** One row: along NH 66, 3 m beside its line, and where the ring road is, round the middle at AWAY metres. side: 1 = east, towards the south. */
const AWAY = 31, SIDE = 3.1, lane = (side) => { const R = []; for (let s = A; s <= B; s += STEP) { const q = place(s, side * SIDE), d = Math.hypot(q[0] - MID[0], q[1] - MID[1]); if (d > 47) R.push(q); else if (d > 0 && !R.ring) { R.ring = R.length; } }
  const a = R[R.ring - 1], b = R[R.ring], turn = (q) => Math.atan2(q[0] - MID[0], q[1] - MID[1]), a0 = turn(a), a1 = a0 + ((side * (turn(b) - a0)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) * side, n = 40, arc = Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n, w = a0 + (a1 - a0) * t, x = Math.min(t, 1 - t) * n / 6, r = x >= 1 ? AWAY : AWAY + 16 * (1 - x * x * (3 - 2 * x)); return [MID[0] + Math.sin(w) * r, MID[1] + Math.cos(w) * r]; }); R.splice(R.ring, 0, ...arc); return R; };
export const WAYS = [1, -1].map((side) => { const L = lane(side); if (side < 0) L.reverse(); let d = 0; return L.map((p, i) => { if (i) d += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]); return [p[0], p[1], d]; }); });
const on = (W, d) => { let a = 0, b = W.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (W[m][2] <= d) a = m; else b = m; } const t = (d - W[a][2]) / (W[b][2] - W[a][2]); return [W[a][0] + (W[b][0] - W[a][0]) * t, W[a][1] + (W[b][1] - W[a][1]) * t]; };

export function* driverSteps() {
  const root = new THREE.Group(), all = [], seen = {}; root.name = 'kalasha-drivers'; for (const [w, W] of WAYS.entries()) for (const [i, kind] of KINDS.entries()) { const g = lodVehicle(kind, movingDress(kind, seen)); root.add(g); all.push({ g, W, d: W.at(-1)[2] * (i + 0.3 + w * 0.45) / KINDS.length }); yield null; }
  const put = (q, dt) => { const L = q.W.at(-1)[2]; q.d = (q.d + SPEED * dt) % L; const d = Math.min(Math.max(q.d, 1.5), L - 1.5), a = on(q.W, d - 1.4), b = on(q.W, d + 1.4), p = on(q.W, d); seat(q.g, p[0], p[1], Math.atan2(b[0] - a[0], b[1] - a[1]), height, false); for (const w of q.g.userData.wheels) w.spin.rotation.x -= SPEED * dt / w.r; };
  for (const q of all) put(q, 0);
  /** me: nobody drives into whoever stands on the road: the row behind waits. */
  return { root, all, update(dt, me) { for (const W of WAYS) { const row = all.filter((q) => q.W === W); if (me && row.some((q) => { const a = on(W, Math.min(q.d + 7, W.at(-1)[2])); return Math.hypot(a[0] - me.e, a[1] - me.n) < 4.6; })) continue; for (const q of row) put(q, dt); } } };
}
