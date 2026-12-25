// The banana as numbers, in the same form as the palms of the common list (src/flora/species.js), so that src/flora/palm.js grows it like a palm; it is none, therefore it stands here.
// The sealing-wax palm in the planter of the hotel stood here too; it is in the common list now.
import { PALMS } from '../flora/species.js';

/** Banana as a palm in numbers: a thick soft stem and few very large leaves whose blade is torn along the veins into strips that nearly touch. */
export const BANANA = {
  name: 'Musa', common: 'Banana', kannada: 'ಬಾಳೆ',
  leaves: [7, 10], L: [1.7, 2.3], half: 0.3, pairs: 34, open: [1.45, 1.2], blade: 24, green: [[78, 92], [46, 60], [28, 44]], stalk: 0.14,
  bend: [0.35, 0.9, 1.25], tilt: [0.12, 1.25], fold: [[-0.25, 0], [0.05, 0.35], [0.2, 0.7]],
  trunk: { foot: 0.13, r: 0.1, top: 0.07, rise: 0.3, tone: ['#8c9156', '#7a7d4a', '#9a8d5c'], scar: 0 }, dead: [1, 2], spathes: [0, 0],
  seen: [{ at: 'MG Road, west wall south of Empire Mall', imagery: '2025-05', looked: '2026-12-24', link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=mtROhuuSBILT_YeHE9YJGA&heading=215&pitch=0&fov=60', what: 'about 3.5 m high, very large torn leaves' }],
};
PALMS.musa ||= BANANA;

/** Palm before the convention centre, kind not settled: short crown about 4 m wide on a thin stem, a long skirt of dead leaves hanging under it. */
PALMS.skirted ||= { ...PALMS.coconut, name: 'palm, kind not settled', common: 'Palm with a skirt of dead leaves', kannada: '', tulu: '', leaves: [15, 19], L: [2.1, 2.6], half: 0.55, pairs: 60, tilt: [0.05, 1.45], nuts: null, spathes: [0, 1], dead: [7, 10], trunk: { ...PALMS.coconut.trunk, foot: 0.17, r: 0.12, top: 0.1 },
  seen: [{ at: 'MG Road, garden of the convention centre', imagery: '2025-05', looked: '2026-12-24', what: 'seen from (-501.1, 497.1) looking 283' }] };
