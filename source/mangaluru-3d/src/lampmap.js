// The light of every street lamp and every lit board at once. Worked out on a map of the ground, one point a metre: how much light arrives, and from which
// side. Every surface reads it (src/reveal.js), so a whole street is lit for the price of two lookups in one picture (one, because the ground already uses 15 of the 16 pictures a graphics chip allows). Buildings stand in the way of the light.
// Pure numbers apart from the texture. Estimated: lamp strength (125 here = one cool white LED street lamp, about 3000 candela; a lit board gives about 150 candela a square metre, so 6 here).
import * as THREE from 'three';
import { LAMPLIGHT } from './reveal.js';

/** Boards that shine: {e, n, y, nx, nn, area}. Filled by whoever builds them; y is absolute, nx, nn = where the board faces. */
export const SHINING = [];
const N0 = new THREE.Vector3(), P0 = new THREE.Vector3(), KNOWN = new Set();
export function shining(matrix, x, y, z, w, h, part = 1) {
  if (w * h < 0.5) return; P0.set(x + w / 2, y + h / 2, z).applyMatrix4(matrix); N0.set(0, 0, 1).transformDirection(matrix); const k = [P0.x, P0.y, P0.z, N0.x, N0.z].map((v) => v.toFixed(2)).join(); if (KNOWN.has(k)) return; KNOWN.add(k); // a square of the street that comes back brings its boards again: they are lit once
  SHINING.push({ e: P0.x, n: -P0.z, y: P0.y, nx: N0.x, nn: -N0.z, area: w * h * part });
}

export class LampMap {
  /** box: [e0, e1, n0, n1] in metres; ground(e, n); walls: [{p: [[e, n] ...]}] what stops light. */
  constructor({ box, ground, walls, cell = 1 }) {
    const [e0, e1, n0, n1] = box, W = (this.W = Math.ceil((e1 - e0) / cell)), H = (this.H = Math.ceil((n1 - n0) / cell)); Object.assign(this, { e0, n1, cell, done: new WeakSet() });
    this.E = new Float32Array(W * H * 4); this.D = new Float32Array(W * H * 4); this.solid = new Uint8Array(W * H); this.out = new Uint16Array(W * H * 8); /* upper half: light and ground height; lower half: direction */
    // the ground every 4 m, evened out in between
    const g = 4, gw = Math.ceil((e1 - e0) / g) + 2, gh = Math.ceil((n1 - n0) / g) + 2, G = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) G[j * gw + i] = ground(e0 + i * g, n1 - j * g);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) * cell / g, y = (j + 0.5) * cell / g, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, k = b * gw + a; this.E[(j * W + i) * 4 + 3] = (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + gw] * (1 - u) + G[k + gw + 1] * u) * v; }
    for (const { p } of walls) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [e, n] of p) { a = Math.min(a, e); b = Math.max(b, e); c = Math.min(c, n); d = Math.max(d, n); } for (let j = Math.max(0, Math.floor((n1 - d) / cell)); j <= Math.min(H - 1, (n1 - c) / cell); j++) for (let i = Math.max(0, Math.floor((a - e0) / cell)); i <= Math.min(W - 1, (b - e0) / cell); i++) { const e = e0 + (i + 0.5) * cell, n = n1 - (j + 0.5) * cell; let In = false; for (let q = 0, r = p.length - 1; q < p.length; r = q++) if ((p[q][1] > n) !== (p[r][1] > n) && e < (p[r][0] - p[q][0]) * (n - p[q][1]) / (p[r][1] - p[q][1]) + p[q][0]) In = !In; if (In) this.solid[j * W + i] = 1; } }
    const t = (this.tex = new THREE.DataTexture(this.out, W, H * 2, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter;
    LAMPLIGHT.map.value = t; LAMPLIGHT.box.value.set(e0, -n1, 1 / (W * cell), 1 / (H * cell));
  }
  /** One light: I candela, colour c, reach R metres; nx, nn: shines only to that side. */
  light({ e, n, y, I, c, R, nx = 0, nn = 0, log = null }) {
    const { W, H, e0, n1, cell, E, D, solid } = this, one = nx || nn, i0 = Math.max(1, Math.floor((e - R - e0) / cell)), i1 = Math.min(W - 2, (e + R - e0) / cell), j0 = Math.max(1, Math.floor((n1 - n - R) / cell)), j1 = Math.min(H - 2, (n1 - n + R) / cell);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * W + i; if (solid[k]) continue; const dx = e - (e0 + (i + 0.5) * cell), dn = n - (n1 - (j + 0.5) * cell), f2 = dx * dx + dn * dn; if (f2 > R * R) continue;
      const up = Math.max(0.8, y - E[k * 4 + 3] - 0.3), d = Math.sqrt(f2 + up * up), side = one ? -(dx * nx + dn * nn) / d : 1; if (side <= 0.02) continue; const flat = Math.sqrt(f2);
      let free = true; for (let q = 1.3; q < flat - 1.6 && free; q += 0.9 * cell) if (solid[Math.floor((n1 - (n - dn / flat * (flat - q))) / cell) * W + Math.floor((e - dx / flat * (flat - q) - e0) / cell)]) free = false; if (!free) continue;
      const cos = up / d, cone = one ? side : Math.min(1, Math.max(0, (cos - 0.06) / 0.6)), edge = 1 - (flat / R) ** 4, v = I * cone * edge * edge / d ** 1.9, o = k * 4; if (v < 2e-4) continue;
      E[o] += v * c[0]; E[o + 1] += v * c[1]; E[o + 2] += v * c[2]; D[o] += v * dx / d; D[o + 1] += v * up / d; D[o + 2] -= v * dn / d; D[o + 3] += v; if (log) log.push(o, v * c[0], v * c[1], v * c[2], v * dx / d, v * up / d, -v * dn / d, v);
    }
  }
  /** The ground was measured anew inside this box [e0, e1, n0, n1], because a place with its own ground has opened. Light counts as high up when it is far over the ground kept here. */
  *level([a, b, c, d], ground) {
    const { W, H, e0, n1, cell, E } = this, g = 3, i0 = Math.max(0, Math.floor((a - e0) / cell)), i1 = Math.min(W - 1, Math.floor((b - e0) / cell)), j0 = Math.max(0, Math.floor((n1 - d) / cell)), j1 = Math.min(H - 1, Math.floor((n1 - c) / cell)), w = Math.ceil((i1 - i0 + 1) * cell / g) + 2, h = Math.ceil((j1 - j0 + 1) * cell / g) + 2; if (i1 <= i0 || j1 <= j0) return;
    const G = new Float32Array(w * h), x0 = e0 + i0 * cell, y0 = n1 - j0 * cell; for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) G[j * w + i] = ground(x0 + i * g, y0 - j * g); if (j % 4 === 0) yield null; }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i - i0 + 0.5) * cell / g, y = (j - j0 + 0.5) * cell / g, p = Math.floor(x), q = Math.floor(y), u = x - p, v = y - q, k = q * w + p; E[(j * W + i) * 4 + 3] = (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + w] * (1 - u) + G[k + w + 1] * u) * v; } yield null;
  }
  /** Everything not yet on the map, a few at a time. heads: street lamps {e, n, y, k, warm}. */
  *add(heads) {
    let i = 0; for (const h of heads) { if (this.done.has(h)) continue; this.done.add(h); this.light({ e: h.e, n: h.n, y: h.y, I: 125 * h.k, c: h.warm ? [1, 0.6, 0.27] : [0.77, 0.86, 1], R: 38 }); if (++i % 4 === 0) yield null; }
    // Boards, and the open shops under the low ones, spill light on the footpath. Many small ones close together count as one.
    const G = new Map(); for (const b of SHINING) { if (this.done.has(b)) continue; this.done.add(b); const k = [Math.round(b.e / 3), Math.round(b.n / 3), Math.round(Math.atan2(b.nx, b.nn) * 2)].join(), g = G.get(k) || G.set(k, { e: 0, n: 0, y: 0, nx: 0, nn: 0, a: 0 }).get(k), w = b.area; g.e += b.e * w; g.n += b.n * w; g.y += b.y * w; g.nx += b.nx * w; g.nn += b.nn * w; g.a += w; }
    for (const g of G.values()) { const a = g.a, L = Math.hypot(g.nx, g.nn) || 1, nx = g.nx / L, nn = g.nn / L, e = g.e / a + nx * 0.6, n = g.n / a + nn * 0.6; this.light({ e, n, y: g.y / a, I: Math.min(170, 6 * a), c: [1, 0.92, 0.8], R: Math.min(38, 14 + 3.4 * Math.sqrt(a)), nx, nn }); if (++i % 12 === 0) yield null; }
    yield null; this.publish();
  }
  /** Lamps that come and go, as in a race: exactly these burn beside those of the street. What each one adds is kept, so that the same can be taken away again, also after the ground was measured anew. */
  *guests(heads) {
    this.want = heads; if (this.busy) return; this.busy = true; // the job under way goes on until what was asked for last is there
    const G = (this.lent ||= new Map()), { E, D } = this, right = () => G.size === this.want.length && this.want.every((h) => G.has(h));
    while (!right()) {
    for (const [h, log] of G) { if (this.want.includes(h)) continue; for (let i = 0; i < log.length; i += 8) { const o = log[i]; for (let c = 0; c < 3; c++) E[o + c] = Math.max(0, E[o + c] - log[i + 1 + c]); for (let c = 0; c < 4; c++) D[o + c] -= log[i + 4 + c]; } G.delete(h); yield null; }
    for (const h of this.want) { if (G.has(h)) continue; const log = []; this.done.add(h); this.light({ e: h.e, n: h.n, y: h.y, I: 125 * h.k, c: h.warm ? [1, 0.6, 0.27] : [0.77, 0.86, 1], R: 38, log }); G.set(h, log); yield null; }
    }
    this.busy = false; this.publish();
  }
  /** A lamp is not a point and light creeps round corners: even out the edges of the shade, but not through walls. Height (the fourth number) is left alone. */
  soften(E) {
    const { W, H, solid } = this; let a = E; for (const step of [1, W, 1, W]) { const b = a.slice(); for (let k = step; k < W * H - step; k++) { if (solid[k]) continue; const l = solid[k - step] ? k : k - step, r = solid[k + step] ? k : k + step; for (let c = 0; c < 3; c++) b[k * 4 + c] = a[k * 4 + c] * 0.5 + (a[l * 4 + c] + a[r * 4 + c]) * 0.25; } a = b; } return a;
  }
  /** Into the picture the graphics chip reads. Points inside a building take the light just outside it, so its walls have no dark seam. */
  publish() {
    const { W, H, D, solid, out } = this, E = this.soften(this.E), F = THREE.DataUtils.toHalfFloat, near = [1, -1, W, -W, W + 1, W - 1, 1 - W, -W - 1]; for (let k = 0; k < W * H; k++) {
      let r = E[k * 4], g = E[k * 4 + 1], b = E[k * 4 + 2], x = D[k * 4], y = D[k * 4 + 1], z = D[k * 4 + 2], w = D[k * 4 + 3];
      if (solid[k]) { let m = 0; for (const q of near) { const o = (k + q) * 4; if (o < 0 || o >= E.length || solid[k + q]) continue; r += E[o]; g += E[o + 1]; b += E[o + 2]; x += D[o]; y += D[o + 1]; z += D[o + 2]; w += D[o + 3]; m++; } if (m) { r /= m; g /= m; b /= m; } }
      const o = k * 4, d = o + W * H * 4; out[o + 3] = F(E[o + 3]); out[o] = F(r); out[o + 1] = F(g); out[o + 2] = F(b); /* also where it is dark again */ if (w > 1e-4) { out[d] = F(x / w); out[d + 1] = F(y / w); out[d + 2] = F(z / w); } }
    this.tex.needsUpdate = true;
  }
}
