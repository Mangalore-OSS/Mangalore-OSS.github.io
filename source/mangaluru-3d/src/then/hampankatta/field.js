// Where the photographer stood and what the lens saw: numbers only, for everything else in this folder.
// Read by eye from Basel Mission Archives QC-30.007.0061 and QC-30.019.0050, photographer unknown, between 1901 and 1920, https://www.bmarchives.org/items/show/66977 . ESTIMATED, all of it.
// How: 13 people from head to foot, taken as 1.5 to 1.7 m tall, give the height of the lens above the ground (1.3 m fits best, 1.2 to 1.5 m possible) and the line where the ground ends (301 of 465 dots from the top).
// The angle of the lens cannot be read from the picture. 50 degrees across is taken: with it the thatched house is 6 m broad, doors and eaves have the size of a man, and the palms are 18 to 21 m high.
// u: metres to the right of the photographer, d: metres ahead of them, h: metres above the ground they stand on. x, y: dots in the picture without its paper margin, from the top left.
export const PHOTO = { w: 662, h: 465, f: 710, horizon: 301, eye: 1.35, heading: 294 * Math.PI / 180 };
/** The lens looks up a little: the horizon lies below the middle. */
export const PITCH = Math.atan((PHOTO.horizon - PHOTO.h / 2) / PHOTO.f), /** upright angle of view, degrees */ FOV = 2 * Math.atan(PHOTO.h / 2 / PHOTO.f) * 180 / Math.PI;
/** Where the light comes from: the shadow of a big tree behind the photographer runs 13 degrees to the right of the middle, those of the people 20 to 30. Its height from the length of the people's shadows, 35 to 40 degrees. */
export const SUN = { right: 17, up: 37 }; // the way the shadows fall, degrees to the right of the middle; how high it stands

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The square: trodden earth, a little higher to the right than to the left (the people on the left stand lower in the picture than those on the right), hardly uneven. */
export const ground = (u, d) => 0.02 * Math.max(-16, Math.min(14, u)) + 0.022 * Math.sin(u * 0.83 + 1.1) * Math.sin(d * 0.61 + 0.4) + 0.012 * Math.sin(u * 2.3 + d * 1.7) + 0.05 * ss(24, 34, d) * ss(-6, 0, u);

const slope = (y) => Math.tan(PITCH + Math.atan((PHOTO.h / 2 - y) / PHOTO.f)), bend = (y) => { const v = (PHOTO.h / 2 - y) / PHOTO.f; return Math.cos(PITCH) - v * Math.sin(PITCH); };
/** A dot of the picture, seen d metres ahead: [u, d, h]. */
export const at = (x, y, d) => [(x - PHOTO.w / 2) / PHOTO.f / bend(y) * d, d, PHOTO.eye + d * slope(y)];
/** A dot where something stands on the ground: [u, d, h]. */
export const foot = (x, y) => { let d = 12; for (let i = 0; i < 30; i++) { const [u, , ] = at(x, y, d); d = (ground(u, d) - PHOTO.eye) / slope(y); } return [at(x, y, d)[0], d, ground(at(x, y, d)[0], d)]; };
/** Where a point shows in the picture: [x, y]. For checking. */
export const dot = (u, d, h) => { const a = Math.atan2(h - PHOTO.eye, d) - PITCH, y = PHOTO.h / 2 - Math.tan(a) * PHOTO.f; return [PHOTO.w / 2 + u / d * bend(y) * PHOTO.f, y]; };

const C = Math.cos(PHOTO.heading), S = Math.sin(PHOTO.heading);
/** From here to metres east and north of the photographer, and back. */
export const world = (u, d) => [u * C + d * S, -u * S + d * C], local = (e, n) => [e * C - n * S, e * S + n * C];

/** The big tree behind the photographer: its shadow parts at 2.3 m to the right and 9.1 m ahead. With the first fork 9 m up it stood here. */
export const TREE = (() => { const a = SUN.right * Math.PI / 180, l = 9 / Math.tan(SUN.up * Math.PI / 180); return [2.3 - Math.sin(a) * l, 9.1 - Math.cos(a) * l]; })();

/** The houses as outlines on the ground, [[u, d] ...]: for the walls that stop feet, and so that nobody stands in one. The street to the bazaar runs along the left of h2, h1 and h0, 34 degrees to the left of the middle. */
const A = [-0.567, 0.824], B = [0.824, 0.567], P0 = [-3.35, 20], box = (o, a, b, x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([p, q]) => [o[0] + a[0] * p + b[0] * q, o[1] + a[1] * p + b[1] * q]);
export const AXES = { A, B, P0 };
export const HOUSES = {
  thatch: [[-2.15, 18.35], [4.15, 18.05], [4.35, 22.6], [-3.7, 22.6]],
  right: [[5.05, 16.95], [8.6, 17.9], [15.4, 19.9], [15.4, 25.4], [5.05, 24.6]],
  h2: box(P0, A, B, 0.35, 3.9, 0.35, 4.3), h1: box([-7.74, 27], [-0.522, 0.853], [0.853, 0.522], 0.2, 9, 0.3, 4.2), h0: box([-17.2, 38], [1, 0], [-0.3, 0.954], 0, 3.7, 0, 9),
};
export const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Metres to the nearest house, 0 inside one. */
export const toHouse = (u, d) => { let m = 1e9; for (const p of Object.values(HOUSES)) { if (inside(p, u, d)) return 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], x = p[i][0] - ax, y = p[i][1] - ay, t = Math.max(0, Math.min(1, ((u - ax) * x + (d - ay) * y) / (x * x + y * y))); m = Math.min(m, Math.hypot(u - ax - x * t, d - ay - y * t)); } } return m; };
/** Where one may walk: a few steps round the photographer's place, up to the houses. Metres left inside, below 0 outside. */
export const room = (u, d) => { const x = Math.max(Math.abs(u + 0.5) - 8.5, 0), y = d > 6 ? Math.max(d - 11, 0) : Math.max(1 - d, 0); return 5.5 - Math.hypot(x, y); };
