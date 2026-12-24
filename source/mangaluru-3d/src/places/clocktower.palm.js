// The palm on the divider between Hampankatta and the clock tower: grey ringed stem, green sheath, few leaves that look like a bottle brush because the leaflets stand out all round the stalk.
// Seen on nearly every picture of that road (s6 and s15: J8 heading 300, J17 heading 330; Street View, May 2025). SPECIES NOT SETTLED: brush-like leaves speak for the foxtail palm (Wodyetia bifurcata), it is NOT an areca;
// a look from close by at fruit, sheath and the tips of the leaflets would settle it. Numbers estimated by eye against lamps and fence, not matched to a close picture.
import { PALMS } from '../flora/species.js';
import { rr } from '../textures.js';
import { groundHeight } from '../terrain.js';

const LEAF = { ...PALMS.areca, name: '', common: 'Feather palm with brush-like leaves, species not settled', kannada: undefined, tulu: undefined, leaves: [10, 13], L: [2.1, 2.7], half: 0.46, pairs: 78, open: [1.25, 0.55], blade: 12, green: [[78, 96], [34, 46], [22, 36]], stalk: 0.08, bend: [0.5, 1.15, 1.6], tilt: [0.25, 1.45], seen: [{ at: 'Balmatta Road by the clock tower', imagery: '2025-05', looked: '2026-12-23', link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=BfYKGifjkMrOgEajIrEwiA&heading=300', what: 'size and look of the crown from the road; not from close by' }] };
PALMS.brush ||= { ...LEAF, fold: [[-0.5, -0.3], [-0.55, -0.2], [-0.4, 0]], trunk: { foot: 0.15, r: 0.115, top: 0.085, rise: 0.4, tone: ['#a6a196', '#99948a', '#b0aa9e'], scar: 0, rings: '#8a857b', gap: [0.2, 0.36] }, sheath: { L: 0.75, r: 0.11, tone: '#7f9560' }, nuts: undefined, dead: [0, 1], spathes: [0, 0] };
/** The other half of the leaflets, which stand up from the same stalks. */
PALMS.brush2 ||= { ...LEAF, half: 0.4, fold: [[0.75, 1.1], [0.8, 1.2], [0.9, 1.3]], trunk: PALMS.brush.trunk, nuts: undefined, dead: [0, 0], spathes: [0, 0] };
/** H metres to the foot of the crown. */
export function brushpalm(P, e, n, H = 3.7) {
  const h = H * rr(0.88, 1.14), lean = [rr(-0.2, 0.2), rr(-0.2, 0.2)], y = groundHeight(e, n) - 0.05; if (!P.palms) return P.palm(e, n, h, lean, undefined, undefined, 'areca');
  P.palms.add('brush', e, y, n, h, { lean }); P.palms.add('brush2', e + lean[0], y + h + 0.68, n + lean[1], 0.1, { N: 11, plain: true });
}
