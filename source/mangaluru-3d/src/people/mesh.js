// Small mesh builder for people: grids of points with a colour, a second colour, a place in the atlas and up to four bones.
export const hex = (c) => { if (Array.isArray(c)) return c; const n = parseInt(c.slice(1), 16); return c.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [n >> 16, (n >> 8) & 255, n & 255]; };
export const mixc = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => v + (b[i] - v) * t); };
export const KIND = { cloth: 0, skin: 1, hair: 2, wet: 3, hard: 4 }; // read by the shader
export class Build {
  constructor() { this.P = []; this.U = []; this.A = []; this.B = []; this.J = []; this.W = []; this.I = []; this.same = []; this.a = [255, 255, 255]; this.b = [0, 0, 0]; this.k = 0; this.cell = null; this.bone = [[0, 1]]; }
  /** Set the dye for what follows: colour, second colour (where the atlas mask says so), kind of surface. */
  ink(a, b = a, k = 'cloth') { this.a = hex(a); this.b = hex(b); this.k = KIND[k]; return this; }
  on(cell) { this.cell = cell; return this; }
  v(p, u, v, w, shade = 1) {
    const i = this.P.length / 3, c = this.cell, q = (t) => Math.max(0, Math.min(1, t)), s = this.a; this.P.push(p[0], p[1], p[2]); this.U.push(c[0] + c[2] * q(u), c[1] + c[3] * q(v));
    this.A.push(s[0] * shade, s[1] * shade, s[2] * shade, this.k * 50); this.B.push(this.b[0], this.b[1], this.b[2], 255); this.same.push(i);
    let l = w || this.bone; if (l.length > 4) l = [...l].sort((x, y) => y[1] - x[1]).slice(0, 4); let t = 0; for (const e of l) t += e[1]; for (let k = 0; k < 4; k++) { this.J.push(l[k] ? l[k][0] : 0); this.W.push(l[k] ? l[k][1] / t : 0); } return i;
  }
  tri(a, b, c) { this.I.push(a, b, c); }
  /** fn(i, j) -> [p, u, v, weights?, shade?] or null for a hole; i runs 0..nu, j 0..nv. close: last column meets the first. */
  grid(nu, nv, fn, { close = false, flip, skip, pole0, pole1 } = {}) { const i0 = this.I.length;
    const id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = fn(i, j); id.push(o ? this.v(...o) : -1); }
    const at = (i, j) => id[j * (nu + 1) + i], S = this.same; if (close) for (let j = 0; j <= nv; j++) S[at(nu, j)] = S[at(0, j)]; if (pole0) for (let i = 1; i <= nu; i++) S[at(i, 0)] = S[at(0, 0)]; if (pole1) for (let i = 1; i <= nu; i++) S[at(i, nv)] = S[at(0, nv)];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (a < 0 || b < 0 || c < 0 || d < 0 || (skip && skip(i, j))) continue; const f = (x, y, z) => (flip ? this.tri(x, z, y) : this.tri(x, y, z)); if (!(pole0 && j === 0)) f(a, b, c); if (!(pole1 && j === nv - 1)) f(a, c, d); }
    if (flip === undefined) this.outward(i0, close);
    return id;
  }
  /** Turn the last triangles so they face out: from their own middle if they close round something, else away from the body's upright axis. Shadows need this. */
  outward(i0, closed) { const { P, I } = this; let cx = 0, cy = 0, cz = 0, n = 0, sum = 0; if (closed) { for (let k = i0; k < I.length; k++, n++) { cx += P[I[k] * 3]; cy += P[I[k] * 3 + 1]; cz += P[I[k] * 3 + 2]; } cx /= n || 1; cy /= n || 1; cz /= n || 1; }
    for (let k = i0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; sum += (P[a] + P[b] + P[c] - 3 * cx) * (uy * vz - uz * vy) + (closed ? (P[a + 1] + P[b + 1] + P[c + 1] - 3 * cy) * (uz * vx - ux * vz) : 0) + (P[a + 2] + P[b + 2] + P[c + 2] - 3 * cz) * (ux * vy - uy * vx); }
    if (sum < 0) for (let k = i0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
  /** Round tube through stations {p, a, b, side?, w?, v?, n?}: a = half width along `side`, b = the other way. */
  tube(st, seg, { caps = [1, 1], front = [0, 0, -1], n = 2, u0 = 0, u1 = 1, bump, shade, cell2 } = {}) {
    const N = st.length, f = [], dir = (i) => { const a = st[Math.max(0, i - 1)].p, b = st[Math.min(N - 1, i + 1)].p; return unit(sub(b, a)); };
    for (let i = 0; i < N; i++) { const d = st[i].d || dir(i), F = st[i].f || front; let s = unit(cross(d, F)); const t = cross(s, d); f.push([s, t, d]); } let L = 0; const len = [0]; for (let i = 1; i < N; i++) len.push((L += dist(st[i].p, st[i - 1].p)));
    const at = (i, j) => { const s = st[j], [X, F] = f[j], th = (i / seg) * Math.PI * 2, c = Math.sin(th), e = Math.cos(th), m = s.n || n, h = bump ? bump(i / seg, j / (N - 1), j) : 0, u = Math.sign(c) * Math.abs(c) ** (2 / m) * (s.a + h), v = Math.sign(e) * Math.abs(e) ** (2 / m) * ((s.b ?? s.a) + h) + 0; return [s.p[0] + X[0] * u + F[0] * v, s.p[1] + X[1] * u + F[1] * v, s.p[2] + X[2] * u + F[2] * v]; };
    this.grid(seg, N - 1, (i, j) => [at(i, j), u0 + (u1 - u0) * i / seg, st[j].v ?? 1 - len[j] / (L || 1), st[j].w, shade ? shade(i / seg, j / (N - 1)) : 1], { close: true }); if (cell2) this.cell = cell2;
    [[0, 0], [N - 1, 1]].forEach(([j, e]) => { if (!caps[e]) return; const c = this.v(st[j].p, 0.5, st[j].v ?? 1 - e, st[j].w), r = []; for (let i = 0; i < seg; i++) r.push(this.v(at(i, j), i / seg, st[j].v ?? 1 - e, st[j].w)); for (let i = 0; i < seg; i++) { const a = r[i], b = r[(i + 1) % seg]; e ? this.tri(c, a, b) : this.tri(c, b, a); } });
  }
  /** Ball or pebble: radii r around p, optionally only part of it. */
  ball(p, r, nu = 8, nv = 6, w, { fn } = {}) { const R = Array.isArray(r) ? r : [r, r, r]; this.grid(nu, nv, (i, j) => { const t = (i / nu) * Math.PI * 2, f = (j / nv) * Math.PI, d = [Math.sin(f) * Math.sin(t), Math.cos(f), -Math.sin(f) * Math.cos(t)]; let q = [p[0] + d[0] * R[0], p[1] + d[1] * R[1], p[2] + d[2] * R[2]]; if (fn) q = fn(q, d); return [q, i / nu, 1 - j / nv, w]; }, { close: true, pole0: true, pole1: true }); }
  box(p, s, w, rot) { const [x, y, z] = s.map((v) => v / 2), F = [[[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z]], [[x, -y, z], [-x, -y, z], [-x, y, z], [x, y, z]], [[-x, -y, z], [-x, -y, -z], [-x, y, -z], [-x, y, z]], [[x, -y, -z], [x, -y, z], [x, y, z], [x, y, -z]], [[-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]], [[-x, -y, z], [x, -y, z], [x, -y, -z], [-x, -y, -z]]]; for (const f of F) { const k = f.map((q, i) => { const o = rot ? rot(q) : q; return this.v([p[0] + o[0], p[1] + o[1], p[2] + o[2]], i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0, w); }); this.tri(k[0], k[2], k[1]); this.tri(k[0], k[3], k[2]); } }
  /** Run a placement over everything added since `from`. */
  since(from, fn) { for (let i = from; i < this.P.length / 3; i++) { const p = fn([this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]]); this.P[i * 3] = p[0]; this.P[i * 3 + 1] = p[1]; this.P[i * 3 + 2] = p[2]; } }
  get n() { return this.P.length / 3; }
  done() {
    const { P, I, same } = this, n = this.n, N = new Float32Array(n * 3), pos = new Float32Array(P), find = (i) => { while (same[i] !== i) i = same[i]; return i; };
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [I[t], I[t + 1], I[t + 2]]) { const k = find(i) * 3; N[k] += x; N[k + 1] += y; N[k + 2] += z; } }
    for (let i = 0; i < n; i++) { const k = find(i) * 3, l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; if (k !== i * 3) { N[i * 3] = N[k]; N[i * 3 + 1] = N[k + 1]; N[i * 3 + 2] = N[k + 2]; } void l; } for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    return { n, tris: I.length / 3, pos, nor: N, uv: new Float32Array(this.U), ca: new Uint8Array(this.A.map((v) => Math.max(0, Math.min(255, Math.round(v))))), cb: new Uint8Array(this.B.map((v) => Math.max(0, Math.min(255, Math.round(v))))), joints: new Uint8Array(this.J), weights: new Float32Array(this.W), index: n < 65536 ? new Uint16Array(I) : new Uint32Array(I) };
  }
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, bell = (x, s) => Math.exp(-(x * x) / (s * s));
/** Own seeded stream, so making people never disturbs the shared one in textures.js that places draw from. */
export const stream = (seed) => { let s = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ 0x5bd1e995) >>> 0; const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.range = (a, b) => a + (b - a) * r(); r.pick = (l) => l[Math.floor(r() * l.length)]; r.odds = (o) => { const e = Object.entries(o); let t = r() * e.reduce((a, [, w]) => a + w, 0); for (const [k, w] of e) if ((t -= w) <= 0) return k; return e[0][0]; }; r.near = (m, s) => m + s * (r() + r() + r() - 1.5) / 0.87; return r; };
