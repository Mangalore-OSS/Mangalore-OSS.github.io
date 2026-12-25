// Court Road from the first bend, over the top by the courts. The way down to KS Rao Road is in bishop.data.js.
// Street View (May 2025), looked at 22 Dec 2026; links: src/data/sources.js, `court`. Heights from the reported camera altitudes (about 1 m).
import { COURT_LENGTH, courtHeight } from '../site.js';
// Slab joints, cracks and stains read off the pictures, metre by metre (north of the first junction's own ground they are drawn by src/ground.js)
const J = (...pts) => ({ k: 'joint', pts, w: 0.022 }), MARKS = [
  J([-252.7, -70.6], [-254, -74.6], [-255.5, -78.8]), J([-256.8, -72.6], [-252.1, -75.6], [-243, -80.6], [-233, -86]), J([-254.4, -75.8], [-255, -81.8]), J([-259.5, -75.2], [-261.2, -81.8]), J([-254.9, -79.4], [-259.8, -75.7]), J([-268.7, -80.7], [-263, -74.7]), J([-269.5, -76.6], [-263.9, -75.4], [-259.8, -75.7]),
  J([-261.8, -65.1], [-259.7, -68.4], [-258.6, -71]), J([-253.3, -67.4], [-251.9, -66.8]), J([-261.8, -71], [-264.6, -68.4], [-268, -65.8]), J([-261.6, -62.4], [-261.4, -65.4], [-259.6, -68.3]), J([-248.2, -57], [-250.2, -61.4], [-251, -66.2]), J([-240.4, -56], [-241.8, -65.6]),
  J([-223.1, -62.3], [-227.1, -61.2], [-232.8, -59.9]), J([-222.8, -67.1], [-222.1, -64.7], [-220.9, -58.4]), J([-211, -66.4], [-223.1, -62.3]), J([-228.6, -66.8], [-227.1, -61.2], [-225.8, -56.2]), { k: 'crack', pts: [[-192.8, -71.2], [-192, -70.7], [-191.4, -70.5], [-190.4, -70.2], [-188.6, -70.4]], w: 0.05 }, { k: 'crack', pts: [[-256.4, -66.8], [-255.2, -64.2], [-255.9, -61.8]], w: 0.04 },
  { k: 'stain', pts: [[-160, -84.6], [-170, -83.8], [-184, -80.6], [-196, -76]], w: 1, a: 0.3 }, { k: 'silt', pts: [[-150, -85.4], [-164, -84.8], [-178, -83], [-190, -79], [-200, -75.2], [-212, -71], [-224, -67.8]], w: 0.45, c: '112,82,58' }, { k: 'silt', pts: [[-222, -56.6], [-230, -54.8], [-238, -54.4]], w: 1.2, c: '118,80,56' }, { k: 'silt', pts: [[-240, -57], [-250, -58.4], [-258, -61.6], [-266, -65.8], [-272, -70.8]], w: 0.9, c: '126,96,70' }, { k: 'silt', pts: [[-268, -81.6], [-262, -81.8], [-254, -81.8], [-247, -83.6]], w: 0.5, c: '122,86,60' },
];
const M = { line: 'measured', width: 'estimated', height: 'measured' };
export default {
  id: 'court', label: 'Court Road', source: 'court',
  roads: [
    { id: 'court-2', name: 'Court Road', pts: [[-157, -79.8, courtHeight(COURT_LENGTH)], [-173, -78, 15.7], [-190.1, -73.2, 17], [-199, -69.4, 17.6]], left: 5.9, right: 3.55, surface: 'concrete', foot: { l: { w: 1.35, mat: 'slab' }, r: { w: 1.6, mat: 'slab' } }, flatL: 2.4, flatR: 3, basis: M },
    { id: 'court-3', name: 'Court Road', pts: [[-199, -69.4, 17.6], [-218.5, -62.9, 18.2], [-240, -60, 19.7], [-258.9, -70, 20.9], [-272, -84, 19.8]], left: 6, right: 4.6, surface: 'concrete', foot: { l: { w: 1.5, mat: 'slab', to: 41 } }, flatL: 4, flatR: 6, basis: M },
    // The apron at the bend is far wider than the road: two more strips of the same concrete, inside and outside the curve
    { id: 'court-apron-in', name: 'Court Road, inside of the bend', pts: [[-253.5, -78.6, 21.5], [-259.5, -78.7, 20.9], [-267, -79, 20.2]], left: 3.4, right: 3.4, surface: 'concrete', verge: 0.2, foot: {}, flatL: 3, flatR: 2, basis: { line: 'measured', width: 'measured', height: 'estimated' } },
    { id: 'court-apron-out', name: 'Court Road, outside of the bend', pts: [[-244.5, -60, 20], [-253, -61.2, 20.5], [-261, -64.6, 20.8], [-269.5, -71.6, 20.2]], left: 3.4, right: 3.4, surface: 'concrete', foot: {}, flatL: 2, flatR: 4, basis: { line: 'measured', width: 'measured', height: 'estimated' } },
    { id: 'courts-lane', name: 'Lane to the District Courts', pts: [[-257.4, -71, 20.95], [-249.6, -75.2, 21.6], [-232, -84.6, 23.1]], left: 4.6, right: 4.9, surface: 'concrete', grey: 0.001, foot: {}, flatL: 5, flatR: 4, basis: { line: 'seen', width: 'measured', height: 'seen' } },
    { id: 'courts-lane-2', name: 'Lane to the District Courts', pts: [[-232, -84.6, 23.1], [-213, -92.6, 24.3], [-190, -98.2, 25], [-175, -102.3, 25.2], [-160, -106.6, 25.2], [-144, -109.8, 25.2]], left: 5.6, right: 4.9, bare: true, surface: 'concrete', foot: {}, flatL: 1.4, blend: 4, flatR: 4, basis: { line: 'seen', width: 'estimated', height: 'seen' } },
  ],
  lamps: [
    { e: -104, n: -11.6, H: 6.5, arm: 5, basis: 'measured' }, // KRR Road in front of the ITI (Street View cuPXbnNA, 215 degrees)
    { e: -153.5, n: -73.4, H: 8.8, arm: 175, basis: 'seen' }, { e: -168.6, n: -85.6, H: 8.6, arm: 5, basis: 'seen' }, { e: -184.4, n: -83.2, H: 8.6, arm: 15, basis: 'seen' }, { e: -226, n: -52.4, H: 9, arm: 195, basis: 'seen' }, { e: -246.6, n: -54, H: 8.4, arm: 200, basis: 'seen' }, { e: -274, n: -69.4, H: 8.8, arm: 140, basis: 'seen' },
  ],
  buildings: [
    { id: 'itihall', name: 'Hall and gate of the St Aloysius ITI', p: [[-74.3, -26.9], [-32.9, -21.8], [-27, -19.2], [-27.6, -11.2], [-75, -17]], custom: true, fl: 0, gh: 4, basis: 'measured' },
    { id: 'iticanteen', name: 'ITI canteen', p: [[-96.4, -50.3], [-83, -44.3], [-87.8, -33.4], [-101, -39.4]], custom: true, fl: 0, gh: 3, basis: 'measured' },
    { id: 'itiblock', name: 'ITI classroom block', p: [[-147.8, -65.9], [-98.8, -49], [-102.8, -37.4], [-151.8, -54.3]], custom: true, fl: 1, gh: 3.9, fh: 3.3, basis: 'measured' },
    { id: 'itimain', name: 'St Aloysius ITI', p: [[-100.9, -20.7], [-142.8, -18.2], [-143.6, -31.7], [-101.7, -34.2]], custom: true, fl: 4, gh: 3.25, fh: 3.7, basis: 'measured' },
    { id: 'whiteframe', name: 'White concrete frame across KRR Road', p: [[-132, 10.6], [-107, 22.4], [-87.5, 63], [-100, 69], [-136, 30]], custom: true, fl: 4, gh: 4, fh: 4, basis: 'seen' },
    { id: 'courtsoffice', name: 'Site of the old District Court, taken down in autumn 2026', p: [[-224.2, -95.3], [-250, -84.4], [-255.6, -97.6], [-229.6, -108.6]], custom: true, fl: 0, gh: 3.5, basis: 'measured' },
    { id: 'courts', name: 'District and Sessions Court, new court complex', p: [[-137.6, -116], [-201.5, -109], [-208, -136.8], [-138.5, -152.3]], custom: true, fl: 6, gh: 3.85, fh: 3.85, basis: 'measured' }, // outline in full: OUTLINE in courts.block.js
  ],
  walls: [
    { along: 'court-1', side: 'R', off: 1.5, from: 149.5, to: 174.4, h: 1.6, thick: 0.28, mat: 'plaster', color: '#8b7a66' },
    { along: 'court-2', side: 'R', off: 1.75, from: 0, to: 44, h: 1.3, thick: 0.28, mat: 'plaster', color: '#8f7f6b', note: 'low plastered wall, black with rain, lichen on top' },
    { pts: [[-198.9, -63.9], [-204, -62.6], [-210, -60], [-215.2, -58.2], [-219.6, -56.9], [-221.8, -52.6], [-226.6, -51.2], [-233, -50.2], [-241, -51.6]], h: 1.3, thick: 0.28, mat: 'plaster', color: '#8f7f6b', note: 'steps back behind the rain tree' },
  ],
  pads: [{ p: [[-253.4, -85.8], [-266.6, -85.9], [-270.4, -88.6], [-264.4, -89.6], [-264.4, -87.6], [-253.4, -87.4]], h: 22.35 }, { p: [[-250.6, -86.2], [-253.2, -88.6], [-264.2, -88.8], [-266, -101], [-229.6, -109.6], [-224.4, -96.8]], h: 23.7 }],
  trees: [
    ...[[-166, -84], [-176, -83], [-187, -82], [-170, -66], [-181, -63], [-192, -60], [-204, -56], [-240, -49], [-283, -82]].map(([e, n], i) => ({ e, n, kind: ['broad', 'fine', 'banyan'][i % 3], s: 0.95 + ((i * 7) % 5) * 0.08 })),
  ],
  // Close growth on the banks: [road, side, from, to, nearest and furthest metres from the road edge, metres between trees]
  woods: [['court-2', 'L', 0, 43, 5.5, 26, 4.4], ['court-2', 'R', 0, 43, 3, 24, 4.6], ['court-3', 'L', 0, 38, 3.8, 12, 4.4], ['court-3', 'R', 0, 84, 8, 28, 5]],
  parked: [['court-2', 'L', 3, 42, 'cars'], ['court-3', 'L', 6, 12, 'cars'], ['court-3', 'L', 27, 35, 'cars']],
  standing: [['suv', -262.9, -63.8, 247, { color: '#e4e4e1' }], ['scooter', -257.9, -81.1, 285, { color: '#d9dadb' }]],
  areas: [{ surface: 'concrete', p: [[-271, -84], [-275, -78], [-272.4, -70], [-265.8, -65], [-260.2, -61.6], [-253.6, -57.8], [-246, -56.6], [-238, -56], [-228, -55.4], [-214, -59.4], [-214, -62], [-238, -62], [-252, -70], [-247, -78], [-250, -82.6], [-257, -82.6], [-265.6, -82]] }],
  marks: MARKS,
  views: { courttop: { label: 'Top of Court Road', e: -258.9, n: -71.4, heading: 225 } },
};
