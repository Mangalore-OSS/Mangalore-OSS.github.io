// The sounds of Kadri Park, worked out from numbers when somebody first comes near. Nothing was recorded there and nobody could listen to the videos: ESTIMATED.
export const RATE = 32000;
const dice = (q) => () => { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; return q / 4294967296; };
/** Noise through a band: middle hz, width q. */
function band(n, seed, hz, q) { const r = dice(seed), y = new Float32Array(n), w = 2 * Math.PI * hz / RATE, a = Math.sin(w) / (2 * q), b0 = a / (1 + a), a1 = -2 * Math.cos(w) / (1 + a), a2 = (1 - a) / (1 + a); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let k = -4000; k < n; k++) { const x = r() * 2 - 1, v = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = v; if (k >= 0) y[k] = v; } return y; }
/** Ends flow into the beginning, so that it can go on for ever. */
export function round(y, m = 6000) { const n = y.length - m, o = y.slice(0, n); for (let i = 0; i < m; i++) { const t = i / m; o[i] = y[i] * Math.sqrt(t) + y[n + i] * Math.sqrt(1 - t); } return o; }
export function level(y, top = 0.8) { let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); for (let i = 0; i < y.length; i++) y[i] *= top / (p || 1); return y; }
/** Falling water: a broad hiss, a deeper rush, and many single drops that ring for a moment. */
export function splash() {
  const n = 6 * RATE + 6000, a = band(n, 11, 2600, 0.45), b = band(n, 12, 620, 0.6), c = band(n, 13, 6200, 0.7), y = new Float32Array(n), r = dice(77); let g = 0.7, to = 0.7; for (let i = 0; i < n; i++) { if (i % 2600 === 0) to = 0.55 + 0.45 * r(); g += (to - g) * 0.0006; y[i] = a[i] * g + b[i] * 1.1 * (1.5 - g) + c[i] * 0.35 * g; }
  for (let k = 0; k < 900; k++) { const at = Math.floor(r() * (n - 2000)), f = 700 + 2600 * r() ** 2, v = 0.05 + 0.16 * r() ** 3, l = 500 + 1200 * r(); for (let i = 0; i < l; i++) y[at + i] += v * Math.sin(2 * Math.PI * f * (1 + 0.25 * i / l) * i / RATE) * Math.exp(-5 * i / l); } return level(round(y));
}
export { band, dice };
/** A sound that goes on for ever, silent at first: loudness, pace, dullness and side are turned as needed. */
export function voice(sound, y) { const c = sound.ctx, b = c.createBuffer(1, y.length, RATE); b.copyToChannel(y, 0); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 12000; g.gain.value = 0; s.connect(f).connect(g).connect(p).connect(sound.out); s.start(); return { g, f, p, s, set(v, pan = 0, dull = 12000, pace = 1) { const t = c.currentTime; g.gain.setTargetAtTime(v, t, 0.12); p.pan.setTargetAtTime(pan, t, 0.1); f.frequency.setTargetAtTime(dull, t, 0.1); s.playbackRate.setTargetAtTime(pace, t, 0.1); } }; }
/** A short sound once. */
export function once(sound, y, v, pan = 0, dull = 12000) { const c = sound.ctx, b = c.createBuffer(1, y.length, RATE); b.copyToChannel(y, 0); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = dull; g.gain.value = v; p.pan.value = pan; s.connect(f).connect(g).connect(p).connect(sound.out); s.start(); }
export const heard = (sound) => !!sound?.ready && sound.prefs.on && sound.ctx?.state === 'running';
// ---- the toy train
const mix = (n, f) => { const y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = f(i / RATE, i); return y; };
/** Small iron wheels on small rails: a deep rumble, a middle grumble that comes and goes with every turn of the wheels, a thin hiss, wood and sheet metal that rattle. */
export function clatter() {
  const n = 5 * RATE + 6000, a = band(n, 21, 78, 0.8), b = band(n, 22, 260, 0.9), c = band(n, 23, 1500, 0.8), d = band(n, 24, 4200, 1.2), y = new Float32Array(n), r = dice(99); for (let i = 0; i < n; i++) { const w = 0.75 + 0.25 * Math.sin(2 * Math.PI * 3.2 * i / RATE); y[i] = a[i] * 2.6 + b[i] * 1.2 * w + c[i] * 0.28 * w + d[i] * 0.08; }
  for (let k = 0; k < 70; k++) { const at = Math.floor(r() * (n - 3000)), f = 300 + 900 * r(), v = 0.05 + 0.1 * r(), m = 2 + Math.floor(3 * r()); for (let j = 0; j < m; j++) for (let i = 0, q = at + j * 700; i < 600 && q + i < n; i++) y[q + i] += v * Math.sin(2 * Math.PI * f * i / RATE) * Math.exp(-i / 90); } return level(round(y));
}
/** A small diesel engine under a boiler that is only for show: even strokes, 14 a second. */
export function chug() { const n = 4 * RATE, a = band(n, 31, 110, 1.4), b = band(n, 32, 420, 0.8); return level(mix(n, (t, i) => { const p = (t * 14) % 1, k = Math.floor(t * 14) % 3, e = Math.exp(-p * 5.5) * (k ? 0.82 : 1); return e * (Math.sin(2 * Math.PI * 56 * t) * 0.6 + Math.sin(2 * Math.PI * 28 * t) * 0.45 + a[i] * 2.2) + b[i] * 0.3 * e; })); }
/** One wheel over the gap between two rails. */
export function clack(k) { const n = 0.16 * RATE | 0, a = band(n, 40 + k, k === 1 ? 420 : 350, 1.6), b = band(n, 50 + k, 2300, 1); return level(mix(n, (t, i) => a[i] * 2.4 * Math.exp(-t * 48) + b[i] * 0.9 * Math.exp(-t * 130) + 0.5 * Math.sin(2 * Math.PI * (k === 1 ? 128 : 112) * t) * Math.exp(-t * 38)), 0.9); }
/** Two notes together, a short call and a long one. */
export function horn() { const n = 1.9 * RATE | 0, T = [[0.02, 0.32], [0.46, 1.62]], F = [370, 466.2], air = band(n, 61, 1900, 0.7); return level(mix(n, (t, i) => { let e = 0; for (const [a, b] of T) e += Math.max(0, Math.min(1, (t - a) / 0.045)) * Math.max(0, Math.min(1, (b - t) / 0.11)); if (!e) return 0; let v = 0; for (const f of F) for (let h = 1; h < 9; h++) v += Math.sin(2 * Math.PI * f * h * (1 + 0.0016 * Math.sin(2 * Math.PI * 5.2 * t)) * t + h * h) / h ** 0.85 * (h === 1 ? 0.7 : 1); return e * (v * 0.3 + air[i] * 0.18); }), 0.85); }
/** Brake blocks on iron. */
export function squeal() { const n = 3 * RATE + 6000, a = band(n, 71, 2750, 26), b = band(n, 72, 3420, 34), c = band(n, 73, 900, 0.7); return level(round(mix(n, (t, i) => a[i] * 3 + b[i] * 1.8 + c[i] * 0.35))); }
/** What a narrow vault of render answers: a second and a half, quick and close, duller towards the end. */
export function hall(c) { const n = c.sampleRate * 1.7 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const r = dice(80 + ch), y = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, k = Math.max(0.12, 0.75 - 0.5 * t); l += ((r() * 2 - 1) - l) * k; y[i] = l * Math.exp(-t * 3.1); } for (const [t, v] of [[0.007, 0.8], [0.013, 0.6], [0.021, 0.5], [0.034, 0.35]]) y[Math.floor((t + ch * 0.0017) * c.sampleRate)] += v; } return b; }
