// Every sound of the town, worked out from numbers: no recordings and nothing to download. Pure, so scripts/check-sound.mjs can measure it.
// Nobody has compared these with recordings from Mangaluru yet: engine layouts are real (cylinders, idle speeds), the tone of each is an estimate.
export const RATE = 32000;
const TAU = Math.PI * 2, rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
/** Ring filter run twice round the buffer, so the end flows into the beginning. kind: 'band' | 'low' | 'high'. */
function ring(x, kind, f, q, sr = RATE) {
  const w = TAU * Math.min(f, sr * 0.45) / sr, a = Math.sin(w) / (2 * q), c = Math.cos(w), n = 1 + a, b0 = (kind === 'band' ? a : kind === 'low' ? (1 - c) / 2 : (1 + c) / 2) / n, b1 = (kind === 'band' ? 0 : kind === 'low' ? 1 - c : -(1 + c)) / n, b2 = (kind === 'band' ? -a : kind === 'low' ? (1 - c) / 2 : (1 + c) / 2) / n, a1 = -2 * c / n, a2 = (1 - a) / n, y = new Float32Array(x.length); let p = 0, r = 0, s = 0, t = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * p + b2 * r - a1 * s - a2 * t; r = p; p = x[i]; t = s; s = v; y[i] = v; } return y;
}
const mix = (...L) => { const y = new Float32Array(L[0][0].length); for (const [x, g] of L) for (let i = 0; i < y.length; i++) y[i] += x[i] * g; return y; };
/** Same loudness for all (root mean square), soft at the top, no standing offset. */
function level(x, rms, top = 0.95) { let m = 0; for (const v of x) m += v; m /= x.length; let s = 0; for (const v of x) s += (v - m) ** 2; const g = rms / Math.sqrt(s / x.length || 1); for (let i = 0; i < x.length; i++) x[i] = top * Math.tanh((x[i] - m) * g / top); m = 0; for (const v of x) m += v; m /= x.length; for (let i = 0; i < x.length; i++) x[i] -= m; return x; }
const hiss = (n, seed) => { const r = rng(seed), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = r() * 2 - 1; return y; };

/** cyl: cylinders, two: two-stroke; at: the engine speed the loop is made at (turns a minute); body: [frequency, sharpness, loudness] of exhaust and casing; puff: seconds an exhaust pulse lasts;
    rough: how uneven the beats are; tick: valve and chain noise. idle and top: turns a minute. */
export const ENGINES = {
  car: { cyl: 4, at: 1900, idle: 850, top: 4200, puff: 0.0045, rough: 0.05, tick: 0.1, body: [[85, 1.4, 0.7], [190, 2, 1], [420, 2.4, 1.1], [1150, 1.4, 0.6]] },
  auto: { cyl: 1, at: 2100, idle: 1300, top: 4800, puff: 0.0042, rough: 0.14, tick: 0.3, body: [[118, 1.6, 0.85], [305, 2.4, 1], [760, 2.6, 0.62], [1900, 1.6, 0.3]] },
  bike: { cyl: 1, at: 2600, idle: 1400, top: 6500, puff: 0.0036, rough: 0.09, tick: 0.2, body: [[105, 1.5, 1], [240, 2, 0.8], [620, 2, 0.4], [1700, 1.5, 0.14]] },
  scooter: { cyl: 1, at: 3000, idle: 1700, top: 6500, puff: 0.0028, rough: 0.07, tick: 0.26, body: [[150, 1.4, 0.9], [350, 2, 0.8], [900, 2, 0.36], [2300, 1.4, 0.16]] },
  bus: { cyl: 6, at: 1150, idle: 620, top: 2300, puff: 0.006, rough: 0.09, tick: 0.42, body: [[62, 1.5, 1], [138, 2, 0.95], [330, 2, 0.5], [1250, 1.2, 0.26], [2600, 1.2, 0.12]] },
  lorry: { cyl: 4, at: 1400, idle: 700, top: 3000, puff: 0.0056, rough: 0.1, tick: 0.46, body: [[74, 1.5, 1], [165, 2, 0.95], [390, 2, 0.55], [1400, 1.2, 0.28], [2700, 1.2, 0.12]] },
  goods: { cyl: 1, at: 1800, idle: 1000, top: 3600, puff: 0.0055, rough: 0.16, tick: 0.55, body: [[96, 1.6, 1], [240, 2.2, 0.95], [610, 2.4, 0.6], [1750, 1.5, 0.32]] },
  small: { cyl: 2, at: 1700, idle: 950, top: 3600, puff: 0.0052, rough: 0.12, tick: 0.4, body: [[90, 1.5, 1], [210, 2, 0.9], [540, 2, 0.45], [1700, 1.3, 0.24]] },
};
export function engine(name, sr = RATE) {
  const E = ENGINES[name], rand = rng(name.length * 977 + E.at), beat = 120 / E.at / E.cyl, beats = Math.round(2.2 / beat / E.cyl) * E.cyl, n = Math.round(beats * beat * sr), x = new Float32Array(n), tick = new Float32Array(n), own = Array.from({ length: E.cyl }, () => 1 + (rand() - 0.5) * E.rough * 3);
  for (let k = 0; k < beats; k++) { const at = (k + (rand() - 0.5) * E.rough * 0.35) * beat * sr, a = own[k % E.cyl] * (1 + (rand() - 0.5) * E.rough * 2), len = Math.round(E.puff * 7 * sr); for (let i = 0; i < len; i++) { const t = i / sr, e = Math.exp(-t / E.puff) * Math.min(1, i / (0.0006 * sr)); x[(((Math.round(at) + i) % n) + n) % n] += a * e * (0.82 + 0.36 * rand()) * Math.cos(t / E.puff * 0.9); } for (const d of [0.18, 0.62]) { const o = Math.round(at + d * beat * sr); for (let i = 0; i < 0.0035 * sr; i++) tick[(((o + i) % n) + n) % n] += (rand() * 2 - 1) * Math.exp(-i / (0.0008 * sr)) * (0.7 + 0.6 * rand()); } }
  const edge = x.map((v, i) => v - 0.955 * x[(i || n) - 1]); /* the crack of each pulse, not only its push: small speakers cannot play the push */
  return level(mix(...E.body.map(([f, q, g]) => [ring(edge, 'band', f, q, sr), g * (f > 200 ? 1.5 : 1)]), [ring(x, 'low', 160, 0.7, sr), 0.02], [ring(tick, 'band', 2700, 1.1, sr), E.tick * 0.22]), 0.17);
}

/** Horns: [notes in Hz, how reedy, seconds, breaks]. An auto's bulb-like electric peep, a scooter's thin one, a car's pair, a bus's air horns. */
export const HORNS = { auto: [[430, 437], 0.75, 0.24], scooter: [[505], 0.7, 0.16], car: [[402, 497], 0.45, 0.34], bus: [[277, 330, 415], 0.6, 0.85] };
export function horn(name, sr = RATE) {
  const [notes, reed, len] = HORNS[name], n = Math.round((len + 0.09) * sr), x = new Float32Array(n), r = rng(name.length * 31); for (const f0 of notes) { let p = r(); for (let i = 0; i < n; i++) { const t = i / sr, f = f0 * (1 - 0.05 * Math.exp(-t * 60)) * (1 + 0.003 * Math.sin(t * 190)); p += f / sr; let v = 0; for (let h = 1; h < 14 && h * f0 < sr * 0.42; h++) v += Math.sin(TAU * p * h) * Math.pow(h, -0.55 - (1 - reed)) * (1 + 1.6 * Math.exp(-((h * f0 - 2500) ** 2) / 9e5)); x[i] += v * Math.min(1, t / 0.008) * (t > len ? Math.exp(-(t - len) / 0.016) : 1); } }
  return level(ring(x, 'high', 260, 0.7, sr), 0.2);
}

/** One footfall: heel, then sole. ground: 'hard' | 'soil' | 'wet'. Several of each, so no two in a row are the same. */
export function step(ground, seed, sr = RATE) {
  const r = rng(seed * 7919 + 13), n = Math.round(0.24 * sr), N = hiss(n, seed * 31 + 5), x = new Float32Array(n), gap = 0.055 + r() * 0.03, H = { hard: [0.009, 1, 0.5], soil: [0.022, 0.6, 0.9], wet: [0.012, 0.8, 0.8] }[ground];
  for (let i = 0; i < n; i++) { const t = i / sr, u = t - gap; x[i] = N[i] * (H[1] * Math.exp(-t / H[0]) * Math.min(1, t / 0.001) + (u > 0 ? H[2] * 0.6 * Math.exp(-u / (H[0] * 2.4)) * Math.min(1, u / 0.004) : 0)) + (ground === 'soil' ? 0.35 : 0.8) * Math.sin(TAU * (86 + 20 * r()) * t) * Math.exp(-t / 0.02) * 0.5; if (ground === 'soil' && r() < 0.004) for (let k = 0; k < 40 && i + k < n; k++) x[i + k] += (r() - 0.5) * 0.4 * Math.exp(-i / n * 4); }
  const f = ground === 'hard' ? [ring(x, 'band', 1300 + 500 * r(), 0.7, sr), ring(x, 'low', 260, 0.8, sr)] : ground === 'soil' ? [ring(x, 'band', 820, 0.6, sr), ring(x, 'low', 220, 0.8, sr)] : [ring(x, 'band', 1100, 0.6, sr), ring(x, 'low', 240, 0.8, sr)]; const y = mix([f[0], 1], [f[1], 0.8]);
  if (ground === 'wet') for (let k = 0; k < 7; k++) { const o = Math.round((0.02 + 0.13 * r()) * sr), f0 = 900 + 1700 * r(), g = 0.05 + 0.07 * r(); for (let i = 0; i < 0.03 * sr && o + i < n; i++) { const t = i / sr; y[o + i] += g * Math.sin(TAU * (f0 * t + f0 * 9 * t * t)) * Math.exp(-t / 0.007) * Math.min(1, t / 0.001); } }
  for (let i = 0; i < 0.02 * sr; i++) y[n - 1 - i] *= i / (0.02 * sr); let m = 0; for (const v of y) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) y[i] *= 0.5 / m; return y;
}

/** Rain as two loops: 'fall' is thousands of small drops on ground and leaves, 'roof' the drumming on sheet metal over your head. */
export function rain(kind, sr = RATE) {
  const n = 6 * sr, r = rng(kind.length * 101), d = new Float32Array(n), N = hiss(n, 77); const count = kind === 'roof' ? 1900 : 5200; for (let k = 0; k < count; k++) { const o = Math.floor(r() * n), a = r() ** 3, f = kind === 'roof' ? 260 + 900 * r() : 1400 + 3600 * r(), T = kind === 'roof' ? 0.011 : 0.0035; for (let i = 0; i < T * 6 * sr; i++) d[(o + i) % n] += a * Math.sin(TAU * f * i / sr) * Math.exp(-i / (T * sr)); }
  return level(kind === 'roof' ? mix([ring(d, 'low', 1500, 0.7, sr), 1], [ring(N, 'band', 480, 0.6, sr), 0.35]) : mix([ring(ring(N, 'high', 700, 0.7, sr), 'low', 5200, 0.6, sr), 0.5], [d, 0.5], [ring(N, 'band', 260, 0.5, sr), 0.18]), 0.13);
}
/** Air past the windows and tyres on concrete; wet = the long hiss of water thrown up. */
export const road = (wet, sr = RATE) => { const n = 4 * sr, N = hiss(n, wet ? 5 : 9); return level(wet ? mix([ring(N, 'band', 2300, 0.5, sr), 1], [ring(N, 'band', 700, 0.6, sr), 0.4]) : mix([ring(N, 'low', 340, 0.7, sr), 1], [ring(N, 'band', 900, 0.6, sr), 0.25]), 0.13); };
/** The town further off: a low, uneven murmur without any single thing in it. */
export function town(sr = RATE) { const n = 12 * sr, A = ring(hiss(n, 3), 'band', 210, 0.5, sr), B = ring(hiss(n, 8), 'band', 640, 0.5, sr), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / n * TAU; y[i] = A[i] * (1 + 0.35 * Math.sin(t * 2) + 0.2 * Math.sin(t * 5 + 1)) + 0.4 * B[i] * (1 + 0.4 * Math.sin(t * 3 + 2)); } return level(y, 0.1); }
/** Night insects: a few crickets, each with its own pitch and pulse, that fit the loop exactly. */
export function crickets(sr = RATE) { const n = 8 * sr, y = new Float32Array(n), r = rng(21); for (let k = 0; k < 6; k++) { const f = 3900 + 1500 * r(), rate = Math.round((2 + 2.4 * r()) * 8), g = 0.3 + 0.7 * r(), ph = r(), on = 0.35 + 0.3 * r(); for (let i = 0; i < n; i++) { const u = (i / n * rate + ph) % 1; if (u > on) continue; const v = u / on, p = (v * 4) % 1; y[i] += g * Math.sin(TAU * f * i / sr) * Math.sin(Math.PI * p) ** 2 * Math.sin(Math.PI * v); } } return level(y, 0.06); }
/** Birds of a Mangaluru street by day: the house crow's rough caw, the koel's rising two notes, a short chirp. */
export function bird(kind, seed, sr = RATE) {
  const r = rng(seed * 733 + 3), len = { crow: 0.42, koel: 0.62, chirp: 0.2 }[kind], n = Math.round((len + 0.03) * sr), y = new Float32Array(n); let p = 0, q = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / len; if (u > 1) break; const e = Math.sin(Math.PI * Math.min(1, u)) ** 0.6; if (kind === 'crow') { const f = (560 + 60 * r() * 0.2) * (1 + 0.16 * Math.sin(Math.PI * u) - 0.1 * u); p += f / sr; q += 71 / sr; let v = 0; for (let h = 1; h < 9; h++) v += Math.sin(TAU * p * h) * [0.4, 0.9, 1, 0.8, 0.5, 0.35, 0.2, 0.12][h - 1]; y[i] = (v * (0.6 + 0.4 * Math.sin(TAU * q)) + (r() - 0.5) * 1.6) * e; } else if (kind === 'koel') { const b = u > 0.3, f = b ? 1180 + 330 * Math.min(1, (u - 0.3) * 2.6) : 930; p += f / sr; y[i] = (Math.sin(TAU * p) + 0.16 * Math.sin(TAU * 2 * p)) * (b ? Math.sin(Math.PI * (u - 0.3) / 0.7) : 0.4 * Math.sin(Math.PI * u / 0.3)); } else { p += (3400 + 1300 * Math.sin(u * 9)) / sr; y[i] = Math.sin(TAU * p) * e * Math.sin(Math.PI * ((u * 3) % 1)); } }
  return level(y, 0.14);
}
/** Far thunder: a dull blow and a long roll. */
export function thunder(seed, sr = RATE) { const n = Math.round(5.5 * sr), r = rng(seed * 57 + 1), N = hiss(n, seed + 400), y = new Float32Array(n), B = Array.from({ length: 7 }, () => [0.1 + 2.6 * r() ** 1.5, 0.3 + 0.7 * r(), 0.25 + 0.6 * r()]); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / sr; a += (N[i] - a) * 0.022; b += (a - b) * 0.05; let e = 0; for (const [o, g, T] of B) if (t > o) e += g * Math.exp(-(t - o) / T) * Math.min(1, (t - o) / 0.05); y[i] = b * e * Math.min(1, (5.5 - t) / 1.2); } return level(y, 0.15); }
/** Short signals of the race: 'count', 'go', 'mark', 'done'. Soft struck notes. */
export function chime(kind, sr = RATE) { const L = { count: [[523, 0]], go: [[784, 0], [1047, 0.02]], mark: [[784, 0], [988, 0.09]], done: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.38]] }[kind], n = Math.round((L[L.length - 1][1] + 0.9) * sr), y = new Float32Array(n); for (const [f, o] of L) for (let i = Math.round(o * sr); i < n; i++) { const t = i / sr - o; y[i] += (Math.sin(TAU * f * t) * Math.exp(-t / 0.2) + 0.3 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t / 0.05)) * Math.min(1, t / 0.003); } for (let i = 0; i < 0.05 * sr; i++) y[n - 1 - i] *= i / (0.05 * sr); let m = 0; for (const v of y) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) y[i] *= 0.45 / m; return y; }

/** Everything the player needs, by name. */
const fadeOut = (y, sec, peak, sr) => { const n = y.length, k = Math.round(sec * sr); for (let i = 0; i < k; i++) y[n - 1 - i] *= i / k; let m = 0; for (const v of y) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) y[i] *= peak / (m || 1); return y; };
/** Sheet metal giving way: a dull blow, a crunch of many small buckles, and panels that ring for a moment. */
export function crash(seed, sr = RATE) {
  const n = Math.round(1.15 * sr), r = rng(seed * 131 + 17), N = hiss(n, seed + 900), x = new Float32Array(n), y = new Float32Array(n), B = Array.from({ length: 26 }, () => [0.24 * r() ** 1.6, 0.3 + 0.7 * r(), 0.004 + 0.02 * r()]), M = Array.from({ length: 11 }, () => [170 + 2100 * r() ** 1.7, 0.05 + 0.24 * r(), 0.3 + 0.7 * r(), 0.02 * r()]);
  for (let i = 0; i < n; i++) { const t = i / sr; let e = 1.3 * Math.exp(-t / 0.018); for (const [o, g, T] of B) if (t > o) e += g * Math.exp(-(t - o) / T); x[i] = N[i] * e; let m = 0; for (const [f, T, g, o] of M) if (t > o) m += g * Math.sin(TAU * f * (t - o) * (1 - 0.02 * t)) * Math.exp(-(t - o) / T); y[i] = 0.16 * m + 1.1 * Math.sin(TAU * (74 - 40 * t) * t) * Math.exp(-t / 0.075); }
  return fadeOut(mix([ring(x, 'band', 1500, 0.5, sr), 0.95], [ring(x, 'low', 420, 0.7, sr), 0.9], [y, 0.75]), 0.1, 0.92, sr);
}
/** Glass breaking: a sharp crack and a shower of small high notes. */
export function glass(sr = RATE) { const n = Math.round(1.1 * sr), r = rng(77), N = ring(hiss(n, 61), 'high', 3200, 0.7, sr), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = N[i] * Math.exp(-i / (0.03 * sr)); for (let k = 0; k < 60; k++) { const o = Math.floor((0.02 + 0.7 * r() ** 1.7) * sr), f = 2300 + 5200 * r(), g = 0.1 + 0.22 * r(), T = 0.01 + 0.05 * r(); for (let i = 0; i < T * 6 * sr && o + i < n; i++) y[o + i] += g * Math.sin((TAU * f * i) / sr) * Math.exp(-i / (T * sr)); } return fadeOut(y, 0.1, 0.7, sr); }
/** Metal along a wall. */
export function scrape(sr = RATE) { const n = Math.round(0.5 * sr), r = rng(5), N = hiss(n, 12); let e = 0; const x = N.map((v, i) => { if (i % 90 === 0) e = 0.35 + 0.65 * r(); return v * e * Math.sin(Math.PI * Math.min(1, i / n)) ** 0.5; }); return fadeOut(mix([ring(x, 'band', 1900, 1.6, sr), 1], [ring(x, 'band', 3300, 3, sr), 0.6], [ring(x, 'low', 500, 0.7, sr), 0.4]), 0.06, 0.7, sr); }
/** For people who are bumped into, as in an old cartoon: 'boing' a spring, 'thud' a soft landing, 'whoop' a leap aside. */
export function funny(kind, sr = RATE) {
  const len = { boing: 0.85, thud: 0.3, whoop: 0.34 }[kind], n = Math.round(len * sr), y = new Float32Array(n), N = hiss(n, 8); let p = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / len;
    if (kind === 'boing') { const f = (170 + 210 * u) * (1 + 0.24 * Math.exp(-t * 2.5) * Math.sin(TAU * 13 * t)); p += f / sr; y[i] = (Math.sin(TAU * p) + 0.45 * Math.sin(TAU * p * 2.01) + 0.22 * Math.sin(TAU * p * 3.98)) * Math.exp(-t / 0.27) * Math.min(1, t / 0.004); }
    else if (kind === 'thud') y[i] = Math.sin(TAU * (105 - 150 * t) * t) * Math.exp(-t / 0.05) + 0.3 * N[i] * Math.exp(-t / 0.02);
    else { p += (320 + 620 * u * u) / sr; y[i] = Math.sin(TAU * p) * Math.sin(Math.PI * u) ** 0.8; } }
  return fadeOut(kind === 'thud' ? ring(y, 'low', 700, 0.7, sr) : y, 0.03, 0.75, sr);
}
export function* all(few) {
  for (const k in ENGINES) yield ['engine-' + k, engine(k), true]; for (const k in HORNS) yield ['horn-' + k, horn(k)]; for (const g of ['hard', 'soil', 'wet']) for (let i = 0; i < 5; i++) yield [`step-${g}-${i}`, step(g, i + 1)];
  yield ['rain-fall', rain('fall'), true]; yield ['rain-roof', rain('roof'), true]; yield ['road-dry', road(false), true]; yield ['road-wet', road(true), true]; yield ['town', town(), true]; yield ['crickets', crickets(), true]; for (const b of ['crow', 'koel', 'chirp']) for (let i = 0; i < (few ? 1 : 3); i++) yield [`bird-${b}-${i}`, bird(b, i + 1)]; for (let i = 0; i < (few ? 1 : 2); i++) yield ['thunder-' + i, thunder(i + 1)]; for (const c of ['count', 'go', 'mark', 'done']) yield ['chime-' + c, chime(c)]; for (let i = 0; i < 3; i++) yield ['crash-' + i, crash(i)]; yield ['glass', glass()]; yield ['scrape', scrape()]; for (const k of ['boing', 'thud', 'whoop']) yield [k, funny(k)];
}
