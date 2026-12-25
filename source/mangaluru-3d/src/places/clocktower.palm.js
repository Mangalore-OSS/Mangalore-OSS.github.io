// The palm on the divider between Hampankatta and the clock tower: grey ringed stem, green sheath, few leaves that look like a bottle brush because the leaflets stand out all round the stalk.
// Seen on nearly every picture of that road (s6 and s15: J8 heading 300, J17 heading 330; Street View, May 2025). SPECIES NOT SETTLED: brush-like leaves speak for the foxtail palm (Wodyetia bifurcata), it is NOT an areca;
// a look from close by at fruit, sheath and the tips of the leaflets would settle it. Numbers estimated by eye against lamps and fence, not matched to a close picture.
import { PALMS } from '../flora/species.js';
import { rr } from '../textures.js';
import { groundHeight } from '../terrain.js';

const LEAF = { ...PALMS.areca, name: '', common: 'Feather palm with brush-like leaves, species not settled', kannada: undefined, tulu: undefined, leaves: [9, 11], L: [1.6, 2], half: 0.5, pairs: 74, open: [1.2, 0.5], blade: 13, green: [[82, 104], [34, 46], [21, 33]], stalk: 0.07, bend: [0.75, 1.35, 1.85], tilt: [0.3, 1.45], seen: [{ at: 'Balmatta Road by the clock tower', imagery: '2025-05', looked: '2026-12-24', link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=PLwVbbrkEttCIt1a9U5kmQ&heading=330', what: 'thin grey stem, dark at the foot, about ten long arched leaves with drooping leaflets; not from close by' }] };
PALMS.brush ||= { ...LEAF, fold: [[-0.62, -0.4], [-0.75, -0.35], [-0.6, -0.1]], trunk: { foot: 0.21, r: 0.12, top: 0.075, rise: 0.6, tone: ['#8d887e', '#7c766b', '#979287'], scar: 0, rings: '#77726a', gap: [0.2, 0.36] }, sheath: { L: 0.7, r: 0.1, tone: '#8a9a5e' }, nuts: undefined, dead: [0, 2], spathes: [0, 0] };
/** A few young leaves that stand up in the middle. */
PALMS.brush2 ||= { ...LEAF, half: 0.34, tilt: [0.1, 0.5], bend: [0.35, 0.6, 0.9], fold: [[0.3, 0.7], [0.3, 0.8], [0.3, 0.8]], trunk: PALMS.brush.trunk, nuts: undefined, dead: [0, 0], spathes: [0, 0] };
/** The leaflets stand out all round the stalk: a second set of leaves with the leaflets turned up fills the crown. */
PALMS.brushup ||= { ...PALMS.brush, L: [1.5, 1.9], half: 0.42, fold: [[0.5, 0.9], [0.45, 0.8], [0.3, 0.6]], bend: [0.85, 1.3, 1.7], dead: [0, 0] };
/** A sick one: thin stem, few withered yellow and brown leaves that hang straight down ((-383.1, -961.6) heading 130, May 2025, looked at on 24 December 2026). */
PALMS.brushdry ||= { ...PALMS.brush, leaves: [6, 7], L: [1.1, 1.5], pairs: 40, half: 0.3, green: [[50, 86], [28, 42], [30, 44]], bend: [1.2, 1.8, 2.4], tilt: [0.7, 1.7], dead: [3, 4] };
/** H metres to the foot of the crown. */
export function brushpalm(P, e, n, H = 3.7, y0, thin = false) {
  const h = H * rr(0.9, 1.1), lean = [rr(-0.2, 0.2), rr(-0.2, 0.2)], y = y0 ?? groundHeight(e, n) - 0.05; if (!P.palms) return P.palm(e, n, h, lean, undefined, undefined, 'areca');
  P.palms.add('brush', e, y, n, h, { lean }); if (thin) return; P.palms.add('brushup', e + lean[0], y + h - 0.1, n + lean[1], 0.1, { N: 9, plain: true }); P.palms.add('brush2', e + lean[0], y + h + 0.6, n + lean[1], 0.1, { N: 3, plain: true });
}
/** The palms on the divider between Hampankatta and the clock tower are the same: 4.5 to 5.5 m in all, crown of about ten leaves 2 m long (pictures at (-466.2, -1077.2) heading 300 and (-442.3, -1035.5) heading 290, May 2025, measured on 24 December 2026). */
export function lowpalm(P, e, n, H = 3.2, thin = false) { if (H < 1.95 && !thin) { if (P.palms) return P.palms.add('brushdry', e, groundHeight(e, n) + 0.3, n, H, { lean: [0.05, 0] }); } brushpalm(P, e, n, H, groundHeight(e, n) + 0.3, thin); }
