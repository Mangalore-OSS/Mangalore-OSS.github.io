// St Aloysius campus, part "school": the high school with its yard, St Aloysius College Road and the Pre-University College, in one part because they share their ground.
import * as THREE from 'three';
import { rr, setSeed } from '../textures.js';
import { BOX, EASE, TREES, YARD, YARD_EDGE, COURT, YAW, world, local, beyond, campusHeight } from './aloysius.data.js';
import { burns } from './aloysius.area.js';
import { school, hall, konkani, edges } from './aloysius.school.js';
import { science, general, courtyard, loyola, collegeRoad } from './aloysius.pu.js';
import { schoolBack, hallBack, konkaniBack, shelfWay } from './aloysius.out.school.js';
import { generalBack, northBack, loyolaBack, canteenBack, shedBack } from './aloysius.out.pu.js';
import { parked } from './aloysius.parked.js';
import { courtBare, courtOwn, banks, grass } from './aloysius.pu.way.js';
import { TREES as TREES2, PALMS as PALMS2, WOOD, AREAS, WIDE, road } from './aloysius.pu.data.js';

/** The mast with two floodlights before the Pre-University College (aloysius.pu.js). */
export const LAMPS = [...[-0.7, 0.7].map((d) => burns(...world(56 + d, -170), 11.6, 1.1)), burns(-35.6, -178.6, 2.2, 0.35, true) /* no lamp: what falls out of the lit front of the hall on the road */];
/** Paving of the yard with its painted lines: the outline follows the buildings and the planting strip exactly. */
function yard(k) {
  const P = YARD_EDGE.map((p) => world(...p)), s = new THREE.Shape(P.map(([e, n]) => new THREE.Vector2(e, n))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, YARD + 0.03, 0); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [a, b] = local(p.getX(i), -p.getZ(i)); u.setXY(i, a, b); } k.frame(); k.add('cobble', g, '#c4c8cb');
  const [e, n] = world(0, 0); k.frame(e, YARD + 0.045, n, YAW); const line = (s0, t0, s1, t1, c = '#b06a58', w = 0.055) => { const L = Math.hypot(s1 - s0, t1 - t0), q = new THREE.PlaneGeometry(L, w); q.rotateX(-Math.PI / 2); q.rotateY(Math.atan2(t1 - t0, s1 - s0)); q.translate((s0 + s1) / 2, 0, -(t0 + t1) / 2); k.add('paint', q, c); }, arc = (s0, t0, r, a, b, c) => { for (let i = 0; i < 20; i++) { const x = a + (b - a) * i / 20, y = a + (b - a) * (i + 1) / 20; line(s0 + Math.cos(x) * r, t0 + Math.sin(x) * r, s0 + Math.cos(y) * r, t0 + Math.sin(y) * r, c); } };
  // the ball court: outer lines, middle line, and at each stand the box and the wide arc [sat]
  const [a, b] = COURT.s, [w0, w1] = COURT.t, t = (w0 + w1) / 2, m = (a + b) / 2; line(a, w0, a, w1); line(b, w0, b, w1); line(a, w0, b, w0); line(a, w1, b, w1); line(m, w0, m, w1); arc(m, t, 1.8, 0, 6.2832);
  for (const [q, d] of [[a, 1], [b, -1]]) { line(q, t - 2.4, q + d * 5.8, t - 2.4); line(q, t + 2.4, q + d * 5.8, t + 2.4); line(q + d * 5.8, t - 2.4, q + d * 5.8, t + 2.4); arc(q + d * 5.8, t, 1.8, d > 0 ? -1.571 : 1.571, d > 0 ? 1.571 : 4.712); arc(q + d * 1.5, t, 6.7, d > 0 ? -1.35 : 1.79, d > 0 ? 1.35 : 4.49); }
  // yellow parking bays in the south half [tower] [day]
  for (let q = 71; q < 117; q += 2.6) for (const [t0, t1] of [[-17.6, -13]]) if (q > 85 || q < 53) line(q, t0, q - 1.2, t1, '#c9ab45', 0.07); line(72, -17.6, 116.5, -17.6, '#c9ab45', 0.07); for (let q = 74; q < 114; q += 2.6) line(q, -25.6, q + 1.2, -21.2, '#c9ab45', 0.07); line(74, -21.2, 114, -21.2, '#c9ab45', 0.07);
}
/** Fallen leaves under the trees at the yard's edge, thick on the earth and thin on the paving. */
function leaves(k) {
  const pos = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(); k.frame(); for (const [s, t, , z] of TREES) for (let i = 0; i < 120; i++) { const a = rr(0, 6.283), d = Math.sqrt(rr(0, 1)) * 8 * z, [e, n] = world(s + Math.cos(a) * d, t + Math.sin(a) * d); if (t + Math.sin(a) * d > -32 && rr(0, 1) < 0.75) continue; const h = campusHeight(e, n) + 0.085, q = rr(0, 6.283), l = rr(0.05, 0.1), w = l * 0.42, u = [Math.cos(q), Math.sin(q)]; const P = [[u[0] * l, u[1] * l], [-u[1] * w, u[0] * w], [-u[0] * l, -u[1] * l], [u[1] * w, -u[0] * w]]; for (const j of [0, 1, 2, 0, 2, 3]) { v.set(e + P[j][0], h + (j % 2 ? 0.012 : 0), -n - P[j][1]); pos.push(v.x, v.y, v.z); } c.setHSL(rr(0.06, 0.14), rr(0.3, 0.55), rr(0.16, 0.36)); for (let j = 0; j < 6; j++) col.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(), N = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(N * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); k.add('wood', g);
}
/** Where the soil must stay under a hard surface: the lower campus is flat and paved, the road has tar. */
const bare = (e, n) => { const [s, t] = local(e, n); return AREAS[1].d(s, t) < 0.5 || road(s, t)[0] < WIDE / 2 + 0.7 || courtBare(e, n); };
/** The foot of the green wall: too steep for squares of earth, so it is drawn by hand in aloysius.pu.js. */
const onStep = (e, n) => { const [s, t] = local(e, n); return s > 19.4 && s < 121 && t > -100.4 && t < -96.6; };
/** Cars in the marked bays of the yard, as on the photographs of December 2026 and from the tower: the rows are seen, how many stand there changes by the hour. */
const CARS = ['hatch', 'suv', 'hatch', 'sedan', 'tall', 'suv', 'mpv'], BAYS = [...Array.from({ length: 11 }, (_, i) => [86.6 + i * 2.6, -15.3, i]).filter((q) => q[2] !== 4 && q[2] !== 9), ...Array.from({ length: 14 }, (_, i) => [76.1 + i * 2.6, -23.4, i + 3]).filter((q) => q[2] % 5 !== 2)].map(([s, t, i]) => [CARS[i % 7], ...world(s, t), t > -20 ? 58 - 15 : 238 - 15]);
const DUST = new THREE.Color('#b3a598'), clear = (e, n, d = 3.7) => road(...local(e, n))[0] > d; // nothing grows on the road
export function* build({ kg, kb, S, P, soil, root }) {
  const wave = (e, n) => Math.sin(e * 0.7 + n * 0.31) * 0.5 + Math.sin(n * 0.53 - e * 0.2) * 0.5; // earth on the flat top, grass on the slopes, with a wandering border
  const base = (e, n) => (bare(e, n) ? -0.07 : 0.03 + 0.05 * wave(e, n) * Math.max(0, Math.min(1, 3 - beyond(e, n) / 3)) + Math.max(-0.12, Math.min(0.03, (beyond(e, n) - 3) * 0.04)));
  yield* soil({ keep: (e, n) => !onStep(e, n) && !courtOwn(e, n), up: base, tint: (e, n) => new THREE.Color('#9fdcb0').lerp(new THREE.Color('#c9d3a2'), 0.5 + 0.5 * wave(e * 0.6 + 9, n * 0.7)).lerp(DUST, Math.max(0, Math.min(1, 1.6 - beyond(e, n) / 6))) }); // the colour runs over into that of the yard's earth, else the two sheets meet in hard edges
  yield* soil({ cell: 1.5, keep: (e, n) => beyond(e, n) < 5 && !(e < -92 && n > -143) && road(...local(e, n))[0] > WIDE / 2 + 3.4, up: (e, n) => 0.02 - 0.05 * Math.max(0, beyond(e, n) - 2), tint: () => DUST }); yard(kg); leaves(kg); yield null; yield* soil({ mat: 'verge', keep: grass.keep, up: (e, n) => grass.over(e, n, base(e, n)), tint: grass.tint }); yield* banks(kg, kb, P); yield* parked(root, BAYS, () => YARD + 0.045);
  collegeRoad(kg); yield* science(kb, S, P); yield* general(kb, S, P); yield* courtyard(kb, S, P); yield* loyola(kb, S, P);
  yield* school(kb, S, P); hall(kb); yield null; yield* konkani(kb, S); yield* edges(kb, S, P);
  for (const [s, t, kind, z] of [...TREES2, ...WOOD]) { P.grow(kind, ...world(s, t), z); yield null; } for (const [s, t, h] of PALMS2) P.grow('palm', ...world(s, t), h / 9);
  for (let i = 0; i < 150; i++) { const [e, n] = world(rr(20, 120), rr(-97.5, -86)); P.shrub(e, n, rr(0.4, 1), ['broad', 'fine', 'vine'][i % 3], 16); if (i % 10 === 0) yield null; }
  for (const [s, t, kind, z] of TREES) { P.grow(kind, ...world(s, t), z); yield null; } for (let i = 0; i < 260; i++) { const [e, n] = world(rr(34, 106), rr(-42, -33.6)); if (clear(e, n, 3.1)) P.tuft(e, n, rr(0.16, 0.45)); } for (let i = 0; i < 420; i++) { const [e, n] = [rr(BOX.e0, BOX.e1), rr(BOX.n0, BOX.n1)], d = beyond(e, n); if (d > 2 && d < EASE - 1 && clear(e, n, 3.1)) P.tuft(e, n, rr(0.14, 0.4)); } yield null; for (let i = 0; i < 60; i++) { const [e, n] = world(rr(34, 106), rr(-39.4, -35.6)), r = rr(0.45, 1); if (clear(e, n, 3.3 + r) && local(e, n)[0] < 99) P.shrub(e, n, r, ['broad', 'vine', 'fine'][i % 3], 20); if (i % 8 === 0) yield null; }
  setSeed(41823); yield* schoolBack(kb); yield* hallBack(kb); yield* konkaniBack(kb); yield* shelfWay(kg, kb, P); yield* generalBack(kb); yield* northBack(kb); yield* loyolaBack(kb); yield* canteenBack(kb); yield* shedBack(kb); // the backs come last and with a seed of their own, so that nothing older moves
}
