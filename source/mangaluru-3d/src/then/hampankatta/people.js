// Who stands and walks on the square, as numbers. Where they are, how tall they show, which way they turn and what they wear is read from the photograph, enlarged part by part, in its two prints; who they are is MADE UP: no real person is meant, and heads are plain, without faces.
import { foot, PHOTO, ground, toHouse } from './field.js';

/** x, feet, head: dots of the picture. face: degrees, 0 looks away from us, 90 to the right, 180 to us, 270 to the left. What each one wears: wear.js, under the same name.
 *  tall: metres, where the head is hidden or somebody sits. go: [so many metres ahead, so many back]: walks to and fro there; the others stand. curve: how their way bends, radians a metre. ph: where in the stride the picture has them. spin: which way round they turn.
 *  way: how somebody stands, in words of stance.js: leg the weight is on (-1 left, 1 right), L and R what the hands do, head [turned, up, to the side]. has: what is held or carried (folk.js). hair: a cut of folk.js. on: what is on the head.
 *  seat: sits that high; at: [u, d] in place of the dots, for the two in the open front of the thatched house (under). seen: what the picture shows, where that is less than one would think. */
export const PEOPLE = [
  { id: 'edge', x: 7, feet: 404, head: 299, face: 60, sex: 'm', hair: 'short', seed: 11, way: { leg: -1, L: 'hang', R: 'chest', head: [0.3, 0, 0] }, seen: 'a pale folded cloth, cut by the edge' },
  { id: 'jacket', x: 29, feet: 415.5, head: 306, face: 62, sex: 'm', hair: 'bush', seed: 12, way: { leg: 1, L: 'fore', R: 'fore', head: [0.1, -0.2, 0], lean: 0.05 }, has: [{ it: 'packet', hand: 0 }] },
  { id: 'street', x: 40, feet: 343, head: 311, face: 200, sex: 'm', kid: true, hair: 'crop', seed: 13, go: [7, 2], speed: 0.9 },
  { id: 'street2', x: 97, feet: 347, head: 303, face: 330, sex: 'm', on: 'cloth', seed: 54, way: { leg: 1, L: 'hip', R: 'hang', head: [0.5, 0, 0] } },
  { id: 'beard', x: 69, feet: 386, head: 287.5, face: 155, sex: 'm', on: 'cap', old: true, beard: true, seed: 14, way: { leg: -1, L: 'tuck', R: 'chest', head: [0.35, -0.05, 0.05] }, has: [{ it: 'closed', hand: 0, axis: [0.12, 0.5, -0.85] }] },
  { id: 'behind', x: 87, feet: 370, head: 290.5, face: 205, sex: 'm', on: 'turban', seed: 15, way: { leg: 1, L: 'talk', R: 'hold', head: [-0.3, 0.02, -0.05], lean: 0.04 } },
  { id: 'white umbrella', x: 121, feet: 361, tall: 1.62, face: 35, sex: 'm', hair: 'side', seed: 16, way: { leg: -1, L: 'back', head: [-0.25, 0, 0] }, has: [{ it: 'umbrella', hand: 1, back: true, tilt: [0.95, 0.15], white: true, R: 0.58 }] },
  { id: 'basket', x: 140, feet: 380, head: 288, face: 25, sex: 'm', hair: 'knot', seed: 17, way: { leg: -1, L: 'hang', R: 'hip', out: true, head: [0.35, -0.08, 0] }, has: [{ it: 'basket', hip: 1 }] },
  { id: 'dark', x: 162, feet: 412.5, head: 297, face: 62, sex: 'f', hair: 'bun', seed: 18, go: [0.9, 4.6], speed: 0.87, curve: 0.04, spin: -1, ph: 0.08 },
  { id: 'dark turban', x: 161, feet: 374, head: 289, face: 190, sex: 'm', on: 'dark', seed: 19, way: { leg: 1, L: 'fold', R: 'fold', head: [0.2, 0, 0] }, seen: 'a dark head-cloth behind her, the rest hidden' },
  { id: 'halo', x: 201, feet: 365, head: 292, face: 262, sex: 'm', hair: 'short', seed: 20, go: [1, 1.35], speed: 0.95, curve: 0.28, spin: -1, ph: 0.3, L: 'fore', has: [{ it: 'umbrella', hand: 1, back: true, tilt: [0.1, 0.62], white: true, R: 0.5 }] },
  { id: 'shawl', x: 236, feet: 376.8, head: 281, face: 172, sex: 'm', on: 'low', beard: true, seed: 21, way: { leg: -1, L: 'hang', R: 'chest', head: [-0.15, 0.02, 0.04] }, has: [{ it: 'closed', hand: 1, axis: [-0.3, 0.95, 0.36] }] },
  { id: 'second', x: 250, feet: 373, head: 303, face: 215, sex: 'm', kid: true, hair: 'crop', seed: 22, way: { leg: 1, L: 'back', R: 'back', head: [0.45, 0.22, 0] }, seen: 'only something dark and upright beside him; that it is a boy is a guess' },
  { id: 'alone', x: 301, feet: 370, head: 288.8, face: 180, sex: 'm', hair: 'shaved', seed: 23, way: { leg: 1, L: 'hang', R: 'loose', head: [0.05, 0, 0.02] } },
  { id: 'left', x: 391, feet: 363.8, head: 289.5, face: 275, sex: 'm', hair: 'side', seed: 24, go: [5.8, 0.8], speed: 0.8, curve: 0.19, ph: 0.07, L: 'mouth' },
  { id: 'patterned', x: 415, feet: 372.5, head: 288, face: 280, sex: 'f', hair: 'bun', seed: 25, go: [0.5, 3.6], speed: 1.06, curve: 0.29, ph: 0.55, L: 'load', has: [{ it: 'load', head: true }, { it: 'bag', hand: 1 }] },
  { id: 'black umbrella', x: 441, feet: 367.5, head: 281, face: 70, sex: 'm', hair: 'crop', seed: 26, go: [0.4, 2.5], speed: 0.76, curve: 0.13, ph: 0.06, L: 'swing', has: [{ it: 'umbrella', hand: 1, tilt: [-0.1, 0.12] }] },
  { id: 'far umbrella', x: 474, feet: 357.3, tall: 1.5, face: 150, sex: 'm', hair: 'short', seed: 27, way: { leg: 1, L: 'hip', head: [0.2, 0, 0] }, has: [{ it: 'umbrella', hand: 1, tilt: [-0.2, 0.3], white: true, R: 0.5 }] },
  { id: 'shade', x: 489, feet: 360.5, head: 296, face: 262, sex: 'm', hair: 'side', seed: 28, way: { leg: -1, R: 'hold', head: [0.3, 0, 0] }, has: [{ it: 'umbrella', hand: 0, back: true, tilt: [0.1, 0.42], R: 0.5 }] },
  { id: 'big umbrella', x: 510, feet: 386, tall: 1.66, face: 15, sex: 'm', hair: 'crop', seed: 29, go: [0.9, 4.7], speed: 0.97, curve: -0.19, spin: -1, ph: 0.55, R: 'hipcarry', has: [{ it: 'umbrella', hand: 0, back: true, tilt: [0.5, 0.75], R: 0.6 }, { it: 'tray', hip: 1 }] },
  { id: 'away', x: 548, feet: 361, head: 289, face: 130, sex: 'm', on: 'darkcap', seed: 30, way: { leg: 1, L: 'hang', R: 'fore', head: [-0.3, -0.05, 0] }, has: [{ it: 'packet', hand: 1 }] },
  { id: 'striped', x: 580, feet: 355.5, head: 304, face: 60, sex: 'm', kid: true, on: 'low', seed: 37, way: { leg: -1, L: 'back', R: 'back', head: [0.2, 0, 0] } },
  { id: 'boy', x: 594, feet: 360, head: 308, face: 80, sex: 'm', kid: true, hair: 'crop', seed: 31, go: [5.7, 0.4], speed: 0.8, curve: 0.05, spin: -1, ph: 0.05 },
  { id: 'dark umbrella', x: 607, feet: 371, head: 287, face: 5, sex: 'f', hair: 'bun', seed: 32, way: { leg: 1, L: 'cloth', head: [0.4, 0, 0] }, has: [{ it: 'umbrella', hand: 1, tilt: [0.1, 0.12] }] },
  { id: 'behind her', x: 622, feet: 363, head: 291, face: 262, sex: 'm', hair: 'shaved', seed: 33, way: { leg: -1, L: 'talk', R: 'hang', head: [0.15, 0, 0] } },
  { id: 'near', x: 648, feet: 451, head: 252.5, face: 276, sex: 'm', hair: 'quiff', seed: 34, go: [2.4, 3.1], speed: 0.95, spin: -1, ph: 0.52, L: 'fore', has: [{ it: 'furled', hand: 1, axis: [-0.1, 1, -0.22] }] },
  { id: 'doorway', at: [-1.27, 18.62], tall: 1.58, face: 165, sex: 'm', on: 'cloth', seat: 0.3, seed: 35, under: true },
  { id: 'shop', at: [-0.3, 19.0], tall: 1.6, face: 170, sex: 'm', hair: 'short', old: true, seat: 0.01, squat: true, seed: 36, under: true },
];
/** The floor of the thatched house lies that much above the square, metres. */
export const FLOOR = 0.1;
const HAT = { turban: 0.05, cap: 0.015, darkcap: 0.015, low: 0.02, cloth: 0.03, dark: 0.03 };
/** Everybody with their place on the ground: { ...one of the list, u, d, h: height of the ground there, H: how tall, turn: heading in radians, 0 = the way the lens looks }. */
export const places = () => PEOPLE.map((p) => { const [u, d, h] = p.at ? [...p.at, ground(...p.at) + FLOOR] : foot(p.x, p.feet), H = p.tall || (p.feet - p.head) / PHOTO.f * d * 1.01 - (HAT[p.on] || 0); return { ...p, u, d, h, H: Math.max(1.02, Math.min(1.8, H)), turn: p.face * Math.PI / 180 }; });

/** Seconds to come up to speed and to slow down, and seconds for turning round on the spot, in four steps (stance.js). */
const SOFT = 0.7, ROUND = 2.1;
/** Where a walker is t seconds after the picture (before it: t below 0): from the place in the picture ahead, round, back past it and round again.
 *  { u, d, turn, v, way: metres walked since the picture, round: null while walking, else 0 .. 1 of the turn } */
export function walk(p, t) {
  const [a, b] = p.go, v = p.speed, L = a + b, one = L / v + SOFT + ROUND, far = (q) => { const T = L / v + SOFT, s = (x) => v * (x ** 3 / SOFT ** 2 - 0.5 * x ** 4 / SOFT ** 3); return q <= 0 ? 0 : q >= T ? L : q < SOFT ? s(q) : q > T - SOFT ? L - s(T - q) : v * (q - SOFT / 2); };
  let lo = 0, hi = L / v + SOFT; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (far(m) < b) lo = m; else hi = m; }
  const q0 = t + lo, T = 2 * one, rounds = Math.floor(q0 / T); let q = q0 - rounds * T; const back = q >= one; if (back) q -= one; const go = far(q), x = back ? a - go : go - b, left = q - (L / v + SOFT), w = left > 0 ? Math.min(1, left / ROUND) : 0, s = Math.max(0, Math.min(1, (w - 0.08) / 0.84)), sp = p.spin || 1;
  const c = p.curve || 1e-6, h = p.turn + c * x; return { u: p.u + (Math.cos(p.turn) - Math.cos(h)) / c, d: p.d + (Math.sin(h) - Math.sin(p.turn)) / c, turn: h + sp * ((back ? Math.PI : 0) + s * s * (3 - 2 * s) * Math.PI), v: left > 0 ? 0 : (far(q + 0.01) - far(q - 0.01)) / 0.02, way: rounds * 2 * L + (back ? L : 0) + go - b, round: left > 0 ? w : null };
}
/** For checking: how high somebody's feet are above the ground, and how far from a house. */
export const stands = (u, d, h) => ({ lift: h - ground(u, d), house: toHouse(u, d) });
