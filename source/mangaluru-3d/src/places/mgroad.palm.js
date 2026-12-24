// Two palms-by-numbers that the common list (src/flora/species.js) does not have yet: the sealing-wax palm in the planter of the hotel on MG Road, and the banana.
// They stand here in the same form as in the common list, so src/flora/palm.js grows them like every other palm; the entries can be moved there word for word.
import { PALMS } from '../flora/species.js';

/** Cyrtostachys renda: thin green stems in a clump, a scarlet sleeve under each crown, few stiff leaves that stand up and arch only a little. */
export const SEALING = {
  name: 'Cyrtostachys renda', common: 'Sealing-wax palm, lipstick palm',
  leaves: [6, 9], L: [1.05, 1.35], half: 0.31, pairs: 23, open: [0.92, 0.36], blade: 25, green: [[94, 112], [40, 54], [20, 34]], stalk: 0.12,
  bend: [0.14, 0.36, 0.62], tilt: [0.1, 0.98], fold: [[-0.55, -0.3], [-0.4, -0.12], [-0.2, 0.1]],
  trunk: { foot: 0.042, r: 0.034, top: 0.029, rise: 0.15, tone: ['#7f9457', '#8b9c62', '#73874f'], scar: 0, rings: '#d3d2b0', gap: [0.13, 0.24] }, sheath: { L: 0.76, r: 0.041, tone: '#c4202b' }, dead: [0, 1], spathes: [0, 0],
  seen: [{ at: 'MG Road, planter of the hotel north of the panelled house', imagery: '2025-05', looked: '2026-12-23', link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=MtPNoL9DK-isJXSEC5xUEA&heading=58&pitch=5&fov=60', what: 'clumps along the wall for about 14 m, 3 to 5 m high, stems 5 to 8 cm thick, scarlet sleeve of 0.6 to 0.9 m, stiff leaves of 1 to 1.3 m with 20 to 25 pairs of leaflets' }],
};
/** Banana as a palm in numbers: a thick soft stem and few very large leaves whose blade is torn along the veins into strips that nearly touch. */
export const BANANA = {
  name: 'Musa', common: 'Banana', kannada: 'ಬಾಳೆ',
  leaves: [7, 10], L: [1.7, 2.3], half: 0.3, pairs: 34, open: [1.45, 1.2], blade: 24, green: [[78, 92], [46, 60], [28, 44]], stalk: 0.14,
  bend: [0.35, 0.9, 1.25], tilt: [0.12, 1.25], fold: [[-0.25, 0], [0.05, 0.35], [0.2, 0.7]],
  trunk: { foot: 0.13, r: 0.1, top: 0.07, rise: 0.3, tone: ['#8c9156', '#7a7d4a', '#9a8d5c'], scar: 0 }, dead: [1, 2], spathes: [0, 0],
  seen: [{ at: 'MG Road, west wall south of Empire Mall', imagery: '2025-05', looked: '2026-12-24', link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=mtROhuuSBILT_YeHE9YJGA&heading=215&pitch=0&fov=60', what: 'about 3.5 m high, very large torn leaves' }],
};
PALMS.sealing ||= SEALING; PALMS.musa ||= BANANA;
