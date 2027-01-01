// Light House Hill: where the photographer stood, what the lens saw and where things stand. Numbers only, for everything else in this folder.
// Read by eye from a postcard of the Basel Mission Press, Basel Mission Archives QC-30.012.0109, no date, photographer unknown, https://www.bmarchives.org/items/show/66637 . ESTIMATED, all of it.
// How: the tower still stands, so its place and its height (19 m from the foot of the pedestal, give or take 1) carry everything else. Its two visible faces look south and west (the tablet on today's west face is the one at the left of the picture), so the picture looks north-east.
// The horizon lies at the height where the top of the plinth is seen edge-on, 351 dots from the top: the lens stood as high as the top of the plinth. The angle of the lens cannot be read: 30 degrees across is taken (25 to 35 possible), which puts the photographer 47 m from the tower (37 to 55).
// The columns stand upright although the horizon lies far below the middle: the front of the camera was pushed up, the camera not tilted. u: metres to the right of the photographer, d: metres ahead, h: metres above the ground they stand on. x, y: dots of the archive's picture (768 x 512).
export const PHOTO = { x0: 205, x1: 570, y0: 11, y1: 512, cx: 387.6, horizon: 351, f: 680, eye: 1.5, heading: 38.5 * Math.PI / 180, /** metres east and north: the spot, estimated, within about ten metres */ e: -107.35, n: -473.7 };
/** Upright angle of view, degrees, breadth to height, and how far the front of the camera is pushed up, as a share of the height of the picture. */
export const FOV = 2 * Math.atan((PHOTO.y1 - PHOTO.y0) / 2 / PHOTO.f) * 180 / Math.PI, ASPECT = (PHOTO.x1 - PHOTO.x0) / (PHOTO.y1 - PHOTO.y0), SHIFT = (PHOTO.horizon - (PHOTO.y0 + PHOTO.y1) / 2) / (PHOTO.y1 - PHOTO.y0);
/** The light comes from behind, a little from the left, as in the afternoon: the left face of the pedestal and the gable are bright, shadows fall slightly to the right. */
export const SUN = { right: 5, up: 41 };

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, C = Math.cos(PHOTO.heading), S = Math.sin(PHOTO.heading);
/** From here to metres east and north, and back. */
export const world = (u, d) => [PHOTO.e + u * C + d * S, PHOTO.n - u * S + d * C], local = (e, n) => { e -= PHOTO.e; n -= PHOTO.n; return [e * C - n * S, e * S + n * C]; };
/** The axis of the tower: that of today's tower in our map. */
export const TOWER = local(-78, -437.1), /** its walls: one runs 48.5 degrees to the right of the way the lens looks (nearly east), the other square to it */ TURN = 48.5 * Math.PI / 180, /** the top of the plinth */ TOP = 1.5;
/** From metres along the walls, counted from the axis (a: east, b: north), to u and d, and back. */
export const wall = (a, b) => [TOWER[0] + a * Math.sin(TURN) - b * Math.cos(TURN), TOWER[1] + a * Math.cos(TURN) + b * Math.sin(TURN)], along = (u, d) => { u -= TOWER[0]; d -= TOWER[1]; return [u * Math.sin(TURN) + d * Math.cos(TURN), -u * Math.cos(TURN) + d * Math.sin(TURN)]; };
/** Where a point shows in the picture: [x, y]. And back: the dot x, y seen d metres ahead. */
export const dot = (u, d, h) => [PHOTO.cx + PHOTO.f * u / d, PHOTO.horizon - PHOTO.f * (h - PHOTO.eye) / d], at = (x, y, d) => [(x - PHOTO.cx) / PHOTO.f * d, d, PHOTO.eye + (PHOTO.horizon - y) / PHOTO.f * d];

// ---- sizes, metres; heights above the top of the plinth
export const PLINTH = { a0: -4.6, a1: 1.9, b0: -2.45, b1: 4.15, deep: 2.05, /** from here to the east corner the plaster is gone */ broken: -1.35, /** the square hole in the west face */ hole: [3.2, 3.82, -1.08, -0.5] };
export const PEDESTAL = { half: 1.7, base: 2.03, cornice: 1.97, top: 4.55, panel: { half: 1.2, h0: 0.98, h1: 3.04 }, tablet: { half: 0.54, h0: 1.48, h1: 2.68 } };
export const SHAFT = { r0: 1.32, r1: 1.12, h0: 5.0, h1: 15.7 }, HEAD = { floor: 16.4, half: 1.73, board: 16.92, rail: 17.5, eave: 2.19, eaves: 17.77, apex: 19.05 };
export const HOUSE = { a0: 5.3, a1: 10.6, b0: -0.9, b1: 5.75, wall: 3.9, ridge: 5.95 };
/** The ground inside the picture. Seen: it lies two metres lower before the plinth than where the house stands, a pale path crosses below the tower, a dark bank rises behind it. Its lie elsewhere is estimated. */
function close(u, d) {
  const k = ss(-7, 4.5, u), low = lerp(0, -0.55, ss(16, 40, d)), b0 = lerp(51, 47.4, k), b1 = lerp(61, 49.3, k), h = low + 0.78 * k * ss(42, 47.2, d); return lerp(h, 1.48, ss(b0, b1, d));
}
/** Washed out before the broken corner of the plinth, whose foot shows lower there than the rest. */
const hollow = (u, d) => { if (Math.hypot(u - 2, d - 44) > 9) return 0; const [a, b] = along(u, d); return -Math.max(0.3, Math.min(0.85, 0.56 + 0.17 * a)) * Math.exp(-(((a - 0.3) / 2.5) ** 4) - ((b + 2.9) / 1.6) ** 2); };
/** Metres above the sea in the town as it really is, roughly: the hill, its fall to the west, the low land, for what is seen far off. ESTIMATED. */
const SEA = -33;
/** The hill round about, above the photographer's ground. West and north it falls away. */
const hill = (e, n) => -25 * ss(-150, -345, e) - 6 * ss(-360, -640, e) - 15 * ss(-385, -215, n) * ss(-420, -330, e + 420 - 330) - 9 * ss(40, 260, e);
export const ground = (u, d) => { const r = Math.hypot(u, d - 25), [e, n] = world(u, d), rough = 0.035 * Math.sin(u * 0.71 + 1.3) * Math.sin(d * 0.53 + 0.4) + 0.02 * Math.sin(u * 1.9 + d * 1.3) + 0.012 * Math.sin(u * 3.7 - d * 2.9); return close(u, d) + hollow(u, d) + rough * (d > 50 && d < 58 ? 0.5 : 1) + hill(e, n) * ss(38, 90, r); };
export { SEA };

/** Outlines on the ground for feet. */
const inside = (q, a, b, m = 0) => a > q.a0 - m && a < q.a1 + m && b > q.b0 - m && b < q.b1 + m;
export const inHouse = (u, d, m = 0) => inside(HOUSE, ...along(u, d), m), inPlinth = (u, d, m = 0) => inside(PLINTH, ...along(u, d), m);
/** Where one may walk: round the photographer, up to the tower and the house. Metres left inside, below 0 outside. */
export const room = (u, d) => 34 - Math.hypot(u * 1.25, d - 26);
