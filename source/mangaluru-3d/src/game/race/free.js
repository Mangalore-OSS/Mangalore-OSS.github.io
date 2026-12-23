// A race without a fixed line: from one checkpoint to the next, by whatever way you find. Some checkpoints are inside a house, on a certain floor, and some have to be reached on foot.
// Only numbers and rules, no drawing: scripts/check-race.mjs.
import { Race } from './course.js';

/** Is somebody at this checkpoint? y: height of the feet; it only counts where the checkpoint is on a floor of a house. */
export const reached = (m, { e, n, y }, walking) => Math.hypot(e - m.e, n - m.n) < m.reach && (m.y === undefined || (y !== undefined && Math.abs(y - m.y) < 1.6)) && (!m.foot || walking);

export class FreeRace extends Race {
  reset() { super.reset(); this.d = 0; }
  update(dt, me, walking = true) {
    if (this.state !== 'run') return super.update(dt, me);
    this.t += dt; this.off = 0; if (this.t >= this.kept * 0.25) { this.kept++; this.trail.push([+me.e.toFixed(2), +me.n.toFixed(2), +me.h.toFixed(3), ...(me.y === undefined || !walking ? [] : [+me.y.toFixed(2)])]); }
    const m = this.todo; this.d = Math.hypot(me.e - m.e, me.n - m.n); /** Close enough, but still sitting in a vehicle. */ this.getOut = !walking && !!m.foot && this.d < m.reach + 14; if (!reached(m, me, walking)) return '';
    this.splits.push(this.t); this.next++; if (this.next < this.C.marks.length) return 'mark';
    this.state = 'done'; this.record = !this.best || this.t < this.best.time; if (this.record) this.best = { time: this.t, splits: this.splits, trail: this.trail }; return 'finish';
  }
  get far() { return this.d; }
}
