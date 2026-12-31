// Foot of Court Road at KRR Road, and KRR Road east to Gate 6 of the college. Walls, Radha Medicals, Mahendra Arcade and the ITI are the hand-built
// first scene (src/site.js and friends); the buildings from the kiosk eastwards are in junction.build.js, what stands along the road in junction.street.js.
// Street View links and dates: src/data/sources.js, `junction`. e < 60 is painted by src/ground.js, which reads `marks` and `areas` from here too.
import { COURT, EDGE, KRR, LAMPS, krrFall, courtFrame, courtHeight, courtPoint } from '../site.js';
const court = COURT.filter((_, i) => i % 10 === 0 || i === COURT.length - 1).map(([e, n]) => [e, n, courtHeight(courtFrame(e, n).s)]);

/** The lane between the yellow shop house and the brick shed: its two edges, from the road to where it bends out of sight. */
export const LANE = { left: [[58.4, 7.6], [59.7, 12], [60, 16.8], [61, 27.7], [62.6, 45], [64.6, 60], [66.6, 72]], right: [[62.6, 7.6], [62.5, 12], [62.5, 16.8], [63.6, 27.7], [65.4, 45], [67.5, 60], [70, 72]] };

/** Trees one by one: e, n, height, crown radius, leaf, tone (below 1 = dark), LOW = its top was read again. First list seen from the road and placed by sight lines; the rest from the closed canopy of the aerial picture. */
/** Read again on 30 December 2026 (May 2025): seen from (110.5, 6.6) heading 265 the cream tower stands clear above these crowns, seen from (29.7, 1.1) heading 86 the upper floors of the Lotus building do. Each top is as high as the lower of the two sight lines allows; before, they were 2 to 9 m higher and shut both out. */
const LOW = { looked: '2026-12-30', source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=mXILPJx3yuxCCKa8RmpuhQ&heading=295', note: 'height and spread estimated from two sight lines of May 2025 (also pano JkrlCMdwhtUrPkYBCJ0yKQ, heading 70): the houses behind stand clear above it' };
export const GROVE = [
  // school side
  [72.7, -9.7, 13, 3.4, 'broad', 0.9], [68, -11.5, 12.5, 5, 'broad', 0.74], [57, -12.8, 15, 7.6, 'fine', 0.68], [35.6, -15.4, 12.6, 4.2, 'fine', 0.78], [40.4, -16.6, 13.4, 4.4, 'broad', 0.74], [49, -15.6, 11, 3.8, 'fine', 0.8], [63.4, -13.6, 11, 4.4, 'broad', 0.78],
  [82.4, -13.6, 14, 4.6, 'broad', 0.66], [92.6, -13.4, 14.5, 5, 'broad', 0.64], [95.3, -25, 15, 5, 'broad', 0.7], [88.5, -29.5, 13, 4.6, 'fine', 0.8], [82.6, -27.6, 12, 4, 'broad', 0.7], [78, -20.4, 14, 4.8, 'banyan', 0.66], [91, -33.5, 14, 5, 'broad', 0.72], [84.5, -35, 13, 4.8, 'broad', 0.66], [79.5, -31, 13, 4.6, 'broad', 0.7],
  [74, -26, 14, 5, 'banyan', 0.68], [70.6, -37, 13, 4.8, 'broad', 0.7], [77.6, -41, 13, 5, 'broad', 0.74], [85.6, -43, 12, 4.6, 'broad', 0.76], [92.4, -42, 13, 4.8, 'fine', 0.86], [101.6, -21.6, 13, 4.4, 'broad', 0.68], [96.6, -46, 11, 4.2, 'broad', 0.8], [87.4, -49.6, 10, 3.8, 'broad', 0.85], [69.6, -47, 13, 5, 'broad', 0.72], [66, -31, 14, 5.4, 'banyan', 0.7], [79.6, -49.4, 11, 4.2, 'fine', 0.86], [66.4, -21.6, 13, 4.8, 'broad', 0.72],
  // opposite side
  [83.6, 14, 10.8, 3.4, 'broad', 1.12, LOW], [76, 15.6, 9.8, 4.2, 'broad', 0.64, LOW], [80, 20, 12.2, 4.2, 'broad', 0.66, LOW], [67.6, 20.6, 10.5, 4.2, 'fine', 1.2, LOW], [70.6, 17.6, 10.7, 3.8, 'broad', 0.8, LOW], [89.5, 15.4, 10.2, 3.4, 'fine', 0.95, LOW], [93.4, 16, 7.6, 2.6, 'broad', 0.8, LOW], [72, 30, 13, 5, 'broad', 0.72, LOW], [78, 28.6, 11.6, 4.2, 'banyan', 0.7, LOW], [86, 24, 7.6, 2.8, 'broad', 0.7, LOW], [84.6, 34, 5.6, 2.8, 'broad', 0.74, LOW], [92, 36, 14, 4.8, 'broad', 0.76],
  [75, 42, 7.8, 4, 'broad', 0.76, LOW], [88, 46, 14, 5, 'broad', 0.8], [71.6, 52, 12, 4.4, 'broad', 0.8], [80, 56, 13, 4.8, 'fine', 0.9], [94.6, 44, 13, 4.6, 'broad', 0.8], [41.5, 20.4, 15.6, 5.8, 'broad', 0.62], [46.4, 16.4, 8, 2.6, 'broad', 1.3], [66.2, 23, 8.4, 3, 'broad', 0.85], [67.4, 32, 9.4, 3.6, 'broad', 0.78], [68.4, 42, 8.3, 3, 'broad', 0.9, LOW], [69.4, 51.5, 8.6, 3.2, 'fine', 0.95], [38.6, 25.4, 12, 4, 'broad', 0.74],
];
/** Coconut palms: e, n, height to the crown. */
export const PALMS = [[43.2, -15.5, 11.4], [80.6, -17, 14.2], [101.4, -27.6, 12.4], [34.2, 27.8, 12.4], [81, 61, 14], [88, 64, 15], [76, 67, 13], [93, 74, 16], [100, 80, 16], [106, 78, 14]];

export default {
  id: 'junction', label: 'Court Road entrance', source: 'junction',
  roads: [
    // Court Road carries on in court.data.js, KRR Road in bunts.data.js; the pieces meet end to end.
    { id: 'court-1', name: 'Court Road', pts: court, left: -EDGE.kerbL, right: EDGE.kerbR, surface: 'concrete', foot: {}, basis: { line: 'measured', width: 'measured', height: 'measured' } },
    { id: 'krr-1', name: 'KRR Road', pts: KRR.filter(([e]) => e < 90).map(([e, n]) => [e, n, krrFall(e)]), left: 6.6, right: 7.4, kerbLeft: [[6, 6.6], [13, 5.3], [19, 4.75], [33, 4.7], [59, 4.2], [88, 4.9], [104, 6.6]] /* the kerb on the north steps in opposite the ITI: read from the lamps and the forecourts there (court.krrnorth.data.js), good to about 0.3 m; found by manasshettyn */, surface: 'worn', foot: {}, basis: { line: 'measured', width: 'measured', height: 'measured' } },
  ],
  lamps: [...LAMPS.map((l) => ({ ...l, basis: 'seen', drawn: true })), // drawn by src/street.js
    { e: 81.5, n: 10.4, H: 6.8, arm: 175, basis: 'measured' }, { e: 67.9, n: -5.6, H: 5.3, arm: 5, basis: 'measured' }],
  areas: [
    { p: [[-152, -4], [-60, -5], [-34, -6], [-34, -9.4], [-60, -10], [-90, -9.8], [-121, -10.2], [-152, -9.4]], surface: 'concrete' }, // KRR Road below the ITI is concrete right to the kerb (Street View May 2025)
    // north verge before Mahendra Arcade and Radha Medicals: old tar under brown dust, not red soil; the walk goes on along the wall to Gate 7
    { p: [[-34, 4.4], [-10, 4.6], [10, 5], [24.4, 5.8], [58.4, 6.4], [58.4, 8], [24.4, 7.4], [24.4, 10.9], [11, 10.9], [6.4, 8.6], [-1, 8.4], [-4, 10.4], [-34, 10.4]], surface: 'worn' },
    { p: [[18, -8.2], [15.8, -9.1], [8, -12.4], [5, -15.4], [6.4, -15.9], [9, -14.4], [17.4, -10]], surface: 'concrete' },
    { p: [...LANE.left, ...LANE.right.slice().reverse()], surface: 'concrete' }, { p: [[56.6, 6.2], [73, 7], [73, 9], [66, 9.6], [62.6, 10.4], [58.6, 9]], surface: 'worn' }, // the mouth is grey right across, brown dust to its right
    // the school drive behind Gate 6: grey interlocking blocks, forking round the terrace
    { p: [[84.3, -7.4], [89.1, -7.2], [90.6, -12], [92.4, -17], [98.6, -24], [104, -30], [103.8, -35.6], [96.6, -34], [96.8, -28.4], [89.9, -17], [84.6, -17], [79.4, -27], [75.4, -36], [70, -44], [66, -42], [72.4, -32], [78.2, -22], [82, -14], [83.9, -10]], surface: 'cobble' },
    // paver yard of the flats with the round towers
    { p: [[34, 27.6], [60.9, 27.4], [63.6, 47], [64.6, 59], [60, 58.4], [56.4, 33.6], [35, 36.8]], surface: 'cobble' },
    { p: [[84.2, -4.9], [89.8, -4.7], [89.4, -7.6], [84.2, -7.8]], surface: 'concrete' },
  ],
  marks: [
    // two joints half a metre apart along the middle of the road (films of 2026), and the bare ground under the trees that reaches over the edge of the road (May 2025)
    ...[7.1, 7.6].map((d) => ({ k: 'joint', pts: [[-137, 5.7 - d], [-126, 4.9 - d], [-114, 3 - d], [-104, 3 - d], [-90, 2.9 - d], [-76, 4.2 - d], [-60, 4.7 - d]] })),
    { k: 'silt', pts: [[-71, 5.6], [-62, 5.2], [-52, 5.4]], w: 1, c: '128,92,68' }, { k: 'silt', pts: [[-68, 6.4], [-60, 6.4], [-50, 6.6]], w: 1, c: '128,92,68' },
    { k: 'silt', pts: [[-9, 6.6], [-4, 7], [2, 6.6], [10, 7], [18, 7.3], [24, 7.4]], w: 0.8, c: '112,92,74' }, { k: 'silt', pts: [[-6, 8.6], [-1.6, 7.4], [4, 7.1]], w: 0.9, c: '96,78,62' }, { k: 'silt', pts: [[11, 9.2], [17, 9], [23, 9]], w: 0.7, c: '104,86,70' }, { k: 'silt', pts: [[16.4, -9.8], [9, -13.8], [6, -15.6]], w: 0.5, c: '86,70,56' },
    // seams and cross joints of KRR Road, read off by sight lines (seams of the dark coarse strip, pale filled joints, single cross joints), west to east
    { k: 'joint', pts: [[-18, 1.7], [0, 2], [12, 2.4], [17, 2.5], [30, 3.1], [42, 3.7], [60, 4.1]] }, { k: 'joint', pts: [[8, -1.2], [20, -1.3], [42, -1.4], [44, -1.8], [52, -2.7], [57.6, -2.6]] }, { k: 'joint', pts: [[-15.6, -1.1], [-6.4, -1]] },
    { k: 'joint', pts: [[13.4, -1.7], [13.5, -3.7]] }, { k: 'joint', pts: [[19.7, -1.1], [19.9, -2.9]] }, { k: 'joint', pts: [[28.6, 3], [28.8, -1.3]] }, { k: 'joint', pts: [[36.9, 3.4], [37.2, -4.4]] }, { k: 'joint', pts: [[45.2, 0.6], [45.4, -3]] }, { k: 'joint', pts: [[47.6, 0.6], [47.8, -3.4]] }, { k: 'joint', pts: [[55.7, 4], [55.9, -2.6]] }, { k: 'joint', pts: [[-6.4, 2.2], [-6.3, -3.7]] }, { k: 'joint', pts: [[4.9, 2], [5.1, -3.4]] },
    ...[[[44, 0.6], [48.2, 0.6]], [[44, -0.1], [48.2, -0.1]], [[-16, -1.65], [-13.6, -1.65]], [[-10.2, 2.2], [-5, 2.2]], [[-10.7, -1], [-6.4, -1]]].map((pts) => ({ k: 'paint', pts, w: 0.08, a: 0.7, c: 'rgba(190,176,152,.55)' })),
    { k: 'crack', pts: [[-0.5, -6.1], [-0.3, -4.7], [-0.5, -3.3]] }, { k: 'crack', pts: [[-3, -10.4], [-3.5, -8.3]] }, { k: 'crack', pts: [[22, -4.6], [24.4, -4.1], [26, -4.9]] }, { k: 'crack', pts: [[33.4, 4.6], [35, 5.8], [38, 6.1]] }, { k: 'crack', pts: [[50.4, -4], [53, -4.7], [55.4, -4.4]] },
    { k: 'patch', pts: [[30.2, -3.2], [33.4, -3.1], [33.4, -4.5], [30.1, -4.6]], c: 'rgba(66,58,52,.45)' }, { k: 'patch', pts: [[9.6, 3.2], [11.4, 3.3], [11.3, 4.6], [9.6, 4.5]], c: 'rgba(66,58,52,.4)' }, 
    { k: 'silt', pts: [[0.1, -5.6], [-2, -6.6], [-6.9, -8.4], [-12, -8.8]], w: 1.2, c: '146,84,56' }, { k: 'silt', pts: [[4, 5.6], [13, 6], [19, 7], [24, 7]], w: 0.7, c: '120,98,80' }, { k: 'silt', pts: [[24, 6.8], [34, 7], [46, 7.1], [60, 7.8]], w: 0.45, c: '108,88,72' }, { k: 'silt', pts: [[17, -7], [30, -6.6], [44, -7.4], [57, -6.4]], w: 0.45, c: '92,74,60' }, { k: 'silt', pts: [[25, 7.1], [29, 7], [33, 7.2]], w: 0.5, c: '134,112,94' },
    { k: 'joint', pts: [[60, 4.1], [63, 4.3], [72, 4.9], [82, 5.5], [90, 6.5]] }, { k: 'joint', pts: [[60, -0.4], [62.7, -1.2], [66, -1.7], [75, -1.4], [84, -1]] }, { k: 'joint', pts: [[63.2, 0.8], [63.4, -2.5]] }, { k: 'joint', pts: [[85.5, 2.5], [85.7, -1.7]] }, { k: 'joint', pts: [[74.1, 3.1], [74.4, -1.5]] },
    { k: 'paint', pts: [[64, 1.05], [66, 1.05]], w: 0.07, a: 0.5, c: 'rgba(186,172,150,.5)' }, { k: 'paint', pts: [[82, 1.2], [88, 1.4], [94, 1.6]], w: 0.07, a: 0.5, c: 'rgba(186,172,150,.5)' }, { k: 'paint', pts: [[84, 2.5], [88, 2.5]], w: 0.07, a: 0.5, c: 'rgba(186,172,150,.5)' },
    { k: 'crack', pts: [[68, 3], [70, 2.2], [71.4, 0.6]] }, { k: 'crack', pts: [[79, -1], [80.6, -2.2], [83.4, -2.4]] }, { k: 'patch', pts: [[76.4, -3.6], [79, -3.4], [79, -4.6], [76.3, -4.7]], c: 'rgba(70,62,56,.5)' }, 
    // red soil and dust: north verge with the puddle, south wall foot, the broken sill of the gate
    { k: 'silt', pts: [[62.4, 8.2], [66, 8.4], [69, 8.6], [74, 7.8]], w: 1.3, c: '122,98,80' }, { k: 'silt', pts: [[74, 7.6], [78, 8.2], [83, 8.6], [88, 8.8]], w: 2, c: '116,92,75' }, { k: 'silt', pts: [[75, 7.2], [82, 7.6], [90, 8.4], [96, 9.2]], w: 1.8, c: '122,98,80' }, { k: 'silt', pts: [[64, 9.4], [70, 8.6], [74, 8.4]], w: 1.4, c: '112,90,72' }, { k: 'silt', pts: [[76, 9], [84, 9.6], [92, 10.2]], w: 1.4, c: '104,82,66' }, { k: 'silt', pts: [[75, 6.6], [80, 6.8], [88, 7.8], [96, 9.6]], w: 0.9, c: '120,90,68' }, { k: 'silt', pts: [[60, -4.6], [66, -5.2], [72, -5.2], [80, -4.8]], w: 1, c: '92,72,56' }, { k: 'silt', pts: [[79.6, -5.4], [82, -5.6], [84, -5.4]], w: 0.8, c: '118,86,66' }, { k: 'silt', pts: [[84.4, -3.9], [87.6, -3.5]], w: 0.5, c: '126,96,74' },
    { k: 'break', pts: [[84.4, -5], [86, -4.7], [87.8, -4.9], [89.6, -4.8], [89.2, -5.9], [87, -5.6], [85, -5.9]], c: 'rgba(126,104,86,.8)' }, { k: 'crack', pts: [[86.4, -5], [86.9, -6.4], [86.5, -7.6]] }, { k: 'crack', pts: [[84.6, -6.6], [86.7, -6.5], [89, -6.7]] }, { k: 'stain', pts: [[76.4, 6.6], [80.8, 7]], w: 1.3, c: '58,40,30' },
    // the lane: poured in bays, a strip drain under the yellow wall
    ...[13.5, 18.2, 21.9, 26.8, 31, 35.4, 40.7, 45.1, 49.6, 54.8, 59.3, 64].map((n) => { const f = (P) => { let i = 1; while (i < P.length - 1 && P[i][1] < n) i++; const [a, b] = [P[i - 1], P[i]], t = (n - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; }; return { k: 'joint', pts: [[f(LANE.left), n], [f(LANE.right), n + 0.25]] }; }), { k: 'silt', pts: [[62.6, 13], [63, 22], [64, 32], [65.8, 48]], w: 0.5, c: '96,80,62' },
  ],
  buildings: [
    { id: 'kiosk', name: 'Tiled kiosk', p: [[29.7, 10.4], [35.1, 11.2], [33.9, 19.8], [28.5, 19]], custom: true, fl: 1, gh: 3, fh: 3, basis: 'measured' },
    { id: 'shivika', name: 'Shivika Technologies and snack shop', p: [[49.2, 10.3], [57.6, 9.9], [57.9, 16.4], [49.5, 16.8]], custom: true, fl: 2, gh: 2.5, fh: 2, basis: 'measured' },
    { id: 'towerflats', name: 'Flats with round towers', p: [[35, 36.4], [56.1, 33.1], [60, 57.8], [38.9, 61.1]], custom: true, fl: 8, gh: 1.6, fh: 3.2, basis: 'measured' },
    { id: 'brickshed', name: 'Laterite block shed', p: [[64, 12.2], [74, 8.8], [75.9, 14.5], [65.9, 17.9]], custom: true, fl: 1, gh: 3, fh: 3, basis: 'measured' },
    { id: 'collegecream', name: 'College building behind the wall', p: [[39.9, -31.7], [17.8, -22.5], [12.8, -34.5], [34.9, -43.7]], custom: true, fl: 4, gh: 3, fh: 3, basis: 'measured' },
    { id: 'collegetan', name: 'Tan college block', p: [[63.2, -24.7], [54.8, -19.5], [37.4, -47.5], [45.8, -52.7]], custom: true, fl: 3, gh: 3.2, fh: 3.2, basis: 'measured' },
    { id: 'redshed', name: 'Sheet-roofed shed behind the college wall', p: [[75.8, -9.3], [61.2, -9.8], [61.5, -18.8], [76.1, -18.3]], custom: true, fl: 1, gh: 3.4, fh: 3.4, basis: 'measured' },
    { id: 'primaryschool', name: 'St Aloysius Higher Primary School', p: [[103.7, -53.5], [75.2, -56.4], [74.3, -65], [102.8, -62.1]], custom: true, fl: 2, gh: 3.4, fh: 3.4, basis: 'measured' },
    { id: 'schoolwest', name: 'School, west wing', p: [[74, -60], [55.2, -61.9], [54.5, -68.9], [73.3, -67]], custom: true, fl: 2, gh: 3, fh: 3.1, basis: 'seen' },
    { id: 'lanehouse', name: 'White house up the lane', p: [[63.6, 70.4], [65.6, 80.6], [56.8, 82.3], [54.8, 72.1]], custom: true, fl: 2, gh: 3.1, fh: 3.1, basis: 'seen' },
    { id: 'eatingshed', name: 'Eating house up the lane', p: [[74, 83], [71.4, 73.4], [79.1, 71.3], [81.7, 80.9]], custom: true, fl: 1, gh: 3.4, fh: 3.4, basis: 'seen' },
    { id: 'laneend', name: 'Flats at the end of the lane', p: [[61, 88], [69.4, 89.4], [67.9, 98.4], [59.5, 97]], fl: 3, gh: 3, fh: 3, style: 'balcony', bay: 2.8, wall: '#dccfae', trim: '#efe6d0', glass: '#4b5558', roof: 'flat', shops: 0, basis: 'seen' },
    { id: 'farflats', name: 'Pale building beyond the trees', p: [[91, 98], [105, 99], [104.1, 111], [90.1, 110]], custom: true, fl: 6, gh: 3.1, fh: 3.1, basis: 'estimated' },
  ],
  standing: [
    ['hatch', 67.8, 6.6, 84, { color: '#e4e5e2' }], ['suv', 72.3, 6.3, 88, { color: '#9d2126' }], ['hatch', 84.8, 8.2, 79, { color: '#7d8285' }], ['hatch', 51.1, 6.2, 91, { color: '#dfe1df' }],
    ['scooter', 59.4, 33.6, 100], ['bike', 59.8, 36.4, 96], ['hatch', 65.6, 57, 12, { color: '#23262b' }], ['hatch', 57.6, 30.6, 175, { color: '#b9bdbf' }],
    // north side by the salon sign: an auto and a hatchback nose out, a dark car nose in; bikes and scooters before Radha Medicals and at the yard gate
    ['auto', -5.5, 8.2, 165, { empty: true }], ['hatch', -8.4, 7.5, 158, { color: '#e2e4e3' }], ['scooter', -1.3, 6, 250], ['bike', 4.6, 6.5, 262],
    // Along the left wall above the ITI, as they stood in May 2025 seen from (-110.5, -69.8): a car beside the camera, a white sedan, a white hatchback facing down, an auto, a dark car
    ...[['hatch', 128.4, 0, '#dfe1e0'], ['sedan', 135.6, 0, '#e8e9e7'], ['hatch', 144.2, 180, '#e4e5e3'], ['auto', 149.6, 0], ['suv', 155.2, 0, '#23262b']].map(([k, s, turn, color]) => { const [e, n, yaw] = courtPoint(s, EDGE.kerbL + (k === 'auto' ? 0.95 : 0.8)); return [k, e, n, yaw * 180 / Math.PI + turn, color ? { color } : {}]; }),
  ],
  lids: [{ e: 25.9, n: 7.9, kind: 'plate', w: 0.7, l: 0.9 }, { e: 32.2, n: 8, kind: 'plate', w: 0.7, l: 0.9 }, { e: 38.2, n: 8.2, kind: 'plate', w: 0.7, l: 1.1 }, { e: 44.2, n: 8.2, kind: 'plate', w: 0.7, l: 1.1 }], // concrete covers in the tiled walk, north side, May 2025
  poles: [],
  views: {
    school: { label: 'Gate 6 and the primary school', e: 79.8, n: 3.3, heading: 166, pitch: 8 }, opposite: { label: 'Poster fence opposite Gate 6', e: 79.8, n: 3.3, heading: 346, pitch: 8 }, lane: { label: 'Lane beside the round towers', e: 59.4, n: 2.2, heading: 5, pitch: 8 },
  },
};
