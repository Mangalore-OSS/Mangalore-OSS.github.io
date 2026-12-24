// The trees that stand singly along the road between Hampankatta and the clock tower, one record each: what it is, how sure, height, crown, what it is told by, picture and its date.
// Read from the notes of the survey (survey/statebank/s4, s6, s15), not from the pictures themselves. `species` stands only where a note names the kind; else it is empty and `needs` says what a picture would have to show.
// Heights and crown widths are estimated against houses and lamps, places by the sight lines, good to about 3 m.
import { SHAPES } from './jyoti.trees.js';

const pano = (id, h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&heading=${h}`;
const J5 = pano('AcmmqH5DabML5geb8fsKAA', 130), J9 = pano('ONKcHByL2_US85RVYo2QZA', 130), J14 = pano('r7andWloSKlpG2X9cngkJA', 215), J16 = pano('uSRnZuNnkH5UQSuAuDFMZg', 120), J19 = pano('QBRtRdLv0phnuoCu9zZJlQ', 195), W2 = pano('XzZav8lR-0jyW-RizDjMlA', 160), E7 = pano('iCcDZnR_SNWHUHxXMjMXEg', 130), E9 = pano('sgMqmKngECemzOoUSUKUCA', 310), M1 = pano('BWlKLFV5pIh3bdoV8TGk3w', 100), J12 = pano('BfYKGifjkMrOgEajIrEwiA', 300), J13 = pano('noxJQVkH60q5jZwr96ahlA', 120);
/** Fine-leaved tree whose three to five pale trunks lean apart; crown hangs down to 3.5 m (J9, heading 130). */
SHAPES.ctfine = { r: 0.2, fork: 3, leaf: 'fine', size: 1.7, density: 3.6, twigs: 9, tone: 0.82, bark: '#a89a86', crown: [[0.6, 11, 0.4, 3.6, 2.2], [3.4, 9.4, 1.8, 3.1, 2], [-3.2, 9, -1.6, 3.2, 2.1], [1.2, 7.4, -3.4, 2.9, 1.9], [-1.2, 7, 3.2, 3, 2], [4.4, 6, -1.4, 2.6, 1.9], [-4.4, 5.8, 1.4, 2.7, 1.9], [-2.6, 5.4, -3.4, 2.4, 1.6], [2.2, 5.2, 3.4, 2.4, 1.6]] };
/** Wide dense dome of plain broad leaves, uneven outline, leaves down to 3 m (J16, heading 120; J5, heading 130; J14, heading 215). Drawn with the larger leaf picture: the small one closes to a clipped hedge from 30 m on. */
SHAPES.ctdome = { r: 0.36, fork: 2.9, leaf: 'banyan', size: 1.25, density: 2.5, twigs: 7, tone: 0.72, bark: '#7d6c59', crown: [[0.4, 10.4, 0.2, 3.1, 2.4], [-2.2, 9, 1.4, 2.8, 2.2], [2.9, 8, -0.9, 2.7, 2.2], [-3.6, 6.4, -0.9, 2.5, 2], [3.4, 5.6, 1.7, 2.5, 2], [0.4, 7, -3.4, 2.7, 2.3], [-0.9, 6.2, 3.6, 2.6, 2.1], [0, 6.2, 0, 2.8, 2.4], [-1.8, 4.7, -2.8, 2, 1.4]] };
/** Low dense tree along the fence of Maidan Road: 6 to 7 m high, leaves down to 2.5 m (M1, heading 100). */
SHAPES.ctlow = { r: 0.17, fork: 2.1, leaf: 'banyan', size: 1, density: 2.8, twigs: 7, tone: 0.72, bark: '#75685a', crown: [[0, 5.2, 0, 2.7, 1.6], [2, 4.5, 0.9, 2.3, 1.5], [-2, 4.6, -0.9, 2.3, 1.5], [0.4, 4, -2, 2.1, 1.3], [-0.5, 4.1, 2, 2.1, 1.3]] };
/** Leafy street tree of about 6 m (E9, heading 310). */
SHAPES.ctsmall = { r: 0.12, fork: 2.2, leaf: 'broad', size: 0.95, density: 3.2, twigs: 7, tone: 0.95, bark: '#84786a', crown: [[0, 4.7, 0, 1.9, 1.4], [1.3, 4, 0.6, 1.6, 1.1], [-1.2, 3.9, -0.6, 1.6, 1.1]] };

let nr = 0; const tree = (e, n, draw, H, W, link, note, o = {}) => ({ id: `ct-t${++nr}`, e, n, s: +(W / 6.5).toFixed(2), basis: 'seen', kind: 'broad', ...draw, H, W, link, seen_on: '2025-05', needs: o.species ? undefined : o.needs || 'leaves and bark from near', map: { ...(o.species ? { species: o.species, basis_species: o.sure === 'seen' ? 'seen' : 'estimated' } : {}), height_m: H, crown_radius_m: W, basis_height: 'estimated', basis_position: 'estimated', seen: 'yes', note } });
const mast = (e, n, H, W, link, note, sure = 'seen') => tree(e, n, { plant: 'mast' }, H, W, link, note, { species: 'Monoon longifolium', sure });
const shape = (shape, s2 = 1) => ({ shape, s2 });
export const TREES = [
  // pointed columns of hanging leaves at the corner of Gandhi Park and behind its fence
  mast(-537.1, -1189, 13, 2, J19, 'mast tree left of the corner, wide layered column of hanging leaves (J19, heading 195)'), mast(-550.3, -1177.8, 13, 1.75, J19, 'one of three mast trees grown together at the corner of the park (J19, heading 195)'), mast(-552.2, -1177.4, 14, 1.75, J19, 'one of three mast trees grown together at the corner of the park (J19, heading 195)'), mast(-554, -1178, 15, 2, J19, 'the highest of three mast trees grown together at the corner of the park (J19, heading 195)'), mast(-582.6, -1199.6, 14, 3, W2, 'one big mast tree behind the fence, about 6 m wide (W2, heading 160)', 'likely'),
  // painted wall of the college
  ...[[-459.4, -1091], [-464.9, -1099.7], [-469.9, -1108.7], [-475.1, -1118.4]] /* behind the wall, as the line says; before, the trunks stood on the footpath */.map(([e, n], i) => tree(e, n, shape('ctfine', [1, 1.05, 0.96, 1.02][i]), 13, 6, J9, 'one of the fine-leaved trees behind the painted wall whose crowns touch and hang over the footpath; pale trunks lean apart (J9, heading 130); how many there are is estimated')),
  tree(-451.4, -1077.6, { kind: 'rain', plant: 'rain' }, 13.5, 7, J9, 'wide thin crown of fine leaves over the wall (J9, heading 130); drawn like a rain tree, the kind is not settled'), tree(-434.6, -1062.6, shape('ctdome', 0.8), 10.4, 5.6, J5, 'dense tree in the yard behind the gate (J5, heading 130)'),
  tree(-483.6, -1130.2, shape('ctdome', 0.72), 9.4, 5, J14, 'dense trees about 10 m high left of the crossing (J14, heading 215)'), tree(-489.6, -1144, shape('ctdome', 0.66), 8.6, 4.6, J14, 'dense trees about 10 m high left of the crossing (J14, heading 215)'),
  tree(-487.2, -1138.6, { plant: 'copperpod' }, 8.5, 3.2, J13, 'tree with yellow flowers at 143 degrees (J13, heading 120); drawn like a copperpod, the kind is not settled', { needs: 'leaves and pods from near: copperpod or another tree with yellow flowers' }),
  // yard of the public hall
  tree(-490.1, -1171, shape('ctdome', 1.18), 15, 9, J16, 'dense dome right of the mouth of the yard, about 18 m wide (J16, heading 120)'), tree(-478, -1184, shape('ctdome', 1.1), 14, 7, J16, 'dark trees behind the dome (J16, heading 120)'),
  // behind the fence of Maidan Road
  ...[[-498.8, -1184.6], [-500.4, -1191.6], [-502, -1198.8], [-503, -1206], [-505.6, -1213.4], [-510, -1232]].map(([e, n], i) => tree(e, n, shape('ctlow', [1, 1.08, 0.94, 1.1, 1, 1.05][i]), 6.8, 4.4, M1, 'low dense tree behind the fence, leaves down to about 2.5 m, one of a closed row (M1, heading 100); how many there are is estimated')),
  // by the white house of three storeys behind the first painted wall
  ...[[-366, -979], [-376.6, -989.6], [-388.6, -1000.6], [-399.6, -1011.4], [-411, -1023.4]].map(([e, n], i) => tree(e, n, i % 2 ? shape('ctdome', 0.92) : { kind: 'rain', plant: 'rain' }, [14, 12, 14, 12.5, 13][i], [7.6, 6.4, 8, 6.4, 7.2][i], E7, 'one of a group of wide dark trees with flat crowns behind the wall (E7, heading 130)')),
  // behind and between the houses on the north-west side
  tree(-428.8, -975.4, shape('ctsmall'), 6, 3, E9, 'leafy tree of about 6 m on the footpath in the gap beside the two shops (E9, heading 310)', { at: 'seen' }), tree(-480.6, -1026.6, shape('ctsmall', 1.25), 7.6, 3.6, pano('l82k8LinIIUTC2sgxuFMug', 290), 'tree in the yard between two houses (J3, heading 290)'), ...[[-532.4, -1090.6, 1.02], [-543.6, -1092.4, 1.12]].map(([e, n, q]) => tree(e, n, shape('ctdome', q), +(13.2 * q).toFixed(1), +(6.7 * q).toFixed(1), J12, 'dark tree of 12 to 14 m behind the old houses and the burnt ruin (J14, heading 300; J12, heading 300); how many there are is estimated')),
];
/** Inside Gandhi Park nothing was seen one by one: estimated. */
export const INNER = [[-566, -1198, 'broad', 1.1], [-560, -1212, 'rain', 1.2], [-574, -1208, 'broad', 1], [-568, -1226, 'rain', 1.2], [-553, -1228, 'broad', 1.1], [-586, -1222, 'broad', 1.1]].map(([e, n, kind, s]) => ({ e, n, kind, s, basis: 'estimated' }));
