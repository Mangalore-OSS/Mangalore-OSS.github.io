// The trees of MG Road one by one, with what was seen of each. Read from Street View of May 2025 on 24 Dec 2026 (sight lines: survey/mgroad/s1-rows.jsonl and s2-lalbagh.jsonl).
// [e, n, sort, metres to the top, width of the crown, how sure ('certain', 'probable' or '' = the kind is open), what told it, picture, direction looked in, {more}]
// Places were judged by eye to about 5 m; where a second sight line crosses, `at: 'measured'`. An open kind stays without a species: a wrong name is worse than none.
import { SHAPES } from './jyoti.trees.js';
import './mgroad.palm.js';

/** What draws a sort: a palm of src/flora/species.js, a leafy tree of the same list, or an outline made from height and width. top = metres from the foot of the crown to the highest leaf. */
const SORT = {
  coconut: { kind: 'palm', palm: 'coconut', top: 2.4, name: 'Cocos nucifera' }, skirted: { kind: 'palm', palm: 'skirted', top: 1.6 }, cane: { kind: 'palm', palm: 'cane', top: 1.2, name: 'Dypsis lutescens' }, sealing: { kind: 'palm', palm: 'sealing', top: 1, name: 'Cyrtostachys renda' }, banana: { kind: 'banana', palm: 'musa', top: 1.5, name: 'Musa' },
  mango: { kind: 'mango', plant: 'mango', name: 'Mangifera indica' }, badam: { kind: 'badam', plant: 'badam', name: 'Terminalia catappa' }, mast: { kind: 'mast', shape: 'column', name: 'Monoon longifolium' }, jackfruit: { kind: 'jackfruit', plant: 'jackfruit', name: 'Artocarpus heterophyllus' },
  banyan: { kind: 'banyan', shape: 'fig', name: 'Ficus benghalensis' }, casuarina: { kind: 'fine', shape: 'needle', name: 'Casuarina equisetifolia' },
  pine: { kind: 'fine', shape: 'column' }, round: { kind: 'broad', shape: 'round' }, airy: { kind: 'fine', shape: 'round', leaf: 'fine' }, dense: { kind: 'broad', shape: 'dense' }, great: { kind: 'broad', shape: 'great' }, tiers: { kind: 'fine', shape: 'tiers', leaf: 'fine' }, wide: { kind: 'broad', shape: 'wide' }, feather: { kind: 'fine', shape: 'wide', leaf: 'fine' }, lush: { kind: 'broad', shape: 'lush' }, high: { kind: 'broad', shape: 'high' }, open: { kind: 'broad', shape: 'open' }, tall: { kind: 'broad', shape: 'tall' }, rain: { kind: 'rain', plant: 'rain', name: 'Samanea saman' },
};
/** n heaps in a ring: r from the stem, h over the ground, R and V half width and half height, a0 where the ring begins. */
const ring = (n, r, h, R, V, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i * 6.283 / n, k = 0.88 + (i * 5 % 3) * 0.12; return [Math.cos(a) * r * k, h * (0.95 + (i * 7 % 4) * 0.035), Math.sin(a) * r * k, R * (1.06 - (i * 3 % 4) * 0.05), V]; });
const OUT = {
  // mast tree: a narrow column of the same width from low down to near the top, thin short branches that hang
  column: (H, W) => ({ r: 0.011 * H + 0.03, fork: H * 0.12, leaf: 'broad', size: 0.95, density: 5, twigs: 9, tone: 0.8, bark: '#6f665a', branch: 0.07, crown: [[0, H * 0.92, 0, W * 0.6, H * 0.08], [W * 0.08, H * 0.78, 0, W * 0.9, H * 0.11], [-W * 0.08, H * 0.62, W * 0.06, W, H * 0.11], [W * 0.06, H * 0.46, -W * 0.06, W, H * 0.11], [0, H * 0.3, 0, W * 0.95, H * 0.11]] }),
  round: (H, W, leaf) => ({ r: 0.014 * H + 0.03, fork: H * 0.28, leaf, size: 1.2, density: 6, twigs: 11, tone: 0.85, bark: '#8a7965', crown: [[0, H * 0.79, 0, W * 0.62, H * 0.21], [W * 0.45, H * 0.6, W * 0.12, W * 0.55, H * 0.2], [-W * 0.45, H * 0.62, -W * 0.14, W * 0.55, H * 0.2], [W * 0.1, H * 0.57, -W * 0.46, W * 0.52, H * 0.18], [-W * 0.12, H * 0.58, W * 0.46, W * 0.52, H * 0.18]] }),
  // the dark closed crowns behind the walls of George Fernandes Road: leaves from low down, hardly any sky between them
  dense: (H, W) => ({ ...OUT.lush(H, W, 'broad'), size: 1.45, tone: 0.55, bark: '#5d5349' }),
  // the usual tree of this road in the pictures: a closed crown of many heaps that begins low, a stem that hardly shows
  lush: (H, W, leaf) => ({ r: 0.013 * H + 0.05, fork: H * 0.15, leaf, size: 1.35, density: 6, twigs: 9, tone: 0.72, bark: '#6a5e51', crown: [[0, H * 0.86, 0, W * 0.5, H * 0.14], ...ring(5, W * 0.46, H * 0.68, W * 0.5, H * 0.17, 0.3), ...ring(6, W * 0.62, H * 0.45, W * 0.42, H * 0.15, 0.9), ...ring(5, W * 0.6, H * 0.27, W * 0.4, H * 0.11, 0.2)] }),
  /** The same with the crown lifted off the ground, light between the boughs: for trees one walks or parks under. */
  open: (H, W, leaf) => ({ r: 0.011 * H + 0.04, fork: H * 0.21, leaf, size: 1, density: 3.4, twigs: 9, tone: 0.86, bark: '#6a5e51', crown: [[0, H * 0.88, 0, W * 0.42, H * 0.12], ...ring(4, W * 0.28, H * 0.72, W * 0.42, H * 0.13, 0.4), ...ring(5, W * 0.42, H * 0.53, W * 0.36, H * 0.11, 0.9), ...ring(4, W * 0.5, H * 0.37, W * 0.26, H * 0.07, 0.2)] }), // light crown in separate tufts, sky between them, lowest boughs hang to head height and a half
  high: (H, W, leaf) => ({ r: 0.013 * H + 0.05, fork: H * 0.26, leaf, size: 1.35, density: 4.6, twigs: 9, tone: 0.72, bark: '#6a5e51', crown: [[0, H * 0.86, 0, W * 0.5, H * 0.14], ...ring(5, W * 0.46, H * 0.68, W * 0.5, H * 0.17, 0.3), ...ring(6, W * 0.6, H * 0.47, W * 0.42, H * 0.15, 0.9)] }),
  // tall forest tree: bare stem, the dark closed head far up
  tall: (H, W, leaf) => ({ r: 0.012 * H + 0.05, fork: H * 0.46, leaf, size: 1.35, density: 5.8, twigs: 9, tone: 0.55, bark: '#5d5349', crown: [[0, H * 0.87, 0, W * 0.55, H * 0.13], ...ring(5, W * 0.5, H * 0.7, W * 0.5, H * 0.14, 0.5), ...ring(4, W * 0.5, H * 0.54, W * 0.4, H * 0.1, 1.1)] }),
  great: (H, W) => ({ ...OUT.wide(H, W, 'broad'), size: 1.6, density: 5.2, tone: 0.46, bark: '#574d44', crown: [[0, H * 0.82, 0, W * 0.62, H * 0.18], [W * 0.5, H * 0.66, W * 0.1, W * 0.52, H * 0.2], [-W * 0.5, H * 0.64, -W * 0.16, W * 0.52, H * 0.2], [W * 0.14, H * 0.6, -W * 0.5, W * 0.52, H * 0.18], [-W * 0.1, H * 0.62, W * 0.5, W * 0.52, H * 0.18]] }),
  /** Great dark tree of flat storeys one over the other, small leaves, crooked boughs that show between them. */
  tiers: (H, W) => ({ r: 0.02 * H + 0.05, fork: H * 0.24, leaf: 'fine', size: 1.15, density: 13, twigs: 12, tone: 0.44, bark: '#574d44', crown: [[0, H * 0.94, 0, W * 0.44, H * 0.06], ...ring(4, W * 0.44, H * 0.83, W * 0.42, H * 0.055, 0.4), ...ring(5, W * 0.62, H * 0.69, W * 0.42, H * 0.055, 1.1), ...ring(6, W * 0.72, H * 0.55, W * 0.38, H * 0.05, 0.2), ...ring(4, W * 0.62, H * 0.42, W * 0.32, H * 0.045, 0.8)] }),
  wide: (H, W, leaf) => ({ r: 0.018 * H + 0.04, fork: H * 0.26, leaf, size: 1.25, density: 5, twigs: 12, tone: 0.95, bark: '#75685a', crown: [[0, H * 0.85, 0, W * 0.5, H * 0.15], [W * 0.56, H * 0.74, W * 0.1, W * 0.44, H * 0.14], [-W * 0.56, H * 0.72, -W * 0.16, W * 0.44, H * 0.14], [W * 0.14, H * 0.7, -W * 0.56, W * 0.44, H * 0.13], [-W * 0.1, H * 0.71, W * 0.56, W * 0.44, H * 0.13]] }),
  fig: (H, W) => ({ r: 0.95, fork: H * 0.24, leaf: 'banyan', size: 1.5, density: 5, twigs: 14, tone: 0.7, bark: '#7d7062', crown: [[0, H * 0.8, 0, W * 0.5, H * 0.2], [W * 0.55, H * 0.66, W * 0.1, W * 0.45, H * 0.18], [-W * 0.55, H * 0.68, -W * 0.12, W * 0.45, H * 0.18], [W * 0.1, H * 0.62, -W * 0.55, W * 0.45, H * 0.17], [-W * 0.1, H * 0.64, W * 0.55, W * 0.45, H * 0.17]] }),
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
  // by the tiled roof north of 9th Cross Road
  ...[[-383.4, 183.2, 4.2], [-384.4, 185, 3.6], [-383, 181.4, 3.2]].map(([e, n, H]) => [e, n, 'banana', H, 3, 'probable', 'banana plants by the tiled roof', P, 246]),
  // law college
  [-434, 382, 'wide', 12, 12, '', 'round dense crown, large dark green leaves in tufts, spreading level branches', A, 90],
  // garden side
  [-466, 373, 'coconut', 15, 7, 'certain', COCO, A, 235, { lean: [0.6, -0.4] }], [-478, 362, 'coconut', 13, 7, 'certain', COCO, A, 208, { lean: [-0.5, 0.5] }], [-464, 371.5, 'banana', 3.5, 3, 'certain', 'very large torn leaves, no wood', A, 215],
  [-485, 371, 'mango', 14, 13, 'probable', 'dense dark round dome, long narrow leaves in bunches', A, 290], [-476, 395, 'mango', 17, 12, 'probable', 'very dense dark tall dome, long narrow leaves in bunches, a few dead brown ones', B, 225], [-477, 404, 'round', 8, 6, '', 'dense small-leaved crown at the right of the drive', B, 262],
  ...[[-465, 392.6], [-465.7, 394.3], [-466.4, 396], [-467.1, 397.5], [-469.2, 402.9], [-469.9, 404.5], [-470.6, 406.2], [-471.3, 407.9], [-472, 409.5], [-472.8, 411.1], [-473.5, 412.7], [-474.2, 414.3]].map(([e, n], i) => [e, n, 'cane', 3 + (i % 3) * 0.25 - 0.2, 2, 'probable', CANE, B, 248]),
  [-473, 467.2, 'coconut', 11, 7, 'certain', 'long feather leaves, old ones hanging', C, 36],
  // from the yellow hotel to the park
  [-619.4, 890.6, 'feather', 17, 17, '', 'thick dark leaning stem, wide crown, fine divided leaves: rain tree or gulmohar; flowers or pods would settle it', X, 74, { lean: [-1.2, 0.4] }], [-616.6, 877.4, 'feather', 17, 18, '', 'same kind as the one north of it: rain tree or gulmohar', X, 128],
  
  // before the City Corporation
  
  [-670.2, 1009.1, 'airy', 5.7, 4.7, '', 'small light crown of fine leaves, thin stem that forks at 2.5 m', N, 222, { at: 'measured' }], [-672.8, 1016.9, 'open', 13.2, 9.6, '', 'wide open crown over the footpath and the road, broad pointed leaves, leaning stem that forks at 3 m', N, 290, { at: 'measured' }], [-676.6, 1028.4, 'open', 11.4, 10, '', 'several stems from one foot, wide low crown over the parked two-wheelers', N, 320, { at: 'measured' }], [-681, 1054.8, 'badam', 7.8, 9, 'probable', 'branches in flat storeys, big leaves', W, 310],
  // north of the junction
  [-676.1, 1163, 'banyan', 23, 28, 'certain', 'a curtain of hanging roots from the branches down to the ground', L, 108, { at: 'measured' }], [-672.7, 1174.6, 'high', 13, 11, '', 'round tree with a crooked stem on a small round platform of kerb stones', L, 75], [-704.6, 1169, 'high', 18, 17, '', 'thick dark stem leaning over the road, broken branch, middle-sized leaves', L, 265, { lean: [1.6, -0.4] }], [-705, 1137, 'round', 9, 7, '', 'light crown, thin stem, between the cabinets; hibiscus-like leaves, not to be settled', V, 275],
  // yard behind the cream and red wall: seen as trees, coconuts and a row of young columns; their single places are filled in
  ...[[-655, 1105, 'round', 12, 10], [-662, 1131, 'round', 11, 9], [-652, 1144, 'wide', 15, 14]].map((r) => [...r, '', YARD, V, 78, { basis: 'estimated' }]), ...[[-660, 1112, 13], [-656, 1137, 14.5], [-644, 1126, 12.5]].map(([e, n, H]) => [e, n, 'coconut', H, 7, 'probable', 'coconut palms seen in the yard, single places filled in', V, 78, { basis: 'estimated' }]),
  ...[0, 1, 2, 3, 4, 5].map((i) => [+(-659.4 - i * 0.9).toFixed(1), 1106 + i * 4.2, 'mast', 8 + (i % 3) * 0.7, 1.9, 'probable', 'row of young columns behind the wall, single places filled in', V, 78, { basis: 'estimated' }]),
  // the bend at the end of the stretch: tall trees on both footpaths
  [-701.8, 1212.6, 'high', 19, 13, '', 'tall trees on both sides of the bend, single places filled in', 'xAQf_uc_9VpMqh1PeDPm0g', 330, { basis: 'estimated' }], [-726.2, 1201.2, 'high', 20, 17, '', 'tall trees on both sides of the bend, single places filled in', 'xAQf_uc_9VpMqh1PeDPm0g', 330, { basis: 'estimated' }],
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
