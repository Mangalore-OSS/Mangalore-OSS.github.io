// Bajpe Road at Maravoor: the two bridges over the Gurupura river and the water below them. The bridges are roads of this place (level 1 in place.json); this file only draws them. Tools: ../nhsouth/span.js. All other houses are drawn by the general builder from place.json.
import { hexa } from '../../route/shape.js';
import { pick, setSeed } from '../../surfaces.js';
import { place } from '../maravoor/line.js';
import { span, deck } from '../nhsouth/span.js';

const WATER = -19.5, S0 = 348.75, S1 = 525.80;
const at = (s, t, y) => { const [e, n] = place(s, t); return [e, y, -n]; };
/** The river: one flat face, in pieces that differ a little in tone. */
const river = (k, a, b) => { k.frame(); for (let t = -258; t < 258; t += 43) for (let s = a; s < b; s += 34) { const e = Math.min(b, s + 34), q = (x) => [at(x, t + 43, WATER - 0.4), at(x, t + 43, WATER), at(x, t, WATER), at(x, t, WATER - 0.4)]; hexa(k, 'glass', q(e), q(s), pick(['#3a5650', '#3c5953', '#38534d'])); } };
/** Block of the building itself: a low wall beside the head of the bridge. */
const block = (k, b, h) => { const [p, q, r, v] = b.p, P = (x, y) => [x[0], y, -x[1]]; k.frame(); hexa(k, 'conc', [P(q, h - 1.2), P(q, h + 1.1), P(p, h + 1.1), P(p, h - 1.2)], [P(r, h - 1.2), P(r, h + 1.1), P(v, h + 1.1), P(v, h - 1.2)], '#a8a396'); };
/** Street lights and the kerb of the footpath on the left edge of the new bridge. */
const lamps = (k, a, b) => { const D = deck('maravoor1-new2'); if (!D) return; const P = (u, r, y) => { const c = D.road.at(u, r); return [c[0], D.high(u, 0) + y, -c[1]]; }, l = -D.road.left; k.frame();
  for (let u = a; u < b; u += 1.2) { const q = (x) => [P(x, l + 1.5, 0), P(x, l + 1.5, 0.16), P(x, l + 1.32, 0.16), P(x, l + 1.32, 0)]; hexa(k, 'conc', q(Math.min(b, u + 1.2)), q(u), Math.round(u / 1.2) % 2 ? '#c9982c' : '#2e2d2b'); }
  for (let u = a + 14; u < b; u += 30) { k.tube('metal', [P(u, l - 0.2, 0.9), P(u, l - 0.2, 7.4)], 0.09, '#8a8e92', 8, 0.06); k.tube('metal', [P(u, l - 0.2, 7.4), P(u, l + 0.3, 8.4), P(u, l + 1.8, 8.8)], 0.05, '#8a8e92', 8); k.tube('metal', [P(u, l + 1.7, 8.8), P(u, l + 2.3, 8.85)], 0.12, '#4a4d50', 6); } };
const NEW = { edge: 'stripes', girders: 4, legs: 2, lanes: 2, thick: 1.4, top: ['#a89f92', '#aca396', '#a49b8e'], outer: ['#8f8a7c', '#86816f', '#99937f'] }, OLD = { edge: 'posts', girders: 3, legs: 2, lanes: 1, thick: 1, outer: ['#8f8a78', '#86816c', '#99937e'] }, M = (S1 - S0) / 2;

export function mv1heads(k, S, b, h) { void S; block(k, b, h); setSeed(9201); river(k, S0 - 80, S0 + M); span(k, 'maravoor1-new1', { ...NEW, b: M, seed: 9202 }); span(k, 'maravoor1-old1', { ...OLD, a: M, seed: 9203 }); lamps(k, 0, M); }
export function mv1headn(k, S, b, h) { void S; block(k, b, h); setSeed(9204); river(k, S0 + M, S1 + 80); span(k, 'maravoor1-new1', { ...NEW, a: M, seed: 9205 }); span(k, 'maravoor1-old1', { ...OLD, b: M, seed: 9206 }); lamps(k, M, S1 - S0); }
