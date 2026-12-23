// The insides of the college shut from the street side: used only in the public version, where the insides are left out until the college agrees (scripts/publish-oss.mjs puts these calls in).
// The doors are MADE UP: in the pictures they stand open by day. Behind windows and openings it is simply dark, so that nobody looks into an empty shell.
import { INSIDE, BODY } from './aloysius.chapel.frame.js';
import { plan } from './aloysius.chapel.body.js';
import { XAVIER as X, J } from './aloysius.xavier.data.js';
import { side } from './aloysius.xavier.tools.js';

/** The chapel: wooden leaves in its three west doors, dark behind every window. */
export function shutChapel(k) {
  plan(k); const ZU = -BODY.front, I = INSIDE, WOOD = '#6a4a35';
  for (const [c, w, h] of I.doors) for (const q of [-1, 1]) { const x = q < 0 ? c - w / 2 : c + 0.01, b = w / 2 - 0.01; k.box('wood', x, 0, ZU - 0.32, b, h, 0.06, WOOD); for (const [y, t] of [[0.18, 0.8], [1.14, h - 1.75]]) k.box('wood', x + 0.1, y, ZU - 0.26, b - 0.2, t, 0.02, '#7d5a41'); k.box('metal', q < 0 ? c - 0.09 : c + 0.06, 1.02, ZU - 0.26, 0.03, 0.14, 0.04, '#8b7a4a'); }
  k.box('dark', -I.wall + 0.25, 0.02, -I.end, 2 * I.wall - 0.5, 8.6, I.end - I.west - 1.1, '#15171a'); k.box('dark', -I.face, 8.6, -I.end, 2 * I.face, 3.4, I.end - I.west - 1.1, '#15171a');
}
/** Xavier Block: a green grille in the main entrance, dark behind the openings; the balconies stay as deep as they are. */
export function shutXavier(k) {
  const L = side(k, [X.s[0], X.t[0]], [X.s[1], X.t[0]], J), deep = X.t[1] - X.t[0], y0 = X.floors[0] - J, h = X.floors[X.floors.length - 1] - J - y0 - 0.1, [, b0] = X.parts.balconies, D = X.balconyDepth;
  for (const [a, b, z] of [[0.35, X.parts.entrance[1], 0.45], [X.parts.entrance[1], b0 + 0.1, D + 0.45], [b0 + 0.1, L - 0.35, 0.45]]) k.box('dark', a, y0, -deep + 0.4, b - a, h, deep - 0.4 - z, '#17191b');
  const [x0, x1] = X.doors[0].x, top = X.doors[0].y[1]; for (let x = x0; x <= x1; x += 0.14) k.box('metal', x, 0, -0.24, 0.025, top, 0.03, '#3f6b4c'); for (const y of [0.06, top / 2, top - 0.1]) k.box('metal', x0, y, -0.25, x1 - x0, 0.045, 0.02, '#3f6b4c');
}
