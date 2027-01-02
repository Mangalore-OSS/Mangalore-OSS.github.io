// The clothes of this old view, fallen once and kept: letting them fall takes about ten seconds, reading them back a tenth of one. cloth.bin is made by scripts/bake-then.mjs from the very same code.
// Each dress carries a stamp of everything its fall depends on. If body, cut or posture has changed since, the stamp does not fit and that dress simply falls anew (folk.js); scripts/check-then.mjs asks for a fresh file.
const STEP = 0.0005, HEAD = 4;
/** Every second picture of the stride is kept, the ones between are drawn through them. */
const KEEP = 2;

/** One number for the cut, the body and the postures of a dress. */
export function stamp(sheets, bars, poses, more) {
  let h = 2166136261; const eat = (v) => { h = Math.imul(h ^ (Math.round(v * 2000) | 0), 16777619); }; for (const { sheet: c } of sheets) { eat(c.nu); eat(c.nv); eat(c.rough); eat(c.tether); eat(c.over); for (const p of c.rest) { eat(p[0]); eat(p[1]); eat(p[2]); } for (const k of ['held', 'off', 'L', 'K']) for (const v of c[k]) eat(v); } for (const b of bars) { eat(b.bone); eat(b.ra); eat(b.rb); for (const v of b.a) eat(v); for (const v of b.b) eat(v); } for (const m of poses) for (const v of m) eat(v); for (const v of more) eat(v); return h >>> 0;
}
/** list: [{ id, stamp, cloth: [{ still, walk }] }] -> the bytes before they are pressed together. Places are kept as steps of half a millimetre, each as the difference from what the one before would make one expect. */
export function pack(list) {
  const head = [], body = []; for (const { id, stamp: s, cloth } of list) { head.push({ id, stamp: s, cloth: cloth.map((c) => [c.still.length / 3, c.walk.length]) }); for (const c of cloth) { const q = [c.still, ...c.walk.filter((_, k) => k % KEEP === 0)].map((a) => Int16Array.from(a, (v) => Math.round(v / STEP))); q.forEach((a, k) => { const d = new Int16Array(a.length); for (let i = 0; i < a.length; i++) d[i] = k < 2 ? a[i] - (i > 2 ? a[i - 3] : 0) : k === 2 ? a[i] - q[1][i] - (i > 2 ? a[i - 3] - q[1][i - 3] : 0) : a[i] - 2 * q[k - 1][i] + q[k - 2][i]; body.push(d); }); } }
  const text = new TextEncoder().encode(JSON.stringify(head)), n = body.reduce((s, d) => s + d.length, 0), out = new Uint8Array(HEAD + text.length + n * 2); new DataView(out.buffer).setUint32(0, text.length, true); out.set(text, HEAD); let at = HEAD + text.length; /* low bytes together, then high bytes: they press better */ for (const d of body) { for (let i = 0; i < d.length; i++) { out[at + i] = d[i] & 255; out[at + d.length + i] = (d[i] >> 8) & 255; } at += d.length * 2; } return out;
}
/** The bytes -> Map of name -> { stamp, cloth() }. */
export function unpack(bytes) {
  const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(bytes.subarray(HEAD, HEAD + n))), map = new Map(); let at = HEAD + n;
  for (const { id, stamp: s, cloth } of head) { const from = at; for (const [v, k] of cloth) at += v * 3 * 2 * (1 + Math.ceil(k / KEEP)); map.set(id, { stamp: s, cloth: () => { let o = from; return cloth.map(([v, k]) => { const len = v * 3, q = [], F = Math.ceil(k / KEEP); for (let e = 0; e <= F; e++, o += len * 2) { const a = new Int16Array(len); for (let i = 0; i < len; i++) { const d = (((bytes[o + len + i] << 8) | bytes[o + i]) << 16) >> 16; a[i] = e < 2 ? d + (i > 2 ? a[i - 3] : 0) : e === 2 ? d + q[1][i] + (i > 2 ? a[i - 3] - q[1][i - 3] : 0) : d + 2 * q[e - 1][i] - q[e - 2][i]; } q.push(a); }
    const still = Float32Array.from(q[0], (w) => w * STEP), walk = []; for (let e = 0; e < k; e++) { const b = e >> 1, B = q[1 + b], out = new Float32Array(len); if (e % KEEP === 0) for (let i = 0; i < len; i++) out[i] = B[i] * STEP; else { const A = q[1 + (b + F - 1) % F], C = q[1 + (b + 1) % F], D = q[1 + (b + 2) % F]; for (let i = 0; i < len; i++) out[i] = (9 * (B[i] + C[i]) - A[i] - D[i]) / 16 * STEP; } walk.push(out); } return { still, walk }; }); } }); }
  return map;
}
/** Fetched when the old view is opened, not before. Null if it cannot be had: then the clothes fall here and now. */
export const fetched = (file = new URL('./cloth.bin', import.meta.url)) => fetch(file).then((r) => { if (!r.ok) throw Error(String(r.status)); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then((b) => unpack(new Uint8Array(b))).catch((e) => { console.warn('the clothes of the old view fall here and now', e); return null; });
