// One road as numbers: a centre line with a half width to each side. Knows no place, so that the map of the whole city can use it without loading all of them (src/map3d/go.js).
import { curve } from './curve.js';

export class Road {
  #flat = null;
  constructor(o) { Object.assign(this, o); this.line = curve(o.pts.map(([e, n, h = 0]) => [e, n, h])); this.cum = [0]; for (let i = 1; i < this.line.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(this.line[i][0] - this.line[i - 1][0], this.line[i][1] - this.line[i - 1][1])); this.length = this.cum[this.cum.length - 1]; this.foot = o.foot || {}; this.half = Math.max(this.left, this.right); }
  seg(s) { let a = 0, b = this.cum.length - 2; while (a < b) { const m = (a + b + 1) >> 1; if (this.cum[m] <= s) a = m; else b = m - 1; } return a; }
  /** Real half widths [left, right] at s, kerb or wall foot, where they were measured along the road (`widths: [[n, left, right], ...]`); otherwise the drawn ones. */
  widthAt(s) { if (!this.widths) return [this.left, this.right]; const n = this.at(s)[1], W = this.widths; if (n >= W[0][0]) return W[0].slice(1); for (let i = 1; i < W.length; i++) if (n >= W[i][0]) { const t = (W[i - 1][0] - n) / (W[i - 1][0] - W[i][0]); return [1, 2].map((k) => +(W[i - 1][k] + (W[i][k] - W[i - 1][k]) * t).toFixed(2)); } return W[W.length - 1].slice(1); }
  /** [e, n, h, heading] at s metres along, r metres right of the centre line. h is the road's own surface there. */
  at(s, r = 0) {
    const i = this.seg(s), a = this.line[i], b = this.line[i + 1], L = this.cum[i + 1] - this.cum[i] || 1, t = (s - this.cum[i]) / L;
    const T = (j) => { const p = this.line[Math.max(0, j - 1)], q = this.line[Math.min(this.line.length - 1, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, u = T(i), v = T(i + 1), k = Math.max(0, Math.min(1, t)); let x = u[0] + (v[0] - u[0]) * k, y = u[1] + (v[1] - u[1]) * k; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
    return [a[0] + (b[0] - a[0]) * t + y * r, a[1] + (b[1] - a[1]) * t - x * r, a[2] + (b[2] - a[2]) * k - 0.012 * Math.abs(r), Math.atan2(x, y)];
  }
  /** Nearest point: {s, r, d, over} where over = metres past either end. */
  near(e, n, i0 = 0, i1 = this.line.length - 1) {
    let F = this.#flat; if (!F) { F = this.#flat = new Float64Array(this.line.length * 2); this.line.forEach((p, i) => { F[2 * i] = p[0]; F[2 * i + 1] = p[1]; }); } // the line, one number after the other: this is asked more often than anything else
    // Keep the first winner on a tie. Construct just one result even on long roads.
    let best = 1e18, k = -1, fraction, side, length2;
    for (let i = i0; i < i1; i++) {
      const ax = F[2 * i], ay = F[2 * i + 1], dx = F[2 * i + 2] - ax, dy = F[2 * i + 3] - ay;
      const L2 = dx * dx + dy * dy || 1e-9, f = ((e - ax) * dx + (n - ay) * dy) / L2;
      const t = Math.max(0, Math.min(1, f)), px = e - ax - dx * t, py = n - ay - dy * t, q = px * px + py * py;
      if (q < best) { best = q; k = i; fraction = f; side = px * dy - py * dx; length2 = L2; }
    }
    if (k < 0) return null;
    const t = Math.max(0, Math.min(1, fraction)), a = this.line[k], b = this.line[k + 1], L = Math.sqrt(length2), d = Math.sqrt(best);
    const end = (k === 0 && fraction < 0) || (k === this.line.length - 2 && fraction > 1);
    return { s: this.cum[k] + t * L, r: d * (side >= 0 ? 1 : -1), d, h: a[2] + (b[2] - a[2]) * t, over: end ? Math.abs(fraction < 0 ? fraction : fraction - 1) * L : 0 };
  }
}
