// Sturrock Road: what a map file has no field for: paint and stains on the road, weeds, bollards, banners, vehicles that stood there. added.js puts it on top of place.json.
// Read from the Street View positions whose links stand in place.json (June 2025, looked at 2027-01-02). Placed by eye in s and r of line.js: ESTIMATED, about 0.5 m near the road. Boards carry general words, not the names that stand there.
import { toMetres } from '../../geo.js';
import { put } from '../anegundi1/street.js';
import { tools, finish } from '../pumpwell/dress.js';
import { landOf } from '../georgefernandeschurch/draw.js';
import RECORDS from '../../data/street/sturrockroad.json' with { type: 'json' };
import { place, ahead } from './line.js';

const DUST = '142,128,112', LEAF = '112,100,76';
const { L, car, board, line, dashes, silt } = tools({ place, ahead });
const EDGE = { w: 0.16, a: 0.95, c: 'rgba(222,220,210,.72)' };
const marks = [
  line(-4, 8, 168, EDGE), line(4, 10, 40, EDGE), line(4, 48, 166, EDGE), ...dashes(0, 66, 158), silt(-4.3, 4, 168, 0.5, LEAF), silt(4.3, 10, 166, 0.4, DUST),
  ['stain', L(-2, 10, 160), { w: 1 }], ['stain', L(2, 10, 160), { w: 1 }], ['patch', [...L(-2.6, 152, 181), ...L(0.4, 181, 152)], { c: 'rgba(150,144,134,.4)' }],
];
const vehicles = [['hatch', 57, 8, 78, '#e3e4e2'], ['hatch', 65.5, 5.6, 28, '#e3e4e2'], ['scooter', 43, 5.6, 100, 1], ['van', 33, 3, 180, '#d9a02c'], ['suv', 75, 17, 250, '#d9dbdb'], ['scooter', 158, 6.4, 96, 2], ['suv', 163, 17, 94, '#22262c'], ['hatch', 141, 36, 90, '#2f4a80'], ['hatch', 139, 42, 92, '#22262c'], ['hatch', 103, 20, 92, '#9da2a6']];
/* banners of colleges on walls and fences */
const boards = [[6.6, 9.4, -6.5, 0.9, 1.1, 'CHAMPIONS', '#dcd8cc', '#26407a'], [10.2, 13.6, -6.5, 0.9, 1, 'COLLEGE ADMISSIONS', '#26407a', '#f2f0e6'], [22.4, 24.6, -6.4, 1, 0.9, 'COLLEGE', '#e6e4dc', '#26407a'], [66.6, 68.4, 7.5, 1, 0.9, 'ADMISSIONS', '#e6e4dc', '#2f5fa8'], [109.4, 112.2, 6.75, 1.2, 0.9, 'COLLEGE', '#e6e4dc', '#5a3f8a'], [123.6, 125.8, 6.4, 1.2, 0.9, 'COLLEGE', '#dfe3ea', '#26407a']];
const green = [
  [L(-9, 6, 22), 3, 1.6, 0.8, ['broad', 'fine', 'vine']], [L(-10, 62, 80), 3, 1.4, 0.8, ['broad', 'fine']], [L(-12, 92, 104), 5, 1.2, 0.9, ['broad', 'fine', 'vine']], [L(-13, 112, 124), 6, 0.9, 1, ['broad', 'banana', 'fine']], [L(-8.2, 149, 167), 1.6, 1.8, 0.6, ['broad', 'fine']], [L(-26, 60, 130), 16, 0.8, 1.4, ['broad', 'fine', 'banana']],
  [L(9.6, 64, 70), 1.6, 2, 0.6, ['broad', 'vine']], [L(8.2, 78, 84), 1.4, 2.2, 0.55, ['broad', 'flower', 'fine']], [L(11, 131, 137), 4, 1.6, 0.9, ['broad', 'fine']], [L(13, 146, 160), 3, 1.2, 0.8, ['broad', 'fine', 'flower']], [L(6.9, 167, 169), 0.8, 4, 0.36], [L(-6.4, 20, 60), 0.2, 0.8, 0.2], [L(6.9, 90, 130), 0.2, 0.7, 0.2],
];
export const withStreet = (P) => {
  P.lands = [landOf(P.roads.flatMap((R) => R.pts), [168, -1120, 400, -832], 8, 30)]; // level with the road: what lies behind the houses was not seen
  for (const R of P.roads) { Object.assign(R, { flatL: 10, flatR: 10, blend: 20 }); for (const f of Object.values(R.foot || {})) Object.assign(f, { painted: true, block: 0.5, look: 'flag', tint: '#c48468' }); }
  put(P, { seed: 11700, records: RECORDS, marks, standing: vehicles.map(car), boards: boards.map(board), green });
  for (const r of RECORDS) if (r.item === 'bollard') { const [e, n] = toMetres(r.lon, r.lat); P.bollards.push({ e, n, h: r.height_m, w: r.width_m }); }
  return finish(P);
};
