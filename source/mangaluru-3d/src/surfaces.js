// The sums behind every ground and wall texture: numbers only, no picture and no three.js, so that a worker can do them beside the page (src/mixer.js).
// All surface textures are generated here. Nothing is copied from photographs.

let seed = 7;
export const setSeed = (s) => { seed = s; }, getSeed = () => seed;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = (a) => a[Math.floor(rnd() * a.length)];

const H = new Float32Array(65536); for (let i = 0; i < 65536; i++) H[i] = rnd();
const hash = (x, y, p, q, k) => H[(((x % p) + p) % p * 157 + ((y % q) + q) % q * 1009 + k * 7919) & 65535];
const fade = (t) => t * t * (3 - 2 * t);
export function noise(x, y, p, q = p, k = 0) { // tiles every p, q cells
  const i = Math.floor(x), j = Math.floor(y), u = fade(x - i), v = fade(y - j);
  return (hash(i, j, p, q, k) * (1 - u) + hash(i + 1, j, p, q, k) * u) * (1 - v) + (hash(i, j + 1, p, q, k) * (1 - u) + hash(i + 1, j + 1, p, q, k) * u) * v;
}
export function fbm(u, v, f, oct = 5, k = 0) { let s = 0, a = 0.5, n = 0; for (let o = 0; o < oct; o++) { s += a * noise(u * f, v * f, f, f, k + o); n += a; a *= 0.5; f *= 2; } return s / n; }
function worley(u, v, f, k = 0) { // [nearest, second, cell id]
  const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) {
    const px = i + dx + hash(i + dx, j + dy, f, f, k + 11), py = j + dy + hash(i + dx, j + dy, f, f, k + 12), d = Math.hypot(px - x, py - y);
    if (d < a) { b = a; a = d; id = hash(i + dx, j + dy, f, f, k + 13); } else if (d < b) b = d;
  }
  return [a, b, id];
}

/** fn(u,v) -> [r,g,b (0-255), height 0-1, roughness 0-1]; metres = size of one tile */
let part = 1; /** Share of the full width: 0.5 for phones. */ export const setPart = (k) => { part = k; };
function surface(N, metres, depth, fn, M = N) {
  N *= part; M *= part;
  const px = () => ({ data: new Uint8ClampedArray(N * M * 4) }), a = px(), b = px(), c = px(), h = new Float32Array(N * M);
  for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
    const o = fn(x / N, 1 - y / M), i = y * N + x, j = i * 4; h[i] = o[3];
    a.data[j] = o[0]; a.data[j + 1] = o[1]; a.data[j + 2] = o[2]; a.data[j + 3] = 255;
    c.data[j] = 255; c.data[j + 1] = o[4] * 255; c.data[j + 2] = 0; c.data[j + 3] = 255;
  }
  const k = depth / (metres / N) / 2;
  for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, j = i * 4;
    const dx = (h[y * N + (x + N - 1) % N] - h[y * N + (x + 1) % N]) * k, dy = (h[((y + 1) % M) * N + x] - h[((y + M - 1) % M) * N + x]) * k;
    const l = 1 / Math.hypot(dx, dy, 1);
    b.data[j] = (dx * l * 0.5 + 0.5) * 255; b.data[j + 1] = (dy * l * 0.5 + 0.5) * 255; b.data[j + 2] = (l * 0.5 + 0.5) * 255; b.data[j + 3] = 255;
  }
  return { map: a.data, normalMap: b.data, roughnessMap: c.data };
}
const mix = (a, b, t) => a + (b - a) * t, cl = (x) => Math.max(0, Math.min(1, x)), st = (a, b, x) => fade(cl((x - a) / (b - a)));
const tint = (c, m) => [c[0] * m, c[1] * m, c[2] * m];
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export const surfaces = {
  // Sun-bleached cement concrete of Court Road
  concrete: () => surface(1024, 4, 0.006, (u, v) => {
    const big = fbm(u, v, 4, 5), fine = fbm(u, v, 96, 3, 20), [d, , id] = worley(u, v, 110, 3), pebble = st(0.42, 0.18, d) * (id > 0.45 ? 1 : 0);
    const brush = noise(u * 6, v * 420, 6, 420, 5) * 0.5;
    let c = lerp3([146, 131, 112], [172, 156, 135], big); c = tint(c, 0.86 + fine * 0.24 + (pebble ? (id - 0.7) * 0.35 : 0));
    return [...c, 0.5 + fine * 0.25 + pebble * 0.35 + brush * 0.12, 0.86 + fine * 0.1];
  }),
  // Worn grey-brown surface of KRR Road
  asphalt: () => surface(1024, 3, 0.011, (u, v) => {
    const big = fbm(u, v, 3, 5, 40), fine = fbm(u, v, 128, 2, 50), [d, , id] = worley(u, v, 128, 6), stone = st(0.5, 0.2, d);
    let c = lerp3([116, 107, 96], [150, 139, 124], big); c = lerp3(c, lerp3([92, 88, 86], [186, 176, 162], id), stone * 0.55); c = tint(c, 0.8 + fine * 0.35);
    return [...c, stone * 0.7 + fine * 0.3, 0.82 + fine * 0.14];
  }),
  // Red lateritic soil
  soil: () => surface(1024, 3, 0.03, (u, v) => {
    const big = fbm(u, v, 4, 6, 60), fine = fbm(u, v, 64, 4, 70), [d, , id] = worley(u, v, 40, 9), stone = id > 0.72 ? st(0.42, 0.2, d) : 0;
    let c = lerp3([126, 82, 58], [178, 124, 92], big); c = lerp3(c, lerp3([110, 74, 58], [190, 160, 134], id * 2 - 1), stone * 0.8); c = tint(c, 0.75 + fine * 0.45);
    return [...c, big * 0.4 + fine * 0.3 + stone * 0.6, 0.95];
  }),
  // Rough ground cover under trees and on verges
  verge: () => surface(1024, 3, 0.05, (u, v) => {
    const big = fbm(u, v, 5, 5, 80), fine = fbm(u, v, 90, 4, 90), blade = noise(u * 220, v * 34, 220, 34, 6), [d, , id] = worley(u, v, 30, 14), leaf = id > 0.7 ? st(0.36, 0.3, d) : 0;
    let c = lerp3([74, 62, 40], [98, 112, 52], st(0.35, 0.65, big)); c = tint(c, 0.6 + fine * 0.5 + blade * 0.3); c = lerp3(c, lerp3([120, 78, 44], [168, 128, 78], fine), leaf * 0.8);
    return [...c, fine * 0.5 + blade * 0.3 + leaf * 0.3, 0.95];
  }),
  // Laterite block masonry in thin courses (about 0.36 x 0.15 m), weathered to grey-brown as on the south wall
  laterite: () => surface(2048, 4, 0.032, (u, v) => {
    const rows = 13, cols = 11, row = Math.floor(v * rows), n1 = fbm(u, v, 24, 3, 100) - 0.5;
    const x = (u + (row % 2) * 0.05 + hash(row, 3, rows, 9, 2) * 0.02) * cols + n1 * 0.16, y = v * rows + (fbm(u, v, 20, 3, 105) - 0.5) * 0.22;
    const col = Math.floor(x), fx = x - col, fy = y - Math.floor(y), id = hash(col, Math.floor(y), cols, rows, 8), id2 = hash(col, Math.floor(y), cols, rows, 9);
    const edge = Math.min(fx * 0.36, (1 - fx) * 0.36, fy * 0.154, (1 - fy) * 0.154), joint = st(0.002, 0.016, edge);
    const [p] = worley(u, v, 150, 17), pit = st(0.16, 0.42, p), pit2 = st(0.12, 0.35, worley(u, v, 62, 19)[0]), fine = fbm(u, v, 180, 3, 110), big = fbm(u, v, 5, 5, 120);
    let c = lerp3([116, 92, 74], [158, 128, 104], id); c = lerp3(c, id2 > 0.86 ? [168, 104, 76] : [128, 116, 102], id2 * 0.6);
    c = lerp3(c, [54, 45, 38], st(0.42, 0.72, big) * 0.72); c = tint(c, (0.55 + 0.45 * pit) * (0.7 + 0.3 * pit2) * (0.78 + fine * 0.44)); c = lerp3([74, 64, 54], c, joint);
    return [...c, joint * (0.52 + id * 0.25) + pit * 0.12 + pit2 * 0.12 + fine * 0.08, 0.95];
  }, 1024),
  // Dressed grey stone in courses (behind the Gate 7 ramp)
  coursed: () => surface(1024, 2, 0.03, (u, v) => {
    const rows = 9, w = (fbm(u, v, 14, 3, 330) - 0.5) * 0.22, y = v * rows + w, r = Math.floor(y), n = 6, x = u * n + hash(r, 1, rows, 5, 33) + w, k = Math.floor(x), fx = x - k, fy = y - r, id = hash(k, r, n, rows, 34), e = Math.min(fx * 0.33, (1 - fx) * 0.33, fy * 0.22, (1 - fy) * 0.22), j = st(0.004, 0.02, e), fine = fbm(u, v, 90, 4, 335), big = fbm(u, v, 5, 4, 336);
    let c = lerp3([108, 103, 96], [158, 151, 140], id); c = lerp3(c, [84, 86, 66], st(0.5, 0.78, big) * 0.6); c = tint(c, 0.68 + fine * 0.6); c = lerp3([58, 54, 48], c, j); return [...c, j * (0.6 + id * 0.25) + fine * 0.18, 0.94];
  }),
  // Interlocking cement cobbles on the ramp
  cobble: () => surface(1024, 2, 0.02, (u, v) => {
    const rows = 14, y = v * rows, r = Math.floor(y), n = 10, x = u * n + (r % 2) * 0.5, k = Math.floor(x), fx = x - k, fy = y - r, id = hash(k, r, n, rows, 36), e = Math.min(fx * 0.2, (1 - fx) * 0.2, fy * 0.143, (1 - fy) * 0.143), j = st(0.002, 0.014, e), fine = fbm(u, v, 110, 3, 340), big = fbm(u, v, 4, 5, 341);
    let c = lerp3([128, 118, 106], [164, 153, 138], id); c = lerp3(c, [104, 86, 68], st(0.42, 0.75, big) * 0.6); c = tint(c, 0.74 + fine * 0.46); c = lerp3([70, 62, 50], c, j); return [...c, j * (0.7 + id * 0.12) + fine * 0.1, 0.93];
  }),
  // Red and grey interlocking footpath blocks, dirty in the joints
  paver: () => surface(512, 1.6, 0.012, (u, v) => {
    const rows = 16, n = 8, y = v * rows, r = Math.floor(y), x = u * n + (r % 2) * 0.5 + Math.sin(y * 6.283) * 0.05, k = Math.floor(x), fx = x - k, fy = y - r, id = hash(k, r, n, rows, 61), e = Math.min(fx * 0.2, (1 - fx) * 0.2, fy * 0.1, (1 - fy) * 0.1), j = st(0.001, 0.009, e), fine = fbm(u, v, 80, 3, 610), big = fbm(u, v, 3, 5, 611);
    let c = lerp3(r % 4 === 0 ? [150, 140, 126] : [150, 84, 66], r % 4 === 0 ? [176, 166, 150] : [172, 102, 80], id); c = lerp3(c, [112, 92, 74], st(0.4, 0.75, big) * 0.55); c = tint(c, 0.74 + fine * 0.44); c = lerp3([72, 58, 46], c, j); return [...c, j * (0.7 + id * 0.14) + fine * 0.1, 0.92];
  }),
  // Grey cement footpath tiles, 0.3 m each, four sorts of wear by four; colour comes from the geometry
  flag: () => surface(1024, 1.2, 0.012, (u, v) => {
    const n = 4, x = u * n, y = v * n, k = Math.floor(x), r = Math.floor(y), fx = x - k, fy = y - r, id = hash(k, r, n, n, 81), e = Math.min(fx, 1 - fx, fy, 1 - fy) * 0.3, j = st(0.0015, 0.007, e), chip = st(0.01, 0.03, e + (fbm(u, v, 26, 3, 814) - 0.42) * 0.07), fine = fbm(u, v, 130, 3, 810), big = fbm(u, v, 5, 5, 811), [d] = worley(u, v, 60, 82), pit = st(0.1, 0.3, d);
    let g = 200 + id * 26; g *= (0.72 + fine * 0.4) * (0.86 + 0.14 * pit) * (0.86 + 0.14 * chip); let c = [g, g * 0.985, g * 0.955]; c = lerp3(c, [128, 112, 94], st(0.42, 0.78, big) * 0.55); c = lerp3([74, 66, 56], c, j); return [...c, j * 0.7 + chip * 0.12 + fine * 0.12 + pit * 0.06, 0.94];
  }),
  // Red and grey cement blocks laid as a chequer, 0.4 m each (City Centre forecourt)
  chequer: () => surface(1024, 3.2, 0.012, (u, v) => {
    const n = 8, x = u * n, y = v * n, k = Math.floor(x), r = Math.floor(y), id = hash(k, r, n, n, 71), sx = (x - k) * 2 % 1, sy = (y - r) * 2 % 1, big = fbm(u, v, 3, 6, 712), fine = fbm(u, v, 120, 3, 710), wear = fbm(u, v, 9, 4, 713), e = Math.min(sx, 1 - sx, sy, 1 - sy) * 0.2, j = st(0.0015, 0.008, e), red = (k + r) % 2;
    let c = red ? lerp3([128, 74, 62], [152, 90, 74], id) : lerp3([126, 120, 112], [154, 147, 137], id); c = lerp3(c, [98, 88, 78], st(0.4, 0.78, big) * 0.6); c = lerp3(c, [150, 140, 128], st(0.55, 0.8, wear) * 0.3); c = tint(c, 0.7 + fine * 0.5); c = lerp3([60, 52, 46], c, j * 0.75 + 0.25 * (e > 0.008)); return [...c, j * (0.7 + id * 0.12) + fine * 0.1, 0.9];
  }),
  // Random rubble stone
  rubble: () => surface(1024, 2.4, 0.06, (u, v) => {
    const w = fbm(u, v, 12, 3, 130) * 0.02, [a, b, id] = worley(u + w, v + w, 9, 21), edge = b - a, g = st(0.03, 0.16, edge), fine = fbm(u, v, 90, 4, 140), big = fbm(u, v, 5, 4, 150);
    let c = lerp3([84, 74, 64], [138, 116, 94], id); c = lerp3(c, [58, 54, 48], st(0.45, 0.75, big) * 0.6); c = tint(c, 0.65 + fine * 0.65); c = lerp3([46, 40, 34], c, g);
    return [...c, g * (0.6 + id * 0.3) + fine * 0.15, 0.94];
  }),
  // Old cement render, black with algae (left side of Court Road)
  algae: () => surface(1024, 4, 0.012, (u, v) => {
    const big = fbm(u, v, 4, 6, 160), fine = fbm(u, v, 80, 4, 170), run = noise(u * 70, v * 3, 70, 3, 31) * 0.6 + noise(u * 180, v * 5, 180, 5, 32) * 0.4, crack = Math.abs(fbm(u, v, 6, 5, 180) - 0.5) < 0.004 ? 1 : 0;
    let c = lerp3([112, 104, 90], [60, 56, 49], st(0.3, 0.7, run * 0.6 + big * 0.5)); c = lerp3(c, [34, 34, 31], st(0.5, 0.78, big * 0.6 + run * 0.45)); c = lerp3(c, [84, 88, 58], st(0.62, 0.8, fbm(u, v, 7, 4, 190)) * 0.4);
    c = tint(c, (0.78 + fine * 0.42) * (1 - crack * 0.5));
    return [...c, fine * 0.4 + big * 0.4 - crack * 0.5, 0.93];
  }),
  // Neutral painted plaster; colour comes from the geometry
  plaster: () => surface(1024, 4, 0.004, (u, v) => {
    const big = fbm(u, v, 3, 6, 200), fine = fbm(u, v, 110, 3, 210), run = noise(u * 50, v * 2, 50, 2, 41), g = 0.9 + fine * 0.08 - st(0.5, 0.85, big) * 0.12 - st(0.7, 0.95, run) * 0.12;
    return [250 * g, 247 * g, 241 * g, fine, 0.86 + fine * 0.1];
  }),
  // Clay Mangalore tiles
  tile: () => surface(1024, 2, 0.05, (u, v) => {
    const cols = 8, rows = 6, y = v * rows, r = Math.floor(y), x = u * cols + (r % 2) * 0.5, col = Math.floor(x), fx = x - col, fy = y - r, id = hash(col, r, cols, rows, 51);
    const ridge = Math.pow(Math.abs(Math.sin(fx * Math.PI)), 0.6) * 0.5 + (1 - fy) * 0.5, gap = st(0, 0.07, Math.min(fx, 1 - fx)) * st(0, 0.06, fy), big = fbm(u, v, 5, 5, 220), fine = fbm(u, v, 90, 3, 230);
    let c = lerp3([140, 72, 48], [184, 104, 70], id); c = lerp3(c, [66, 52, 44], st(0.42, 0.72, big) * 0.75); c = tint(c, (0.4 + 0.6 * gap) * (0.75 + fine * 0.45));
    return [...c, ridge * gap, 0.88];
  }),
  // Corrugated sheet; neutral
  sheet: () => surface(512, 1.5, 0.035, (u, v) => { const w = Math.sin(u * Math.PI * 2 * 10) * 0.5 + 0.5, big = fbm(u, v, 4, 5, 240), g = 0.72 + w * 0.16 + big * 0.2; return [240 * g, 236 * g, 232 * g, w, 0.55 + big * 0.3]; }),
  bark: () => surface(512, 1.2, 0.05, (u, v) => {
    const w = fbm(u, v, 8, 4, 250) * 0.12, r = noise((u + w) * 34, v * 5, 34, 5, 61) * 0.65 + noise((u + w) * 80, v * 12, 80, 12, 62) * 0.35, big = fbm(u, v, 4, 4, 260);
    const c = tint(lerp3([92, 80, 68], [142, 128, 110], big), 0.45 + r * 0.8); return [...c, r, 0.95];
  }),
};
/** Pixels across, metres of one tile, pixels up if it is not square. */
export const SIZES = { concrete: [1024, 4], asphalt: [1024, 3], soil: [1024, 3], verge: [1024, 3], laterite: [2048, 4, 1024], coursed: [1024, 2], cobble: [1024, 2], paver: [512, 1.6], flag: [1024, 1.2], chequer: [1024, 3.2], rubble: [1024, 2.4], algae: [1024, 4], plaster: [1024, 4], tile: [1024, 2], sheet: [512, 1.5], bark: [512, 1.2] };
