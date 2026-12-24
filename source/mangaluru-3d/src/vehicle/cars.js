// Everyday cars on Mangaluru roads. Each entry is its side drawing in metres (nose at z = 0),
// proportioned from published drawings of the body type; badges are left off.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Q, glassOnly, Atlas, hull, Parts, wheel, poly, rect, disc, lines, mir, curve } from './hull.js';

export const CARS = {
  hatch: { L: 3.85, W: 1.735, H: 1.53, wheels: [0.79, 3.24], r: 0.312, tw: 0.185, rim: 'alloy',
    T: [[0, 0.5], [0.02, 0.62], [0.06, 0.71], [0.16, 0.79], [0.45, 0.885], [0.95, 0.985], [1.08, 1.03], [1.45, 1.27], [1.72, 1.42], [1.95, 1.485], [2.4, 1.505], [2.9, 1.475], [3.3, 1.41], [3.45, 1.36], [3.62, 1.14], [3.74, 1.0], [3.81, 0.84], [3.85, 0.62]], B: [[0, 0.4], [0.02, 0.29], [0.06, 0.235], [0.3, 0.2], [3.4, 0.21], [3.7, 0.29], [3.85, 0.46]],
    W2: [[0, 0.7], [0.1, 0.775], [0.35, 0.83], [0.9, 0.862], [2.9, 0.867], [3.45, 0.82], [3.75, 0.74], [3.85, 0.62]], belt: [[1.0, 0.93], [2, 0.97], [3.3, 1.05]], dlo: [1.2, 3.35], pillars: [2.12, 2.98], doors: [1.18, 2.14, 3.0], face: 'hatch', tail: 'side', ws: [1.08, 1.86], rg: [3.36, 3.66] },
  tall: { L: 3.655, W: 1.62, H: 1.675, wheels: [0.66, 3.095], r: 0.288, tw: 0.165, rim: 'cap',
    T: [[0, 0.52], [0.02, 0.68], [0.06, 0.8], [0.16, 0.88], [0.45, 0.965], [0.72, 1.03], [0.84, 1.08], [1.12, 1.33], [1.38, 1.53], [1.56, 1.615], [2.1, 1.65], [2.9, 1.63], [3.3, 1.58], [3.42, 1.5], [3.52, 1.22], [3.6, 1.0], [3.64, 0.8], [3.655, 0.6]], B: [[0, 0.4], [0.02, 0.3], [0.06, 0.24], [0.3, 0.2], [3.3, 0.21], [3.55, 0.29], [3.655, 0.46]],
    W2: [[0, 0.66], [0.1, 0.735], [0.35, 0.785], [0.8, 0.805], [3.1, 0.81], [3.5, 0.78], [3.655, 0.68]], belt: [[0.8, 0.99], [2, 1.02], [3.3, 1.04]], dlo: [0.98, 3.4], pillars: [1.86, 2.78], doors: [0.96, 1.88, 2.8], face: 'tall', tail: 'tall', ws: [0.84, 1.5], rg: [3.34, 3.53] },
  suv: { L: 4.0, W: 1.79, H: 1.62, wheels: [0.8, 3.3], r: 0.342, tw: 0.21, rim: 'alloy', clad: true, rails: true,
    T: [[0, 0.56], [0.02, 0.74], [0.06, 0.87], [0.16, 0.945], [0.5, 1.02], [0.98, 1.085], [1.1, 1.12], [1.45, 1.36], [1.72, 1.505], [1.95, 1.575], [2.5, 1.6], [3.1, 1.565], [3.5, 1.5], [3.62, 1.44], [3.78, 1.2], [3.88, 1.05], [3.96, 0.86], [4.0, 0.62]], B: [[0, 0.46], [0.02, 0.35], [0.06, 0.29], [0.35, 0.24], [3.5, 0.25], [3.85, 0.36], [4.0, 0.52]],
    W2: [[0, 0.74], [0.1, 0.815], [0.35, 0.87], [0.9, 0.89], [3.1, 0.895], [3.6, 0.85], [3.9, 0.76], [4.0, 0.66]], belt: [[1.0, 1.035], [2.2, 1.08], [3.5, 1.2]], dlo: [1.24, 3.52], pillars: [2.16, 3.06], doors: [1.2, 2.18, 3.08], face: 'suv', tail: 'suv', ws: [1.1, 1.88], rg: [3.54, 3.8] },
  bigsuv: { L: 4.33, W: 1.82, H: 1.67, wheels: [0.86, 3.53], r: 0.352, tw: 0.215, rim: 'alloy', clad: true, rails: true,
    T: [[0, 0.58], [0.02, 0.78], [0.06, 0.93], [0.16, 1.0], [0.5, 1.065], [1.05, 1.125], [1.17, 1.16], [1.5, 1.4], [1.78, 1.56], [2.02, 1.625], [2.6, 1.645], [3.4, 1.62], [3.9, 1.565], [4.0, 1.5], [4.12, 1.24], [4.2, 1.08], [4.29, 0.88], [4.33, 0.64]], B: [[0, 0.46], [0.02, 0.36], [0.06, 0.3], [0.35, 0.25], [3.8, 0.26], [4.15, 0.36], [4.33, 0.53]],
    W2: [[0, 0.76], [0.1, 0.835], [0.35, 0.885], [0.9, 0.905], [3.5, 0.91], [3.95, 0.87], [4.22, 0.79], [4.33, 0.7]], belt: [[1.0, 1.075], [2.4, 1.11], [3.9, 1.18]], dlo: [1.32, 3.96], pillars: [2.26, 3.2], doors: [1.28, 2.28, 3.22], face: 'suv', tail: 'suv', ws: [1.17, 1.96], rg: [3.93, 4.14] },
  mpv: { L: 4.395, W: 1.735, H: 1.69, wheels: [0.82, 3.56], r: 0.315, tw: 0.185, rim: 'cap',
    T: [[0, 0.5], [0.02, 0.66], [0.06, 0.77], [0.16, 0.845], [0.5, 0.955], [0.92, 1.05], [1.04, 1.095], [1.42, 1.36], [1.72, 1.54], [1.98, 1.625], [2.6, 1.665], [3.4, 1.65], [3.95, 1.59], [4.08, 1.5], [4.2, 1.2], [4.3, 0.98], [4.37, 0.8], [4.395, 0.6]], B: [[0, 0.4], [0.02, 0.3], [0.06, 0.24], [0.3, 0.21], [3.9, 0.22], [4.25, 0.32], [4.395, 0.48]],
    W2: [[0, 0.71], [0.1, 0.78], [0.35, 0.835], [0.9, 0.862], [3.6, 0.867], [4.05, 0.83], [4.3, 0.75], [4.395, 0.65]], belt: [[1.0, 0.97], [2.4, 1.02], [4.0, 1.08]], dlo: [1.18, 4.04], pillars: [2.14, 3.14], doors: [1.16, 2.16, 3.16], face: 'hatch', tail: 'side', ws: [1.04, 1.9], rg: [4.0, 4.22] },
  sedan: { L: 3.995, W: 1.735, H: 1.515, wheels: [0.79, 3.24], r: 0.31, tw: 0.185, rim: 'alloy',
    T: [[0, 0.5], [0.02, 0.63], [0.06, 0.72], [0.16, 0.79], [0.45, 0.885], [0.95, 0.985], [1.08, 1.03], [1.45, 1.27], [1.72, 1.415], [1.95, 1.475], [2.35, 1.49], [2.8, 1.44], [3.1, 1.34], [3.42, 1.13], [3.55, 1.07], [3.78, 1.045], [3.9, 1.0], [3.96, 0.86], [3.995, 0.62]], B: [[0, 0.4], [0.02, 0.29], [0.06, 0.235], [0.3, 0.2], [3.5, 0.22], [3.85, 0.31], [3.995, 0.46]],
    W2: [[0, 0.7], [0.1, 0.775], [0.35, 0.83], [0.9, 0.862], [3.1, 0.867], [3.6, 0.84], [3.9, 0.76], [3.995, 0.66]], belt: [[1.0, 0.93], [2, 0.96], [3.4, 1.03]], dlo: [1.2, 3.3], pillars: [2.12, 2.94], doors: [1.18, 2.14, 2.96], face: 'hatch', tail: 'side', ws: [1.08, 1.86], rg: [2.86, 3.44] },
  van: { L: 3.37, W: 1.41, H: 1.64, wheels: [0.64, 2.48], r: 0.27, tw: 0.145, rim: 'steel', van: true,
    T: [[0, 0.62], [0.015, 0.82], [0.04, 0.95], [0.09, 1.0], [0.3, 1.3], [0.47, 1.52], [0.6, 1.59], [0.85, 1.605], [2.4, 1.61], [3.1, 1.59], [3.22, 1.53], [3.31, 1.2], [3.35, 0.95], [3.37, 0.6]], B: [[0, 0.5], [0.03, 0.34], [0.2, 0.27], [3.1, 0.28], [3.3, 0.36], [3.37, 0.5]],
    W2: [[0, 0.6], [0.08, 0.66], [0.3, 0.7], [3.0, 0.705], [3.25, 0.69], [3.37, 0.63]], belt: [[0, 0.99], [3.4, 0.99]], dlo: [0.26, 3.16], pillars: [1.12, 2.1], doors: [0.36, 1.12, 2.1], face: 'van', tail: 'van', ws: [0.09, 0.54], rg: [3.2, 3.32] },
};

const glassC = '#10181a', seam = { rough: 0.8 }, blk = { rough: 0.55 }, gloss = { rough: 0.12 };
const chrome = { rough: 0.12, metal: 0.95 }, plastic = '#17181a';

function paintCar(A, d, h, o) {
  const { T, X, sweep } = h.fn, bl = curve(d.belt), edge = (z) => T(z - sweep(z)), W = d.W / 2;
  // ---- side
  A.on('side', () => {
    const dirt = A.x.createLinearGradient(0, 0.2, 0, 0.75); dirt.addColorStop(0, 'rgba(120,88,62,.3)'); dirt.addColorStop(1, 'rgba(120,88,62,0)');
    // sculpted crease above the sill and a highlight line under the handles
    const crease = []; for (let z = 0.95; z < d.L - 0.5; z += 0.05) crease.push([z, bl(z) - 0.17 + (z - 1) * 0.012]); if (!d.van) A.fill(lines(crease), 'rgb(228,228,230)', { paint: 1, rough: 0.4, line: 0.016 });
    const low = []; for (let z = 1.2; z < d.wheels[1] - d.r - 0.05; z += 0.05) low.push([z, 0.43 + (z - 1.2) * 0.025]); if (!d.van) A.fill(lines(low), 'rgb(216,216,218)', { paint: 1, rough: 0.4, line: 0.026 });
    // daylight opening: black surround, then the panes
    const [za, zb] = d.dlo, up = (z, m) => Math.min(edge(z) - m, 9), out = (m, a = za, b = zb) => { const top = [], bot = []; for (let z = a; z <= b + 1e-6; z += 0.04) { const t = up(z, 0.062 + m), y = bl(z) + m; if (t > y + 0.03) { top.push([z, t]); bot.push([z, y]); } } return top.length > 2 ? top.concat(bot.reverse()) : null; };
    const full = out(0); if (full) A.fill(poly(full, 0.03), plastic, gloss);
    const P = [za, ...d.pillars, zb]; for (let i = 0; i < P.length - 1; i++) { const q = out(0.022, P[i] + (i ? 0.045 : 0.05), P[i + 1] - (i < P.length - 2 ? 0.045 : 0.05)); if (q) A.fill(poly(q, 0.035), o.windows && i ? o.windows : glassC, o.windows && i ? { rough: 0.25 } : { a: 0.5, rough: 0.04 }); }
    if (!d.van) A.fill(lines(Array.from({ length: 40 }, (_, i) => { const z = za + (zb - za) * i / 39; return [z, bl(z) - 0.004]; }).filter(([z]) => up(z, 0.09) > bl(z))), '#2a2c2e', { line: 0.012, rough: 0.4 });
    // doors: rounded lower corners, rear door follows the wheel arch
    const D = d.doors, sill = 0.33, rA = d.wheels[1], ar = d.r + 0.1; const top = (z) => (up(z, 0.05) > bl(z) + 0.05 ? up(z, 0.05) : bl(z));
    const door = (a, b, rear) => { const s = []; s.push([a, top(a + 0.02)]); s.push([a - 0.02, bl(a) - 0.05], [a + 0.01, sill + 0.05], [a + 0.05, sill]); if (rear && b > rA - ar) { const x = rA - ar - 0.03; s.push([x - 0.08, sill], [x, sill + 0.06], [rA - ar * 0.72, d.r + ar * 0.78], [b - 0.03, bl(b) - 0.12]); } else s.push([b - 0.05, sill], [b, sill + 0.05]); s.push([b, bl(b)], [b, top(b)]); return lines(s); };
    A.fill(door(D[0], D[1]), '#1b1c1e', { ...seam, line: 0.008 }); A.fill(door(D[1], D[2] + (d.van ? 0 : 0.02), true), '#1b1c1e', { ...seam, line: 0.008 });
    for (const [z, k] of [[D[1] - 0.2, 0], [D[2] - 0.17, 1]]) { const y = bl(z) - 0.115; A.fill(rect(z - 0.075, y - 0.02, 0.15, 0.052, 0.02), 'rgb(150,150,152)', { paint: 1, rough: 0.5 }); A.fill(rect(z - 0.085, y, 0.17, 0.026, 0.012), d.clad ? '#c9ccce' : 'rgb(250,250,250)', d.clad ? chrome : { paint: 1, rough: 0.35 }); void k; }
    if (d.van) { A.fill(lines([[1.15, 0.86], [3.1, 0.86]]), '#2a2b2c', { ...seam, line: 0.01 }); A.fill(lines([[0.02, 0.97], [3.34, 0.97]]), 'rgb(200,200,200)', { paint: 1, line: 0.014 }); }
    // bumper shut lines, fuel flap, side repeater
    const f = d.wheels[0] - d.r - 0.07; A.fill(lines([[f + 0.02, d.r + 0.2], [f - 0.02, T(0.2) - 0.24], [0.02, T(0.2) - 0.24]]), '#222', { ...seam, line: 0.006 }); const b = d.wheels[1] + d.r + 0.06; A.fill(lines([[b, d.r + 0.22], [b + 0.06, 0.72], [d.L, 0.74]]), '#222', { ...seam, line: 0.006 });
    if (!d.van) A.fill(rect(d.wheels[1] + 0.05, bl(d.wheels[1]) - 0.22, 0.13, 0.13, 0.03), '#2a2b2d', { ...seam, line: 0.005 });
    // cladding and sill
    const arch = d.r + 0.055; if (d.clad) { for (const z of d.wheels) A.fill(disc(z, d.r + 0.01, arch + 0.075), '#202225', { rough: 0.75 }); A.fill(rect(d.wheels[0], 0.2, d.wheels[1] - d.wheels[0], 0.17), '#202225', { rough: 0.75 }); A.fill(poly([[0, 0.2], [0.5, 0.2], [0.5, 0.38], [0.02, 0.42]]), '#202225', { rough: 0.75 }); A.fill(poly([[d.L, 0.2], [d.L - 0.45, 0.2], [d.L - 0.45, 0.42], [d.L, 0.46]]), '#202225', { rough: 0.75 }); }
    else A.fill(rect(0.4, 0.16, d.L - 0.8, 0.075), '#1c1d1f', { rough: 0.8 });
    for (const z of d.wheels) { A.fill(disc(z, d.r + 0.01, arch + 0.012), d.clad ? '#17181a' : 'rgb(170,170,172)', d.clad ? { rough: 0.7 } : { paint: 1, rough: 0.5 }); A.fill(disc(z, d.r + 0.01, arch), '#000', { a: 0 }); A.fill(rect(z - arch, -0.1, arch * 2, d.r + 0.11), '#000', { a: 0 }); }
    A.wash(rect(0, 0.1, d.L, 0.7), dirt);
    if (o.stripe) A.fill(poly([[0.05, 0.6], [2.2, 0.52], [3.3, 0.66], [3.3, 0.74], [2.2, 0.62], [0.05, 0.68]]), o.stripe, { rough: 0.35 });
    if (o.sideText) A.text(o.sideText, 2.35, 0.79, 0.14, o.textColor || '#1f6b3a', { font: 'Arial, sans-serif', weight: 700 });
    // lamps wrapping round the corners
    const L = lamps(d, T); for (const l of L.head) lampFill(A, l.side, l); for (const l of L.tail) lampFill(A, l.side, l);
    // black A-pillar foot triangle
    if (!d.van) A.fill(poly([[za + 0.03, bl(za) + 0.015], [za + 0.2, bl(za) + 0.015], [za + 0.2, bl(za) + 0.1]], 0.01), plastic, gloss);
  });
  // ---- front
  const cowl = d.ws[0], hdr = d.ws[1], yc = edge(cowl), yt = edge(hdr), xb = X(yc, cowl) - 0.05, xt = X(yt, hdr) - 0.075; // the pillars beside the windscreen are about 11 cm wide, rubber and all
  A.on('front', () => {
    A.fill(poly([[-xb - 0.03, yc + 0.0], [xb + 0.03, yc + 0.0], [xt + 0.02, yt - 0.02], [-xt - 0.02, yt - 0.02]], 0.05), '#0d0e0f', gloss);
    A.fill(poly([[-xb, yc + 0.045], [xb, yc + 0.045], [xt, yt - 0.055], [-xt, yt - 0.055]], 0.06), '#18211f', { a: 0.5, rough: 0.03 });
    A.fill(rect(-xb, yc - 0.01, xb * 2, 0.045), '#101112', { rough: 0.8 });
    if (!o.cabin) A.fill(lines([[-0.55, yc + 0.03], [0.02, yc + 0.075]], [[0.0, yc + 0.03], [0.52, yc + 0.07]]), '#0a0a0a', { rough: 0.7, line: 0.016 });
    face(A, d, T);
  });
  // ---- rear
  A.on('rear', () => tailFace(A, d, T, X, edge));
  A.on('top', () => { const w = (z) => X(edge(z), z) - 0.06; if (!d.van) { A.fill(lines([[0.2, w(0.5) - 0.06], [cowl - 0.02, w(cowl) - 0.02]], [[0.2, -w(0.5) + 0.06], [cowl - 0.02, -w(cowl) + 0.02]]), '#232425', { ...seam, line: 0.007 }); A.fill(lines([[0.3, 0.42], [cowl - 0.05, 0.55]], [[0.3, -0.42], [cowl - 0.05, -0.55]]), 'rgb(214,214,216)', { paint: 1, line: 0.03 }); }
    A.fill(rect(cowl - 0.05, -W, 0.09, W * 2), '#121314', { rough: 0.8 }); for (const s of [-1, 1]) A.fill(lines([[hdr + 0.05, s * (xt + 0.03)], [d.dlo[1] - 0.1, s * (xt + 0.0)]]), '#2b2c2e', { line: 0.014, rough: 0.7 }); });
}
function lampFill(A, pts, l) { A.fill(poly(pts, l.r ?? 0.03), l.c, l.m || { rough: 0.08, metal: 0.25 }); if (l.inner) for (const [p, c, m] of l.inner) A.fill(p, c, m); }
const LG = { rough: 0.06, metal: 0.55 }, RD = { rough: 0.1 };
function lamps(d, T) {
  const y = T(0.16), L = d.L, t = T(L - 0.12);
  if (d.face === 'van') return { head: [{ side: [[0, 0.6], [0.05, 0.6], [0.05, 0.8], [0, 0.8]], c: '#d9dcdc', m: LG }, { side: [[0.02, 0.48], [0.1, 0.48], [0.1, 0.55], [0.02, 0.55]], c: '#e27a16', m: RD }], tail: [{ side: [[L - 0.07, 0.62], [L, 0.62], [L, 0.9], [L - 0.07, 0.9]], c: '#a80f12', m: RD }] };
  const suv = d.face === 'suv', hy = suv ? y - 0.13 : y - 0.05, z1 = suv ? 0.42 : 0.62;
  const head = [{ side: [[0, hy - 0.15], [0.16, hy - 0.13], [z1, hy + 0.05], [z1 - 0.08, hy + 0.075], [0, hy - 0.03]], c: '#23272a', m: { rough: 0.05, metal: 0.4 }, inner: [[lines([[0.02, hy - 0.05], [z1 - 0.1, hy + 0.045]]), '#fbfdfd', { rough: 0.1, line: 0.013 }], [rect(0.17, hy - 0.1, 0.07, 0.045, 0.01), '#dd7a19', RD]] }];
  const tail = d.tail === 'tall' ? [{ side: [[L - 0.16, 0.98], [L, 0.86], [L, 1.42], [L - 0.24, 1.42]], c: '#a01013', m: RD }] : [{ side: [[L - 0.42, t - 0.14], [L - 0.36, t - 0.045], [L, t - 0.02], [L, t - 0.24], [L - 0.2, t - 0.22]], c: '#a00f13', m: RD }];
  return { head, tail };
}
/** Reflector bowl, lens and bulb. */
export function bulb(A, x, y, r) { if (A.cur === 'front') (A.bulbs ||= []).push([x, y, r]); A.fill(disc(x, y, r), '#c5ccce', { rough: 0.1, metal: 0.9 }); A.fill(disc(x, y, r * 0.84), '#6b7478', { rough: 0.06, metal: 0.85 }); for (let i = -2; i <= 2; i++) A.fill(rect(x + i * r * 0.3 - 0.002, y - r * 0.6, 0.004, r * 1.2), '#aab2b5', { rough: 0.1, metal: 0.8 }); A.fill(disc(x, y, r * 0.42), '#dfe7e9', { rough: 0.05, metal: 0.2 }); A.fill(disc(x, y, r * 0.2), '#fffdf2', { rough: 0.05 }); }
export function plate(A, y, w = 0.5, h = 0.115) { A.fill(rect(-w / 2, y - h / 2, w, h, 0.012), '#ecebe4', { rough: 0.45 }); A.fill(rect(-w / 2 + 0.008, y - h / 2 + 0.008, w - 0.016, h - 0.016, 0.008), '#17181a', { line: 0.004 }); A.text('KA 19 MJ 0000', 0, y, 0.075, '#141518', { font: 'Arial Narrow, Arial, sans-serif', weight: 700, max: w - 0.04 }); }
function face(A, d, T) {
  const W = d.W / 2, y = T(0.16), suv = d.face === 'suv';
  if (d.face === 'van') { A.fill(rect(-0.6, 0.57, 1.2, 0.26, 0.03), '#1a1b1c', blk); for (let i = 0; i < 5; i++) A.fill(rect(-0.36, 0.6 + i * 0.045, 0.72, 0.014), '#3b3d3f', blk); for (const s of [-1, 1]) { A.fill(rect(s * 0.49 - 0.105, 0.59, 0.21, 0.22, 0.02), '#cfd4d5', LG); bulb(A, s * 0.49, 0.7, 0.085); A.fill(rect(s * 0.5 - 0.09, 0.485, 0.18, 0.06, 0.012), '#e37c18', RD); } A.fill(rect(-0.7, 0.3, 1.4, 0.16, 0.03), '#24262a', { rough: 0.75 }); plate(A, 0.4, 0.44); return; }
  const hy = suv ? y - 0.13 : y - 0.05, gx = suv ? 0.47 : 0.42;
  if (suv) { // slim upper lamps joined by a grille band, large lower intake
    A.fill(poly([[-gx, hy - 0.2], [gx, hy - 0.2], [gx + 0.04, hy + 0.04], [-gx - 0.04, hy + 0.04]], 0.03), '#131416', { rough: 0.3 }); for (let i = 0; i < 4; i++) A.fill(rect(-gx + 0.03, hy - 0.165 + i * 0.05, gx * 2 - 0.06, 0.012), '#5a5d60', chrome); A.fill(lines([[-gx - 0.02, hy + 0.03], [gx + 0.02, hy + 0.03]]), '#c4c7c9', { ...chrome, line: 0.014 }); A.fill(poly([[-0.5, 0.4], [0.5, 0.4], [0.62, 0.6], [-0.62, 0.6]], 0.03), '#121315', { rough: 0.6 }); for (let i = 0; i < 3; i++) A.fill(rect(-0.5, 0.44 + i * 0.05, 1, 0.012), '#2f3134', blk); A.fill(rect(-0.48, 0.32, 0.96, 0.06, 0.02), '#b9bcbe', { rough: 0.35, metal: 0.7 }); for (const s of [-1, 1]) { A.fill(poly([[s * 0.6, 0.42], [s * 0.82, 0.45], [s * 0.8, 0.62], [s * 0.64, 0.6]], 0.03), '#151618', blk); bulb(A, s * 0.71, 0.53, 0.048); } }
  else if (d.face === 'tall') { A.fill(rect(-0.42, y - 0.17, 0.84, 0.13, 0.03), '#141517', { rough: 0.35 }); A.fill(rect(-0.42, y - 0.115, 0.84, 0.022, 0.01), '#c9cccd', chrome); A.fill(poly([[-0.46, 0.3], [0.46, 0.3], [0.4, 0.5], [-0.4, 0.5]], 0.03), '#151618', blk); for (const s of [-1, 1]) bulb(A, s * 0.62, 0.42, 0.045); }
  else { A.fill(poly([[-0.4, y - 0.2], [0.4, y - 0.2], [gx + 0.03, y - 0.075], [-gx - 0.03, y - 0.075]], 0.035), '#121315', { rough: 0.35 }); A.fill(lines([[-0.4, y - 0.14], [0.4, y - 0.14]]), '#bfc3c5', { ...chrome, line: 0.02 }); A.fill(poly([[-0.36, 0.28], [0.36, 0.28], [0.5, 0.46], [-0.5, 0.46]], 0.03), '#141517', blk); for (let i = 0; i < 3; i++) A.fill(rect(-0.4, 0.31 + i * 0.045, 0.8, 0.01), '#2d2f31', blk); for (const s of [-1, 1]) { A.fill(poly([[s * 0.57, 0.33], [s * 0.76, 0.36], [s * 0.74, 0.5], [s * 0.62, 0.47]], 0.03), '#151618', blk); bulb(A, s * 0.67, 0.42, 0.042); } }
  for (const s of [-1, 1]) { const x0 = gx + 0.03, P = [[s * x0, hy - 0.13], [s * (W - 0.02), hy - 0.15], [s * W, hy - 0.0], [s * (W - 0.05), hy + 0.05], [s * (x0 + 0.04), hy - 0.02]]; A.fill(poly(P, 0.03), '#23272a', { rough: 0.05, metal: 0.4 }); bulb(A, s * (x0 + 0.12), hy - 0.075, 0.046); bulb(A, s * (x0 + 0.23), hy - 0.078, 0.05); A.fill(lines([[s * (x0 + 0.05), hy - 0.03], [s * (W - 0.08), hy + 0.022]]), '#fbfdfd', { rough: 0.1, line: 0.013 }); A.fill(rect(s > 0 ? W - 0.1 : -W + 0.03, hy - 0.11, 0.07, 0.05, 0.01), '#dd7a19', RD); }
  A.fill(disc(0, hy - (suv ? 0.07 : 0.09), 0.055), '#d5d8da', chrome); plate(A, suv ? 0.67 : 0.55, 0.48);
}
function tailFace(A, d, T, X, edge) {
  const W = d.W / 2, L = d.L, t = T(L - 0.12), [a, b] = d.rg, y1 = edge(a) - 0.05, y0 = Math.max(edge(b) - 0.0, 0), xw = X(y0, a) - 0.13, xw1 = X(y1, a) - 0.16;
  A.fill(poly([[-xw - 0.025, y0 - 0.02], [xw + 0.025, y0 - 0.02], [xw1 + 0.025, y1 + 0.02], [-xw1 - 0.025, y1 + 0.02]], 0.06), '#0d0e10', gloss); A.fill(poly([[-xw, y0 + 0.01], [xw, y0 + 0.01], [xw1, y1 - 0.01], [-xw1, y1 - 0.01]], 0.05), '#0f1617', { a: 0.5, rough: 0.04 });
  if (d.tail !== 'side' || d.L !== 3.995) A.fill(lines([[0, y0 + 0.02], [0.32, y0 + 0.07]]), '#0b0b0c', { line: 0.014 });
  A.fill(lines([[-W + 0.16, y0 - 0.02], [-W + 0.12, 0.62], [-W + 0.3, 0.5], [W - 0.3, 0.5], [W - 0.12, 0.62], [W - 0.16, y0 - 0.02]]), '#1d1e20', { ...seam, line: 0.008 });
  if (d.tail === 'van') { for (const s of [-1, 1]) { A.fill(rect(s * 0.59 - 0.065, 0.62, 0.13, 0.28, 0.015), '#a30f12', RD); A.fill(rect(s * 0.59 - 0.065, 0.62, 0.13, 0.08, 0.01), '#e07a18', RD); A.fill(rect(s * 0.59 - 0.065, 0.7, 0.13, 0.05), '#e8e9e6', RD); } A.fill(rect(-0.69, 0.3, 1.38, 0.15, 0.03), '#232529', { rough: 0.75 }); plate(A, 0.68, 0.46); A.fill(rect(-0.1, 0.82, 0.2, 0.04, 0.01), '#1b1c1e', blk); return; }
  if (d.tail === 'tall') for (const s of [-1, 1]) { A.fill(poly([[s * (W - 0.19), 0.88], [s * W, 0.84], [s * (W - 0.04), 1.43], [s * (W - 0.15), 1.43]], 0.03), '#a00f13', RD); A.fill(rect(s > 0 ? W - 0.16 : -W + 0.05, 1.02, 0.11, 0.1, 0.02), '#e3e4e0', RD); }
  else for (const s of [-1, 1]) { const w = d.tail === 'suv' ? 0.36 : 0.32; A.fill(poly([[s * (W - w), t - 0.09], [s * (W - w + 0.05), t - 0.22], [s * W, t - 0.25], [s * W, t - 0.03], [s * (W - 0.1), t - 0.03]], 0.035), '#8f0c10', RD); A.fill(poly([[s * (W - w + 0.1), t - 0.12], [s * (W - 0.03), t - 0.08], [s * (W - 0.03), t - 0.14], [s * (W - w + 0.11), t - 0.16]], 0.012), '#df2a2a', RD); A.fill(rect(s > 0 ? W - 0.2 : -W + 0.05, t - 0.21, 0.15, 0.035, 0.01), '#e8e4dc', RD); }
  if (d.tail === 'suv') A.fill(rect(-W + 0.36, t - 0.13, d.W - 0.72, 0.022, 0.008), '#a21418', RD); else A.fill(rect(-0.3, t - 0.115, 0.6, 0.03, 0.012), '#c3c6c8', chrome);
  A.fill(disc(0, t - 0.06, 0.05), '#d3d6d8', chrome); plate(A, t - 0.23, 0.48); if (d.clad) { A.fill(rect(-W, 0.2, d.W, 0.27), '#202225', { rough: 0.75 }); A.fill(rect(-0.45, 0.28, 0.9, 0.08, 0.02), '#a9acae', { rough: 0.4, metal: 0.6 }); } else A.fill(rect(-W, 0.18, d.W, 0.12), '#1b1c1e', { rough: 0.75 });
  for (const s of [-1, 1]) A.fill(rect(s * 0.66 - 0.09, d.clad ? 0.42 : 0.38, 0.18, 0.035, 0.01), '#b01216', RD);
}

const cache = {};
/** Build (or reuse) a car type. Returns { L, W, H, atlas, body, glass, wheel, wheels, interior } */
export function car(type, o = {}) {
  const key = type + Q.k + JSON.stringify(o); if (cache[key]) return cache[key]; const d = CARS[type], A = new Atlas({ L: d.L, W: d.W + 0.02, H: d.H + 0.02 });
  const topH = Math.max(...d.T.map((p) => p[1])), env = (y, z) => { const b = 0.92 + 0.08 * Math.min(1, (y - 0.18) / 0.36); const s = curveBelt(d, z); if (y <= s - 0.06) return b; const k = (y - s + 0.06) / (topH - s + 0.06); return b * (1 - 0.018 * Math.min(1, k * 5) - (d.van ? 0.085 : 0.2) * k ** 1.12); };
  const nose = d.van ? 0.07 : 0.15, shell = hull(A, { L: d.L, T: d.T, B: d.B, W: d.W2, env, sweep: (z) => (z < d.L * 0.45 ? nose * Math.min(1, 1.15 - z / d.L) : -(d.van ? 0.03 : 0.1) * Math.min(1, (z / d.L - 0.45) * 3)), rt: d.van ? 0.09 : 0.06, crown: 0.03, stations: 120, sides: 26 });
  paintCar(A, d, shell, o); const p = new Parts(A), { T, X } = shell.fn, W = d.W / 2;
  // mirrors, arch liners, cabin
  const mz = d.van ? 0.3 : d.dlo[0] + 0.2, my = curve(d.belt)(mz) + 0.07, mx = X(my, mz);
  p.both((s) => { p.tube('black', [[s * (mx - 0.03), my - 0.05, mz], [s * (mx + 0.08), my - 0.02, mz + 0.01]], 0.022); p.loft(d.van ? 'black' : 'paint', [[s * (mx + 0.12), my + 0.02, mz - 0.07, 0.02, 0.02], [s * (mx + 0.12), my + 0.025, mz - 0.045, 0.085, 0.06], [s * (mx + 0.12), my + 0.03, mz + 0.03, 0.1, 0.072], [s * (mx + 0.12), my + 0.03, mz + 0.04, 0.098, 0.07]], { n: 3 }); p.loft('black', [[s * (mx + 0.12), my + 0.03, mz + 0.034, 0.091, 0.063], [s * (mx + 0.12), my + 0.03, mz + 0.0425, 0.091, 0.063]], { n: 3.4 }); if (!o.cabin) p.loft('chrome', [[s * (mx + 0.12), my + 0.03, mz + 0.036, 0.084, 0.056], [s * (mx + 0.12), my + 0.03, mz + 0.0435, 0.084, 0.056]], { n: 3.4 });
    for (const z of d.wheels) { const g = arc(d.r + 0.058, 0.34, s); p.add(g, 'dark', [s * (W - 0.21), d.r + 0.01, z]); } });
  const y0 = 0.36, seat = (x, z, w) => { p.box('cloth', x, y0 + 0.16, z, w, 0.17, 0.48, null, 0.05); p.box('cloth', x, y0 + 0.5, z + 0.3, w, 0.58, 0.13, [0.22, 0, 0], 0.05); p.box('cloth', x, y0 + 0.88, z + 0.38, Math.min(w, 0.26), 0.17, 0.09, [0.15, 0, 0], 0.04); };
  const fz = d.van ? 0.75 : d.ws[1] - 0.12; if (!o.cabin) { for (const s of [-1, 1]) seat(s * W * 0.42, fz, 0.48); p.box('cloth', 0, y0 + 0.16, fz + 0.95, W * 1.45, 0.17, 0.48, null, 0.05); p.box('cloth', 0, y0 + 0.5, fz + 1.27, W * 1.45, 0.58, 0.13, [0.22, 0, 0], 0.05); for (const s of [-1, 1]) p.box('cloth', s * W * 0.42, y0 + 0.88, fz + 1.35, 0.26, 0.16, 0.09, null, 0.04);
  p.box('black', 0, T(d.ws[0]) - 0.14, d.ws[0] + 0.3, W * 1.62, 0.2, 0.42, null, 0.05); p.add(ringGeo(0.18, 0.017), 'black', [0.36 * (W / 0.86), T(d.ws[0]) - 0.03, d.ws[0] + 0.6], [-0.42, 0, 0]); p.box('black', 0, Math.max(...d.T.map((q) => q[1])) - 0.17, d.ws[1] - 0.12, 0.22, 0.06, 0.03); }
  if (d.rails) p.both((s) => { const x = X(T(2.4), 2.4) - 0.09, z0 = d.ws[1] + 0.15, z1 = d.dlo[1] - 0.12; p.tube('steel', [[s * x, T(z0) + 0.015, z0], [s * x, T(z0 + 0.12) + 0.06, z0 + 0.14], [s * x, T(2.6) + 0.062, 2.6], [s * x, T(z1 - 0.12) + 0.06, z1 - 0.14], [s * x, T(z1) + 0.015, z1]], 0.014); });
  p.tube('black', [[0.1, T(d.dlo[1] - 0.25) + 0.02, d.dlo[1] - 0.25], [0.1, T(d.dlo[1] - 0.25) + 0.22, d.dlo[1] - 0.06]], 0.006, 0.003); p.tube('steel', [[0.45, 0.24, d.L - 0.35], [0.45, 0.235, d.L - 0.02]], 0.026);
  p.add(shell.clone(), null); const out = { type, L: d.L, W: d.W, H: d.H, atlas: A, body: p.merge(), glass: glassOnly(shell, A), wheel: wheel(A, d.r, d.tw, o.rim || d.rim), r: d.r, wb: [d.wheels[0], d.wheels[1]], track: W - d.tw / 2 - 0.015, def: d, fn: shell.fn };
  return (cache[key] = out);
}
function curveBelt(d, z) { return (d._b ||= curve(d.belt))(z); }

/** Dark half-drum that closes a wheel arch from inside. side: +1 right, -1 left (the inner plate faces the other way). */
export function arc(r, w, side = 1) { const g = new THREE.CylinderGeometry(r, r, w, 28, 1, true, 0, Math.PI).toNonIndexed(), c = new THREE.CircleGeometry(r, 28, 0, Math.PI).toNonIndexed(); g.rotateZ(Math.PI / 2); g.computeBoundingBox(); if (g.boundingBox.max.y < r * 0.5) g.rotateX(Math.PI); c.rotateY(Math.PI / 2); c.translate(-side * w / 2, 0, 0); return mergeGeometries([g, c]); }
export const ringGeo = (R, r) => new THREE.TorusGeometry(R, r, 8, 28);
