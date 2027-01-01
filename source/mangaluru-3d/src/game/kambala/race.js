// The race of one memory: two teams, one winner. Only numbers, no drawing, so that it can be tried without a picture (scripts/check-kambala.mjs).
import { START, FINISH } from './field.js';

/** A run of about ten seconds over a hundred metres, as the films show it. Metres a second; ESTIMATED from the films. */
export const PACE = { top: 11.3, pull: 1.25 /* seconds until they are nearly at full speed */, brake: 4.6, stop: 3.7 /* where the pair comes to rest, metres north of the end */ };
const wave = (t, a, b) => Math.sin(t * 0.9 + a) * 0.6 + Math.sin(t * 2.1 + b) * 0.4;

/** chance(): 0..1. Gives both teams with u (metres along the track), v (speed), done (the second in which they crossed the line). */
export function race(chance = Math.random) {
  const first = chance() < 0.5 ? 0 : 1, close = 0.012 + 0.03 * chance(), T = [0, 1].map((i) => ({ i, u: START, v: 0, stride: chance(), late: i === first ? 0.1 + 0.25 * chance() : 0.05 * chance(), top: PACE.top * (i === first ? 1 : 1 - close), a: chance() * 6.3, b: chance() * 6.3, done: 0 }));
  const R = { teams: T, t: 0, winner: -1, over: false,
    step(dt) {
      R.t += dt; let still = 0;
      for (const q of T) {
        const t = R.t - q.late; if (t <= 0) continue; const want = q.top * (1 + 0.035 * wave(t, q.a, q.b)) * (1 - Math.exp(-t / PACE.pull)) + 1.2 * Math.exp(-t * 2), stop = Math.sqrt(2 * PACE.brake * Math.max(0, q.u - PACE.stop)); // up the ramp men with raised arms and the slope hold them
        q.v = Math.min(want, stop); if (q.u - PACE.stop < 0.02) q.v = 0; const u0 = q.u; q.u = Math.max(PACE.stop, q.u - q.v * dt); if (!q.done && q.u <= FINISH) { q.done = R.t - dt + dt * (u0 - FINISH) / Math.max(1e-6, u0 - q.u); if (R.winner < 0) R.winner = q.i; } if (q.v < 0.15 && q.done) still++;
      }
      if (R.winner >= 0 && T.every((q) => q.done)) R.winner = T[0].done <= T[1].done ? 0 : 1; R.over = still === 2; return R;
    },
    /** Where the eyes are: between the two noses, a little ahead. */ get front() { return Math.min(T[0].u, T[1].u) - 1; } };
  return R;
}
