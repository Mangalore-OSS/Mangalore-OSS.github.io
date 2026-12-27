// Work that goes on while the visitor is already looking: each job is a generator, done in slices of a few milliseconds between frames.
// Every job keeps its own run of random numbers, so a place comes out the same whether it is built at once or in slices.
import { getSeed, setSeed } from './textures.js';
import { LEAN } from './lean.js';

const unseen = () => typeof document === 'object' && (document.hidden || (!LEAN.on && !document.hasFocus()));

export class Background {
  constructor() { this.jobs = []; this.done = 0; this.slow = 0; this.worst = 0; }
  /** job: a generator. each(value) gets whatever it yields that is not null; end() runs when it is finished. Jobs run one after the other. */
  add(name, job, { each, end, weight = 1 } = {}) { this.jobs.push({ name, job, each, end, weight, seed: 7 }); return this; }
  /** The same, but before everything else that waits. */
  first(name, job, o) { this.add(name, job, o); this.jobs.unshift(this.jobs.pop()); return this; }
  get busy() { return this.jobs.length > 0; }
  /** One pause to pause step of the first job. Returns false when nothing is left. */
  step() { const J = this.jobs[0]; if (!J) return false; const outer = getSeed(); setSeed(J.seed); let r; try { r = J.job.next(); if (!r.done && r.value) J.each?.(r.value); } finally { J.seed = getSeed(); setSeed(outer); } if (r.done) { this.jobs.shift(); this.done += J.weight; J.end?.(); } return this.jobs.length > 0; }
  /** Call once a frame. dt: how long the last frame took, in seconds. A machine that is already struggling gets less extra work, but never none. calm: milliseconds, when nobody is moving yet (a question is open, the countdown runs) and more can be done. A tab nobody is looking at gets few frames, so it does more in each: that is asked of the browser, never guessed from slow frames, or a slow phone does half a second of work in every frame, which keeps the frames slow. A phone gives a third of its time: it has to stay ahead of whoever drives. */
  tick(dt, calm = 0) { if (!this.jobs.length) return; const ms = calm || (dt > 0.2 && unseen() ? (dt > 0.5 ? 500 : 90) : dt > 0.05 ? (LEAN.on ? Math.min(45, dt * 350) : 6) : dt > 0.03 ? 9 : 12), t = performance.now(); let q = t; do { const a = q; this.step(); q = performance.now(); if (q - a > this.worst) { this.worst = q - a; } } while (this.jobs.length && q - t < ms); }
  /** Everything that is left, now. For the start, up to a point: until() says when to stop. pause() may draw the loading picture. */
  async run(until = () => false, pause = null) { let t = performance.now(); while (this.jobs.length && !until()) { this.step(); if (pause && performance.now() - t > 40) { await pause(); t = performance.now(); } } }
}
