// Models of the buildings of this place that need more than the general builder. The name of each function is the code_id of its building.
// Everything here is in metres from the building's own front: x along the front from left to right as you stand before it, y up, z towards you. No longitude and latitude.
//   k   draws: k.box(material, x, y, z, width, height, depth, colour) with x, y, z the lower left back corner; k.tube(material, points, radius, colour)
//   S   boards: word(S, k, x, y, z, width, height, 'TEXT', { bg, fg })
//   b   the building from place.json     h   height of its floor     P   plants
import { on, word, shop, tank } from '../../route/parts.js';
import { hexa } from '../../route/shape.js';

export function exampleshop(k, S, b, h) {
  const L = on(k, b.p[0], b.p[1], h), D = 9, H = b.gh, wall = '#e8dfca', wood = '#6b4a30';
  // back, sides, and a front with an open shop, a door and a pier between them
  k.box('plaster', 0, 0, -D, L, H, 0.23, wall); for (const x of [0, L - 0.23]) k.box('plaster', x, 0, -D, 0.23, H, D, wall);
  k.box('plaster', 0, 0, -0.23, 0.5, H, 0.23, wall); k.box('plaster', 7.6, 0, -0.23, 0.6, H, 0.23, wall); k.box('plaster', 9.4, 0, -0.23, L - 9.4, H, 0.23, wall); k.box('plaster', 0.5, 2.9, -0.23, 8.9, H - 2.9, 0.23, wall);
  k.box('conc', 0, -0.35, -D, L, 0.35, D + 1.1, '#9b958a'); shop(k, 0.5, 0, 7.1, 2.9, 'stores'); k.box('wood', 8.2, 0, -0.16, 1.2, 2.9, 0.06, wood);
  // tiled roof: two slopes that hang over by 0.6 m
  for (const [z0, z1] of [[0.6, -D / 2], [-D - 0.6, -D / 2]]) hexa(k, 'tile', [[-0.5, H - 0.15, z0], [L + 0.5, H - 0.15, z0], [L + 0.5, H + 1.4, z1], [-0.5, H + 1.4, z1]], [[-0.5, H - 0.03, z0], [L + 0.5, H - 0.03, z0], [L + 0.5, H + 1.52, z1], [-0.5, H + 1.52, z1]], '#a4553a');
  word(S, k, 0.9, 2.96, 0.03, 6.2, 0.56, 'EXAMPLE TEA', { word2: 'ಚಹಾ', bg: '#1f5f4a', fg: '#f3ead2' }); tank(k, L - 1.6, H + 0.4, -D + 1.6);
}
