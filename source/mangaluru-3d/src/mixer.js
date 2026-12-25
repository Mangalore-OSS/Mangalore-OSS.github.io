// The ground and wall textures, worked out on the computer's other cores while the page builds the streets. Every texture exists at once, still empty;
// its picture is filled in when the sums arrive. Nothing may be drawn before `ready`. Without workers the same sums run here, one texture at a time.
import { surfaces, SIZES as FULL, setPart } from './surfaces.js';
import { LEAN, settle } from './lean.js';
import { canvas, hollow } from './textures.js';

setPart(LEAN.mix); const SIZES = Object.fromEntries(Object.entries(FULL).map(([k, [N, m, M = N]]) => [k, [N * LEAN.mix, m, M * LEAN.mix]])); // smaller on phones
const KINDS = ['map', 'normalMap', 'roughnessMap'];
/** Until its picture is painted a surface is plain and matt: an empty picture would be black and perfectly smooth, a mirror of the sky. */
const plain = (c, k, name) => { const x = c.getContext('2d'); x.fillStyle = k === 'normalMap' ? '#8080ff' : k === 'roughnessMap' ? '#ffffff' : name === 'soil' ? '#94664b' : '#8c867c'; x.fillRect(0, 0, c.width, c.height); return Object.assign(c, { waiting: true }); };
const blank = (name) => { const [N, metres, M = N] = SIZES[name]; return Object.fromEntries([...KINDS.map((k) => [k, hollow(plain(canvas(N, M), k, name), k === 'map')]), ['metres', metres]]); };
const fill = (T, name, q) => { const [N, , M = N] = SIZES[name]; for (const k of KINDS) T[k].image.getContext('2d').putImageData(new ImageData(q[k], N, M), 0, 0); for (const k of KINDS) { T[k].image.waiting = false; T[k].needsUpdate = true; /* whoever drew it too early has sent the empty picture to the chip; without this it stays there, and empty means a mirror of the sky */ } };
/** One texture, now. */
export const mixOne = (name) => { const T = blank(name); fill(T, name, surfaces[name]()); return T; };
/** All of them. Returns { S: name -> {map, normalMap, roughnessMap, metres}, ready: a promise, count() -> how many are done }. */
export function mixAll(names = Object.keys(SIZES)) {
  const S = {}, left = new Set(names), order = names.slice().sort((a, b) => SIZES[b][0] - SIZES[a][0]); for (const n of names) S[n] = blank(n);
  const take = (n, q) => { if (left.delete(n)) fill(S[n], n, q); }, pause = () => new Promise((r) => setTimeout(r, 0));
  const ready = (async () => {
    try {
      const many = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 2)), queue = order.slice();
      await Promise.all(Array.from({ length: many }, () => new Promise((ok, no) => {
        const w = new Worker(new URL('./surfaces.worker.js', import.meta.url), { type: 'module' }), late = setTimeout(() => stop(no, new Error('a texture worker did not answer')), 20000);
        const stop = (f, v) => { clearTimeout(late); w.terminate(); f(v); }, next = () => { const n = queue.shift(); if (n) w.postMessage({ name: n, part: LEAN.mix }); else stop(ok); };
        w.onmessage = ({ data: q }) => { take(q.name, q); clearTimeout(late); next(); }; w.onerror = (e) => stop(no, e); next();
      })));
    } catch (e) { console.info('Textures are mixed on the page itself:', e?.message || 'no workers here'); }
    for (const n of [...left]) { take(n, surfaces[n]()); await pause(); }
    for (const n of names) settle(...KINDS.map((k) => S[n][k]));
  })();
  return { S, ready, count: () => names.length - left.size };
}
