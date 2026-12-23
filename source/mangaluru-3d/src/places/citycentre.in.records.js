// Records for the open dataset: the inside of the City Centre mall, floors, rooms and ways between them. Shapes: docs/PLACE-FORMAT.md, "A building with its inside". What is measured and what is estimated: citycentre.in.data.js.
import { world, SLAB, HALL, RING, FOOD, W0, E0, DOWN, PORCH } from './citycentre.in.data.js';
import { LEVELS, level } from './citycentre.levels.js';
import { WAYS } from './citycentre.ways.js';

const A = 'ksr', building = 'citycentre', r2 = (v) => Math.round(v * 100) / 100, only = (...k) => ['ONLY', ...k];
export const WALK = 'zOS2HAnHq4k', SPHERES = { E: 'CIHM0ogKEICAgICM27yLlwE', A: 'CIHM0ogKEICAgICCkuPezwE', B: 'CIHM0ogKEICAgIDErPTaDA', C: 'CIHM0ogKEICAgIDUwOa92QE', H: 'CIHM0ogKEICAgICUkv3n-AE', O: 'CIHM0ogKEICAgICUiYGahQE', F: 'CIHM0ogKEICAgICCkuOdpwE' };
const { E, B, C, H, O, F } = SPHERES, box = (x, u) => [[x[0], u[0]], [x[1], u[0]], [x[1], u[1]], [x[0], u[1]]].map(([a, b]) => world(a, b).map(r2)), ring = (r) => Array.from({ length: 24 }, (_, i) => world(RING.x + Math.sin(i / 24 * 6.28319) * r, RING.u + Math.cos(i / 24 * 6.28319) * r).map(r2));
const room = (code_id, name, floor, P, use, note, src, o = {}) => [A, P, { code_id, name, building, floor, clear_m: level(floor).clear, use, seen: 'yes', note, src, ...o }];
const hall = [[HALL[0][0], HALL[2][0]], [HALL[0][1], HALL[1][1]]], est = 'depth behind the front estimated';
export const RECORDS = {
  FLOORS: LEVELS.map((l) => [A, box(SLAB.x, SLAB.u), { code_id: `${building}.${l.id}`, building, level_m: l.y, clear_m: l.clear, seen: l.seen, note: `${l.basis}. The ring is the part that is drawn (halls, walks, shop fronts), not the whole floor`, src: only(WALK, ...({ f0: [E], f1: [B, H], f2: [C] }[l.id] || [])) }]),
  ROOMS: [
    room('citycentre.f0.entrance', 'Steps, landing and doors under the canopy', 'f0', box(PORCH.x, [PORCH.low[0], PORCH.door]), 'entrance', 'nine risers in two flights counted; depth of steps and landing estimated', only(WALK, O)),
    room('citycentre.f0.entrancehall', 'Entrance hall, open through four storeys', 'f0', box(...hall), 'hall', `opening measured from the first floor to 0.6 m; ${est}`, only(H, WALK)),
    room('citycentre.f0.roundhall', 'Round hall', 'f0', ring(RING.r), 'hall', `radius 5.0 m to 0.3 m, floor pattern and shop fronts round it measured; ${est}: Google puts the photo sphere 4.6 m further in`, only(E, SPHERES.A, C, WALK)),
    room('citycentre.f0.westwell', 'Well with escalators between the halls', 'f0', box([W0[0], W0[1]], [W0[2], W0[3]]), 'escalators', `order proven by the walk; length estimated; ${est}`, only(WALK, SPHERES.A)),
    room('citycentre.f0.eastwell', 'Well with escalators behind the round hall', 'f0', box([E0[0], E0[1]], [E0[2], E0[3]]), 'escalators', `order proven by the walk; length estimated; ${est}`, only(WALK, B, E)),
    room('citycentre.f0.waydown', 'Glass box over the escalators down to the basement shop', 'f0', box(DOWN.x, DOWN.u), 'way down', 'head of the escalators seen, basement not built; drawn 1.3 m shorter than measured', only(E, WALK)),
    room('citycentre.f4.foodcourt', 'Food court', 'f4', box(FOOD.x, FOOD.u), 'food court', 'floor by the listing of a tenant and by the walk; width, tables and pillars measured; side of the ring likely, length estimated; tenants change', only(F, WALK)),
    room('citycentre.f4.lobby', 'Lobby before the cinema', 'f4', box([21.5, 38.8], [8.5, 26]), 'lobby', 'seen in the walk; the cinema itself is not drawn; which wall its door is in is estimated', only(WALK)),
  ],
  WAYS: WAYS.map((w) => [A, w, w.id === 'citycentre.steps' ? only(WALK, O) : w.shut ? only(E) : only(WALK, B)]),
  /** Never seen, so not drawn or drawn plain. */
  UNSEEN: ['insides of all shops (a shallow lit room with plain goods stands for each)', 'the far north corner behind the second well (cut off with a slanting front in this model, because the hillside stands there)', 'basement and lower ground floor', 'cinema, play zone, car park, lifts, toilets, service rooms, emergency stairs', 'the wings beyond the end wall east of the second well', 'west ends of the second, third and fourth floor over the entrance', 'kitchens of the food court'],
};
const sphere = (k, at, title, posted) => ({ kind: 'photo', at, title: `City Centre mall, photo sphere ${k}: ${title}`, by: 'visitor, Google Maps', link: `https://www.google.com/maps/@?api=1&map_action=pano&pano=${SPHERES[k]}`, ...(posted ? { posted } : {}), looked: '2026-12-23' });
export const SOURCE = { newer: [
  { kind: 'video', at: 'City Centre mall, inside: from the street through the entrance and round all floors; order of the halls, light, names of shops', title: 'City Centre Mall Mangalore | Walking and Exploring the Popular Shopping Hub', by: 'WALK IN CITY', link: `https://www.youtube.com/watch?v=${WALK}`, posted: '2025-10-10', looked: '2026-12-23', times: ['0:45-1:14', '1:14-2:05', '2:12-2:56', '3:00-4:24', '4:30-6:20', '11:08', '15:00-17:26'] },
  sphere('E', 'round hall, ground floor: plan, floor pattern', 'round hall from the ground'), sphere('A', 'round hall, ground floor', 'round hall, toward the entrance', '2020-08'), sphere('B', 'ring on the first floor', 'first floor'), sphere('C', 'ring on the second floor: heights of the storeys', 'second floor'), sphere('H', 'entrance hall from the first floor', 'entrance hall', '2019-07'), sphere('O', 'steps and doors', 'entrance', '2019-07'), sphere('F', 'food court', 'food court'),
] };
