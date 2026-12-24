// The market of State Bank, the collecting tray: every orange, crate, plank and rope is one line of numbers here (which shape, where, how large, what colour), nothing is drawn yet.
// market.goods.js and market.stalls.js fill a Lot, market.draw.js draws it. Runs without a page, so the checks can read it.
//
//   const lot = new Lot(7);                                                   the same number gives the same tray every time
//   lot.in(1, 0, -0.5, 0.2, () => { ... }, { foot: true });                   draw in a frame of its own; foot: what is inside stands on the ground at this place
//   lot.put('box', x, y, z, width, height, depth, '#8a6a44', { t: T.wood })   one thing; x, z its middle, y its lowest point (ball: its middle)
//   lot.rod([x, y, z], [x, y, z], radius, colour)                             pole, rope, leg
//   lot.level(1, f)                                                           what f draws is also seen from the middle distance; 2: from far; 0 (default): near by only
//   lot.only('rain', f)                                                       what f draws is there in rain only ('dry': only without rain)
//   lot.under(['#6f87b0', 0.5], f)                                            what f draws has a sheet over it: less sky, a little of its colour, and it stays dry
//
// Frame of a stall: x along its front from left to right as the buyer sees it, y up, z towards the buyer. The front edge is z = 0, everything lies behind it (z < 0).
import * as THREE from 'three';

/** The twenty shapes. More than these the whole market never needs. */
export const SHAPES = ['ball', 'box', 'rod', 'long', 'hand', 'card', 'fish', 'mound', 'sack', 'bag', 'basket', 'crate', 'cloth', 'umbrella', 'wheel', 'drape', 'tub', 'can', 'decal', 'sprite'];
/** Pictures of surfaces, drawn in market.tiles.js, by their number in the stack. */
export const TILES = ['plain', 'wood', 'chipped', 'metal', 'slots', 'tarp', 'gunny', 'weave', 'carton', 'paper', 'grain', 'pulse', 'chilli', 'redchilli', 'beans', 'leaves', 'jasmine', 'marigold', 'smallfish', 'prawns', 'round', 'bunch', 'broadleaf', 'bananaleaf', 'betel', 'crown', 'outer', 'string', 'garland', 'mackerel', 'silver', 'pomfret', 'bigfish', 'dryfish', 'shirt', 'kurta', 'frock', 'jeans', 'folded', 'floral', 'checks', 'bag', 'shoes', 'net', 'panel', 'wet', 'shade', 'straw', 'scraps', 'maize', 'peanut', 'ice', 'banana', 'ribbed', 'bumps', 'spokes', 'price', 'sheeting', 'nuts', 'curry'];
export const T = Object.fromEntries(TILES.map((n, i) => [n, i]));
/** What the skin of a round thing looks like (drawn by the shader of `ball`, market.shapes.js). */
export const SKIN = Object.fromEntries(['plain', 'citrus', 'apple', 'tomato', 'onion', 'potato', 'watermelon', 'coconut', 'cabbage', 'curd', 'pumpkin', 'melon', 'pineapple', 'garlic', 'tender', 'glossy', 'bulb', 'jack', 'petals', 'steel'].map((n, i) => [n, i]));

/** A die of its own for each stall, so that nothing else in the city moves when a stall changes. */
export function dice(seed) {
  let s = Math.imul(seed + 101, 2654435761) | 0; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.rr = (a, b) => a + (b - a) * r(); r.pick = (a) => a[Math.floor(r() * a.length)]; r.near = (v, d) => v + (r() + r() - 1) * d; r.maybe = (p) => r() < p; r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.some = (a, n) => { const L = a.slice(), o = []; while (L.length && o.length < n) o.push(L.splice(Math.floor(r() * L.length), 1)[0]); return o; }; return r;
}
const C = new THREE.Color(), HSL = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), known = new Map();
/** A colour as three linear numbers. */
export const rgb = (c) => { if (Array.isArray(c)) return c; let v = known.get(c); if (!v) { C.set(c); known.set(c, (v = [C.r, C.g, C.b])); } return v; };
/** A colour next to this one: h turns the hue, l the brightness, both by chance. */
export const tone = (r, c, l = 0.12, h = 0.012) => { C.setRGB(...rgb(c)); C.getHSL(HSL); C.setHSL((HSL.h + r.near(0, h) + 1) % 1, Math.min(1, HSL.s * r.rr(0.9, 1.06)), Math.min(0.96, HSL.l * r.near(1, l))); return [C.r, C.g, C.b]; };
export const matrix = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz));

const OPEN = [1, 1, 1];
export class Lot {
  constructor(seed) { this.r = dice(seed); this.list = []; this.m = new THREE.Matrix4(); this.base = [0, 0]; this.far = 0; this.when = 0; this.sky = OPEN; this.dry = false; this.bulbs = []; this.people = []; }
  in(x, y, z, ry, f, { rx = 0, rz = 0, foot = false } = {}) { const { m, base } = this; this.m = m.clone().multiply(matrix(x, y, z, rx, ry, rz)); if (foot) this.base = [this.m.elements[12], this.m.elements[14]]; f(); this.m = m; this.base = base; }
  level(n, f) { const q = this.far; this.far = n; f(); this.far = q; }
  only(w, f) { const q = this.when; this.when = w === 'rain' ? 1 : 2; f(); this.when = q; }
  under([c, k], f) { const { sky, dry } = this, t = rgb(c); this.sky = t.map((v) => k * (0.68 + 0.32 * v / Math.max(...t))); this.dry = true; f(); this.sky = sky; this.dry = dry; }
  /** o: rx, ry, rz turns; t picture; u, v how often it repeats, or metres to one picture (box, rod, mound, cloth: u); g roughness 0..1; b four numbers for the shape (market.shapes.js); lie: follows the slope of the ground */
  put(shape, x, y, z, sx, sy, sz, color, { rx = 0, ry = 0, rz = 0, t = 0, u = 1, v = 1, g = 0.8, b = [0, 0, 0, 0], lie = false, far = this.far, open = !this.dry } = {}) { this.item(shape, this.m.clone().multiply(M.copy(matrix(x, y, z, rx, ry, rz, sx, sy, sz))), color, { t, u, v, g, b, lie, far, open }); }
  item(shape, m, color, { t = 0, u = 1, v = 1, g = 0.8, b = [0, 0, 0, 0], lie = false, far = this.far, open = !this.dry }) { this.list.push({ s: shape, m: m.elements.slice(), c: rgb(color), A: [t, u, v, Math.min(0.99, g) + (open ? 2 : 0)], B: b, sky: this.sky, far, when: this.when, base: this.base, lie }); }
  /** A straight round bar between two points. */
  rod(a, b, r, color, o = {}) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() || 1e-3; M.compose(P.set(...a), Q.setFromUnitVectors(UP, d.multiplyScalar(1 / L)), S.set(r, L, r)); this.item('rod', this.m.clone().multiply(M), color, { u: 0.3, g: 0.8, ...o }); }
  /** A rope or wire that hangs through by `sag` metres. */
  rope(a, b, r, color, sag = 0.1, n = 3, o = {}) { const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0)); for (let i = 0; i < n; i++) this.rod(at(i / n), at((i + 1) / n), r, color, o); }
  /** Where a point of the present frame lies in the frame of the stall. */
  where(x, y, z) { return P.set(x, y, z).applyMatrix4(this.m).toArray(); }
  /** Place for a person: kind 'seller' or 'buyer', pose as in src/people (stand, sit, squat, counter ...), h = where they look: 0 = towards the buyer's side (+z), turning to the right of the stall. seat: height of what they sit on. */
  person(kind, pose, x, z, h, seat = 0) { const p = this.where(x, 0, z), e = this.m.elements; this.people.push({ kind, pose, x: p[0], z: p[2], h: h + Math.atan2(e[8], e[10]), seat }); }
}
