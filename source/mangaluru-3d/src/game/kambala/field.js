// The Kambala ground as the memory shows it: numbers only, for the ground, the race and the crowd.
// INVENTED PLAY, drawn after films of 2007 to 2011 (docs/KAMBALA.md). Never part of the real street and never in the dataset.
// u = metres northwards along the track from the finish, v = metres to the west of a straight line just behind the railing of Kadri Kambala Road.
const O = [511.03 + 0.0642172 * 62, 678.96 - 0.9979359 * 62], D = [-0.0642172, 0.9979359], W = [-0.9979359, -0.0642172];

export const at = (u, v) => [O[0] + D[0] * u + W[0] * v, O[1] + D[1] * u + W[1] * v];
export const uv = (e, n) => { const x = e - O[0], y = n - O[1]; return [x * D[0] + y * D[1], x * W[0] + y * W[1]]; };
/** Turn about the upright axis so that x of a drawing runs north along the track and z towards the road. */
export const YAW = Math.atan2(D[1], D[0]);

/** What the memory lays over today's meadow and flats: u from, u to, v from, v to. Up to `palms` nothing of today is left; beyond it the palms and bushes that stand there now stay, as they stood there then. */
export const BOX = { u0: 0, u1: 134, v0: 0, v1: 57, palms: 38.6 };
/** The flooded field inside its banks. */
export const POND = { u0: 13, u1: 111, v0: 3.4, v1: 36.5 };
/** Height of the water, metres in the scene. The road beside it lies at about -11. */
export const WATER = -11.95;
/** Two lanes, each between two rows of matting, with a strip of water between them. */
export const LANES = [{ v: 10.8, w: 5 }, { v: 17.9, w: 5 }];
export const ROWS = LANES.flatMap((l) => [l.v - l.w / 2, l.v + l.w / 2]);
export const START = 108, FINISH = 9;
/** From here up the lanes leave the water: a ramp of trodden mud to the finish. */
export const RAMP = { from: 21, to: 5, v0: 7.4, v1: 21.4 };
/** Where one stands and watches: a thin free line between the railing and the crowd. */
export const LINE = { u0: 36, u1: 78, v0: -1.62, v1: -0.1 };
/** The real railing slants a little against the track: its v at some u, as in src/places/kadrikambala/place.json. The free line (v0, v1 above) and everybody on the road are counted from it. */
const RAIL = [[13.88, -5.33], [29.96, -3.05], [50.05, -1.17], [70.12, -0.11], [87.33, 0.18]];
export function edge(u) { let i = 1; while (i < RAIL.length - 1 && u > RAIL[i][0]) i++; const [a, b] = RAIL[i - 1], [c, d] = RAIL[i], t = Math.max(0, Math.min(1, (u - a) / (c - a))); return b + (d - b) * t; }
/** Heading (0 north, clockwise) from one place towards another, both as u, v. */
export const face = (u, v, tu, tv) => { const a = at(u, v), b = at(tu, tv); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
/** The way the race runs: southwards along the track. */
export const SOUTH = Math.atan2(-D[0], -D[1]);
