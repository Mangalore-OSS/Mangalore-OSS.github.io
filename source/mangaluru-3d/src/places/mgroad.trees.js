// The trees of MG Road one by one, with what was seen of each. Read from Street View of May 2025 on 24 Dec 2026 (sight lines: survey/mgroad/s1-rows.jsonl and s2-lalbagh.jsonl).
// [e, n, sort, metres to the top, width of the crown, how sure ('certain', 'probable' or '' = the kind is open), what told it, picture, direction looked in, {more}]
// Places were judged by eye to about 5 m; where a second sight line crosses, `at: 'measured'`. An open kind stays without a species: a wrong name is worse than none.
import { SHAPES } from './jyoti.trees.js';
import './mgroad.palm.js';

/** What draws a sort: a palm of src/flora/species.js, a leafy tree of the same list, or an outline made from height and width. top = metres from the foot of the crown to the highest leaf. */
const SORT = {
  coconut: { kind: 'palm', palm: 'coconut', top: 2.4, name: 'Cocos nucifera' }, cane: { kind: 'palm', palm: 'cane', top: 1.2, name: 'Dypsis lutescens' }, sealing: { kind: 'palm', palm: 'sealing', top: 1, name: 'Cyrtostachys renda' }, banana: { kind: 'banana', palm: 'musa', top: 1.5, name: 'Musa' },
  mango: { kind: 'mango', plant: 'mango', name: 'Mangifera indica' }, badam: { kind: 'badam', plant: 'badam', name: 'Terminalia catappa' }, mast: { kind: 'mast', shape: 'column', name: 'Monoon longifolium' }, jackfruit: { kind: 'jackfruit', plant: 'jackfruit', name: 'Artocarpus heterophyllus' },
  banyan: { kind: 'banyan', shape: 'fig', name: 'Ficus benghalensis' }, casuarina: { kind: 'fine', shape: 'needle', name: 'Casuarina equisetifolia' },
  round: { kind: 'broad', shape: 'round' }, wide: { kind: 'broad', shape: 'wide' }, feather: { kind: 'fine', shape: 'wide', leaf: 'fine' },
};
const OUT = {
  // mast tree: a narrow column of the same width from low down to near the top, thin short branches that hang
  column: (H, W) => ({ r: 0.011 * H + 0.03, fork: H * 0.12, leaf: 'broad', size: 0.95, density: 5, twigs: 9, tone: 0.8, bark: '#6f665a', branch: 0.07, crown: [[0, H * 0.92, 0, W * 0.6, H * 0.08], [W * 0.08, H * 0.78, 0, W * 0.9, H * 0.11], [-W * 0.08, H * 0.62, W * 0.06, W, H * 0.11], [W * 0.06, H * 0.46, -W * 0.06, W, H * 0.11], [0, H * 0.3, 0, W * 0.95, H * 0.11]] }),
  round: (H, W, leaf) => ({ r: 0.022 * H + 0.03, fork: H * 0.32, leaf, size: 1.2, density: 3.8, twigs: 8, tone: 0.85, bark: '#8a7965', crown: [[0, H * 0.79, 0, W * 0.62, H * 0.21], [W * 0.45, H * 0.6, W * 0.12, W * 0.55, H * 0.2], [-W * 0.45, H * 0.62, -W * 0.14, W * 0.55, H * 0.2], [W * 0.1, H * 0.57, -W * 0.46, W * 0.52, H * 0.18], [-W * 0.12, H * 0.58, W * 0.46, W * 0.52, H * 0.18]] }),
  wide: (H, W, leaf) => ({ r: 0.026 * H + 0.04, fork: H * 0.3, leaf, size: 1.25, density: 3, twigs: 9, tone: 0.95, bark: '#75685a', crown: [[0, H * 0.85, 0, W * 0.5, H * 0.15], [W * 0.56, H * 0.74, W * 0.1, W * 0.44, H * 0.14], [-W * 0.56, H * 0.72, -W * 0.16, W * 0.44, H * 0.14], [W * 0.14, H * 0.7, -W * 0.56, W * 0.44, H * 0.13], [-W * 0.1, H * 0.71, W * 0.56, W * 0.44, H * 0.13]] }),
  fig: (H, W) => ({ r: 0.95, fork: H * 0.24, leaf: 'banyan', size: 1.5, density: 3.2, twigs: 10, tone: 0.85, bark: '#8d8071', crown: [[0, H * 0.8, 0, W * 0.5, H * 0.2], [W * 0.55, H * 0.66, W * 0.1, W * 0.45, H * 0.18], [-W * 0.55, H * 0.68, -W * 0.12, W * 0.45, H * 0.18], [W * 0.1, H * 0.62, -W * 0.55, W * 0.45, H * 0.17], [-W * 0.1, H * 0.64, W * 0.55, W * 0.45, H * 0.17]] }),
  needle: (H, W) => ({ r: 0.011 * H + 0.04, fork: H * 0.42, leaf: 'fine', size: 0.95, density: 2, twigs: 9, tone: 0.75, bark: '#6d6055', branch: 0.09, crown: [[0, H * 0.9, 0, W * 0.45, H * 0.1], [W * 0.3, H * 0.74, W * 0.2, W * 0.7, H * 0.11], [-W * 0.3, H * 0.6, -W * 0.2, W * 0.8, H * 0.11], [W * 0.1, H * 0.48, -W * 0.2, W * 0.7, H * 0.09]] }),
};
/** One row becomes the record the app draws and the data set lists (`map`). */
export const tree = ([e, n, sort, H, W2, sure, told, pano, head, { lean, at, basis, more } = {}]) => {
  const S = SORT[sort], W = W2 / 2, t = { e, n, kind: S.kind, s: +(H / 11.7).toFixed(2) };
  if (S.palm) Object.assign(t, { palm: S.palm, H: +(H - S.top).toFixed(1), ...(lean && { lean }) }); else if (S.plant) Object.assign(t, { plant: S.plant, H, W }); else { const id = `mg:${S.shape}:${S.leaf || ''}:${H}:${W}`; SHAPES[id] ||= OUT[S.shape](H, W, S.leaf || 'broad'); t.shape = id; }
  t.map = { height_m: H, crown_radius_m: W, basis_height: 'estimated', basis_position: at || 'estimated', seen: basis === 'estimated' ? 'no' : 'yes', ...(sure && { species: S.name, basis_species: sure === 'certain' ? 'seen' : 'estimated' }), note: `${told}${sure ? '' : '; species open'}${pano ? `; Street View, picture of 2025-05, pano ${pano}, heading ${head}, looked 2026-12-24` : ''}${more ? '; ' + more : ''}`, ...(pano && { src: [pano] }) };
  return t;
};
const A = 'mtROhuuSBILT_YeHE9YJGA', B = '9Lom7Em7_q4h4zX_zA_HdA', C = 'vBZf9PzeVUt6aDnWadRpJA', G = 'qMjm-GrgZ6HrhTRG9DyZrg', N = 'NAhbestamFUbx0O3izmbSw', X = 'xQn_wews6uUBqHje9hfzVA', L = '1DvLZCDtIvFi8qfPaX2HpQ', V = 'k688JHTgnQ6pE_-CoW7bEw', W = 'W-l-munWJGsgmXU6QknHPA', P = 'MtPNoL9DK-isJXSEC5xUEA';
const COCO = 'long feather leaves, the old ones hanging, thin bare stem', MAST = 'narrow column, long hanging leaves with waved edges', CANE = 'many thin stems from one foot, arching feather leaves, yellowish stalks', WAX = 'scarlet sleeve under each crown, thin stems in a clump, stiff upright leaves', YARD = 'filled in behind the wall from the general look of the yard; look whether it is there';

export const SEEN = [
  // planter of the hotel: clumps along 14 m of wall, the tallest stem of each is listed, the others come with `suckers`
  ...[[-355.9, 193.4, 4.8], [-356.7, 195.4, 4], [-357.6, 197.3, 5], [-358.4, 199.2, 4.3], [-359.2, 200.8, 3.6]].map(([e, n, H]) => [e, n, 'sealing', H, 2.2, 'certain', WAX, P, 58, { more: 'a clump of about seven stems' }]),
  // law college
  [-434, 382, 'wide', 12, 12, '', 'round dense crown, large dark green leaves in tufts, spreading level branches', A, 90], [-438, 418, 'round', 10, 13, '', 'dense wide crown, big leaves, several stems', B, 55], [-441, 412, 'round', 6, 6, '', 'lower round tree, long narrow dark leaves', B, 75],
  // garden side
  [-462.5, 377.5, 'feather', 11, 8, '', 'light airy crown of finely divided leaves, thin pale stem forking at 5 m', A, 248], [-466, 373, 'coconut', 15, 7, 'certain', COCO, A, 235, { lean: [0.6, -0.4] }], [-478, 362, 'coconut', 13, 7, 'certain', COCO, A, 208, { lean: [-0.5, 0.5] }], [-464, 371.5, 'banana', 3.5, 3, 'certain', 'very large torn leaves, no wood', A, 215],
  [-485, 371, 'mango', 14, 13, 'probable', 'dense dark round dome, long narrow leaves in bunches', A, 290], [-476, 395, 'mango', 17, 12, 'probable', 'very dense dark tall dome, long narrow leaves in bunches, a few dead brown ones', B, 225], [-477, 404, 'round', 8, 6, '', 'dense small-leaved crown at the right of the drive', B, 262],
  ...[[-465, 392.6], [-465.7, 394.3], [-466.4, 396], [-467.1, 397.5], [-469.2, 402.9], [-469.9, 404.5], [-470.6, 406.2], [-471.3, 407.9], [-472, 409.5], [-472.8, 411.1], [-473.5, 412.7], [-474.2, 414.3]].map(([e, n], i) => [e, n, 'cane', 3 + (i % 3) * 0.25 - 0.2, 2, 'probable', CANE, B, 248]),
  [-473, 467.2, 'coconut', 11, 7, 'certain', 'long feather leaves, old ones hanging', C, 36],
  // from the yellow hotel to the park
  [-617.1, 895.2, 'feather', 16, 18, '', 'thick dark leaning stem, wide crown, fine divided leaves: rain tree or gulmohar; flowers or pods would settle it', X, 74, { lean: [-1.2, 0.4] }], [-613.6, 877.1, 'feather', 16, 18, '', 'same kind as the one north of it: rain tree or gulmohar', X, 128],
  [-628, 1000, 'casuarina', 24, 9, 'probable', 'tall thin airy crown of needle-like twigs standing above the wood', G, 70], [-641, 1016.6, 'round', 16, 8, '', 'tall dense tree by the hoarding house; not a clear column', N, 85],
  // before the City Corporation
  [-664, 956, 'mast', 15, 5, 'certain', MAST, G, 205], [-667, 962, 'mast', 17, 4.5, 'certain', MAST, 'caUmzDoXEJPmgCA9989eog', 290], [-673, 983, 'mast', 18, 4.5, 'certain', MAST, G, 256], [-676.4, 998.6, 'mast', 16, 4, 'certain', MAST, G, 303, { more: 'two or three columns close together' }], [-677.6, 1001.6, 'mast', 15, 4, 'certain', MAST, G, 303, { more: 'two or three columns close together' }],
  [-677, 1008, 'round', 8, 6, '', 'round tree, small dark shining leaves, thin leaning stem', N, 222, { lean: [0.6, 0.2] }], [-680, 1025, 'wide', 15, 13, '', 'tall, open crown over the footpath, middle-sized pointed leaves, stem forks at 3 m', N, 290], [-685.4, 1067, 'badam', 8, 8, 'probable', 'branches in flat storeys, big leaves', W, 310],
  // north of the junction
  [-677.4, 1161.8, 'banyan', 22, 24, 'certain', 'a curtain of hanging roots from the branches down to the ground', L, 108, { at: 'measured' }], [-684, 1178, 'round', 12, 12, '', 'round tree with a crooked stem on a small round platform of kerb stones', L, 75], [-709, 1163.8, 'wide', 16, 16, '', 'thick dark stem leaning over the road, broken branch, middle-sized leaves', L, 265, { lean: [1.6, -0.4] }], [-705, 1137, 'round', 9, 7, '', 'light crown, thin stem, between the cabinets; hibiscus-like leaves, not to be settled', V, 275],
  // yard behind the cream and red wall: seen as trees, coconuts and a row of young columns; their single places are filled in
  ...[[-655, 1105, 'round', 12, 10], [-650, 1118, 'wide', 14, 13], [-662, 1131, 'round', 11, 9], [-652, 1144, 'wide', 15, 14], [-666, 1147, 'round', 13, 10], [-640, 1108, 'round', 13, 11]].map((r) => [...r, '', YARD, V, 78, { basis: 'estimated' }]), ...[[-660, 1112, 13], [-656, 1137, 14.5], [-644, 1126, 12.5]].map(([e, n, H]) => [e, n, 'coconut', H, 7, 'probable', 'coconut palms seen in the yard, single places filled in', V, 78, { basis: 'estimated' }]),
  ...[0, 1, 2, 3, 4, 5].map((i) => [+(-668.8 - i * 0.9).toFixed(1), 1106 + i * 4.2, 'mast', 5 + (i % 3) * 0.5, 1.5, 'probable', 'row of young columns behind the wall, single places filled in', V, 78, { basis: 'estimated' }]),
  // the bend at the end of the stretch: tall trees on both footpaths
  [-703, 1210, 'wide', 15, 13, '', 'tall trees on both sides of the bend, single places filled in', 'xAQf_uc_9VpMqh1PeDPm0g', 330, { basis: 'estimated' }], [-729, 1205, 'wide', 16, 14, '', 'tall trees on both sides of the bend, single places filled in', 'xAQf_uc_9VpMqh1PeDPm0g', 330, { basis: 'estimated' }],
].map(tree);

/** Trees of the first pass that the sight lines of survey/mgroad/s3-mid.jsonl name (Street View of May 2025, looked at 24 Dec 2026): [species, what the line says]. It does not say what the kind was told by, so none of them counts as settled by a picture. */
const line = (what, pano, head) => `${what} (survey/mgroad/s3-mid.jsonl; Street View, picture of 2025-05, pano ${pano}, heading ${head}); flowers, pods or fruit would make it certain`, UNDER = 'CHESh2dSBaH4EEB4iAtZpw';
export const NAMED = {
  bottle: ['Hyophorbe lagenicaulis', line('named a row of small bottle palms before the grey wall', UNDER, 258)],
  rainW: ['Samanea saman', line('named a very large rain tree leaning over the whole road, trunk forked low', UNDER, 258)], rainE: ['Samanea saman', line('named one of three rain trees in a row on the edge of the road', UNDER, 78)], rainS: ['Samanea saman', line('named a rain tree with a thick trunk', 'R8nN4Psm9OZxp1grayemmA', 258)],
  cocoE: ['Cocos nucifera', line('named coconut palms, south of the building site', 'bF-QuL2q0knVvUy3MreLkA', 66)], cocoW: ['Cocos nucifera', line('named one tall coconut palm by the stream', 'M_48etQLKQcc93TYaFzl8A', 246)],
};

/** The trees placed in the first pass get height and crown as they are drawn, so that every tree on the list has them. Their kinds were only likely, so no species counts as seen. */
const SIZE = { broad: [11.7, 5.9], fine: [11.7, 5.9], banyan: [13.8, 8.6], rain: [14.5, 9.8], palm: [13, 3.5] }, FIRST = { mango: 'Mangifera indica', jackfruit: 'Artocarpus heterophyllus', badam: 'Terminalia catappa', coconut: 'Cocos nucifera', cane: 'Dypsis lutescens' }, r1 = (v) => +v.toFixed(1);
export const listed = (t) => { if (t.map) return t; const [h, w] = SIZE[t.kind] || SIZE.broad, own = t.plant || t.palm, name = t.named?.[0] || FIRST[own], H = t.palm === 'cane' ? t.H + 1.2 : t.palm ? t.H + 2.4 : t.plant ? t.H : t.kind === 'palm' ? 10.5 * t.s + 2.5 : h * t.s, W = t.W || (t.palm === 'cane' ? 1 : t.kind === 'palm' ? 3.5 : t.plant ? H * 0.42 : w * t.s); return { ...t, map: { height_m: r1(H), crown_radius_m: r1(W), basis_height: 'estimated', basis_position: 'estimated', seen: 'yes', ...(name && { species: name, basis_species: 'estimated' }), note: `placed by eye in the first pass from Street View of May 2025; ${t.named ? t.named[1] : name ? 'the species is only likely' : 'species open'}` } }; };
