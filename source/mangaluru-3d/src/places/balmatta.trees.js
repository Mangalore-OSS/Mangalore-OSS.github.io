// The trees along Balmatta Road from Jyoti Circle to Collector's Gate Circle, one record each: what it is told by, height, crown, picture and its date. Read from the notes of the survey (survey/balmatta), not from the pictures themselves.
// `kind` is only the group it is drawn from. `species` stands where a note names a kind; else it is empty and `needs` says what a better picture would have to show. Never fill it by guess. Heights are estimated unless the note gives one; places are good to 2 m near the camera, 5 m further off.
import { SHAPES } from './jyoti.trees.js';
import { at, by } from './balmatta.line.js';
const pano = (id, h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&heading=${h}`;
const L1 = [pano('eKWU_7ryKS4XuVgc0d8nNg', 75), '2025-06'], L2 = [pano('wBT6e8kcWX3AEhxRpSqdYQ', 75), '2025-05'], L3 = [pano('5Ea9Ag1zj3udYyXrnf_6-A', 75), '2025-05'], C = (h) => [pano('xt-jcOdXjn0i8fpHZtpTVQ', h), '2025-05'];
/** The broad tree over the juice shop: flat wide crown over the forecourt, first branches about 3.4 m up so that people stand under it. */
SHAPES.bmjuice = { r: 0.46, fork: 3.3, leaf: 'banyan', size: 1.45, density: 3.6, twigs: 10, tone: 1.02, bark: '#a39684', crown: [[0, 9.4, 0.4, 4.2, 2.6], [4, 8, 1.4, 3.6, 2.2], [-4, 7.9, 0.4, 3.6, 2.2], [1.6, 7.2, -3.4, 3.2, 2], [-1.8, 7.4, 3.6, 3.3, 2], [5.4, 6.4, -1.4, 2.4, 1.5], [-5.2, 6.3, -1.8, 2.4, 1.5]] };
/** The big round dark trees over the road to Kankanadi and over the small road south: one closed dome on a bare trunk, nothing below 4.5 m. */
SHAPES.bmdome = { r: 0.5, fork: 4.8, leaf: 'broad', size: 1.35, density: 3.7, twigs: 10, tone: 0.76, bark: '#7f6f5e', crown: [[0, 11.4, 0, 4.4, 2.8], [3.6, 9.6, 1.2, 3.8, 2.7], [-3.6, 9.5, -1, 3.8, 2.7], [0.8, 8.8, -3.8, 3.5, 2.4], [-0.8, 9, 3.8, 3.5, 2.4], [4.6, 7.6, -2.4, 2.6, 1.7], [-4.7, 7.5, 2.4, 2.6, 1.7]] };
/** Dense dark tree hanging over the footpath north of the road. */
SHAPES.bmover = { r: 0.34, fork: 3.4, leaf: 'broad', size: 1.15, density: 4.4, twigs: 9, tone: 0.7, bark: '#7d6c59', crown: [[0, 8.2, 0, 3.6, 2.4], [2.6, 6.9, -1, 3, 2.1], [-2.8, 6.8, 0.2, 3, 2.1], [0.4, 6.1, -2.7, 2.7, 1.8], [-0.4, 6.4, 2.6, 2.8, 1.9]] };
let q = 0; const open = (seen) => seen;
/** H height to the top, W radius of the crown, both in metres. */
const tree = (p, draw, H, W, [link, seen_on], note, needs, basis = 'seen', species) => { q++; const id = `bm-t${q}`; return { id, e: p[0], n: p[1], s: 1, basis, ...draw, H, W, link, seen_on, needs, map: { ...(species || {}), height_m: H, crown_radius_m: W, basis_height: 'estimated', basis_position: 'estimated', seen: basis === 'seen' ? 'yes' : 'no', note } }; };
const LEAVES = 'leaves, bark and fruit from near', COCO = { species: 'Cocos nucifera', basis_species: 'seen' }, dome = (s2, h) => ({ kind: 'broad', shape: 'bmdome', s2, h }), palm = (l) => ({ kind: 'palm', palm: 'coconut', lean: l });
export const TREES = [
  tree(by(528.4, 13.7), { kind: 'fine', s: 0.42 }, 4.6, 2, L1, 'small tree with light green leaves in the south footpath, about 14 m before the camera', LEAVES),
  tree(by(546, -31), palm([0.6, -0.4]), 11, 3.4, L1, 'one of three coconut palms behind the grey two-storey shop house', '', 'seen', COCO), tree(by(551.4, -34), palm([-0.5, 0.3]), 12, 3.4, L1, 'one of three coconut palms behind the grey two-storey shop house', '', 'seen', COCO), tree(by(557, -30.4), palm([0.9, 0.2]), 10.4, 3.4, L1, 'one of three coconut palms behind the grey two-storey shop house', '', 'seen', COCO),
  tree(by(566, -27.4), { kind: 'banyan', shape: 'bmdome', s2: 0.86 }, 12, 6.4, L1, 'one large round dense tree, about 12 m high, north of the road behind the shop house', LEAVES),
  tree(by(634.6, -12.6), { kind: 'broad', shape: 'bmover' }, 10.4, 5.2, L2, 'dense dark green tree over the north footpath, 45 m before the camera', LEAVES),
  tree(by(628.3, 13.7), { kind: 'broad', s: 0.72 }, 8, 4.4, L2, 'spreading tree about 8 m high in the south footpath before the shops, 40 m from the camera', LEAVES),
  tree(by(652.6, -11.3), { kind: 'banyan', shape: 'bmjuice' }, 12, 7.4, L3, 'broad tree with large heart-shaped leaves over the juice shop', 'the tip of a leaf: a long drawn tip would say Ficus religiosa; the note only says large and heart-shaped'),
  tree(by(704.6, 30), palm([0.7, 0.5]), 10.6, 3.4, L3, 'one of the palms between the low house with many boards and the second petrol station; how many: open', 'stem and crown from near'), tree(by(728.4, 31), palm([-0.6, 0.3]), 11.4, 3.4, L3, 'one of the palms by the second petrol station; how many: open', 'stem and crown from near'),
  // over the small road south of the circle: "a closed roof of two or three big dark trees, about 14 m high"
  tree(at('south', 45, 4.9), dome(0.98), 14, 7.2, C(190), 'one of two or three big dark trees that close a roof over the small road', LEAVES), tree(at('south', 41, -5.2), dome(1), 14, 7.4, C(190), 'one of two or three big dark trees that close a roof over the small road', LEAVES), tree(at('south', 60, -4.8), dome(0.9), 13, 6.6, C(190), 'third of two or three big dark trees over the small road', LEAVES, 'estimated'),
  // Balmatta Road to Kankanadi "goes on under big round dark green trees": how many and where exactly is estimated
  ...[[37, 12.2, 0.95], [54, 12.4, 1.02], [72, 12.6, 0.94], [92, 12.4, 1], [45, -10.6, 0.92], [63, -10.8, 1], [82, -11, 0.96], [102, -11, 0.9]].map(([s, d, z], i) => tree(at('kankanadi', s, d), dome(z), +(14 * z).toFixed(1), +(7.2 * z).toFixed(1), C(100), 'one of the big round dark green trees over the road to Kankanadi; number and places estimated', LEAVES, i < 2 || i === 4 ? 'seen' : 'estimated')),
  // slope beside the road to Kadri: "coconut palms and tall trees"
  ...[[30, -11.4, [0.8, -0.6], 11.4], [41, -13.6, [-0.4, 0.5], 12.6], [56, -11.8, [0.7, 0.4], 10.8]].map(([s, d, l, H]) => tree(at('kadri', s, d), palm(l), H, 3.4, C(10), 'one of the coconut palms on the slope north of the road to Kadri; how many: open', '', 'seen', COCO)),
  ...[[36, -17, 1.2, 'tall'], [49, -18.6, 1.1, 'banyan'], [66, -15, 1.15, 'tall'], [84, -14, 1.2, 'banyan'], [100, -15.6, 1.1, 'tall']].map(([s, d, z, kind], i) => tree(at('kadri', s, d), { kind, s: z }, 15, 6.4, C(10), 'one of the tall trees on the slope north of the road to Kadri; number and places estimated', LEAVES, i < 2 ? 'seen' : 'estimated')),
]; void open;
