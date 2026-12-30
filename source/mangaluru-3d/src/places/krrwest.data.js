// KRR Road from Gate 6 of the college to the cream Medicare block: AJ Grand Hotel, the jewellers' block, Pramod Automobiles, the advocates' house.
// Street View (May 2025), looked at 22 Dec 2026; links: src/data/sources.js, `krrwest`. The road itself (krr-2) is in bunts.data.js. Models: krr.west.js.
export default {
  id: 'krrwest', label: 'KRR Road by AJ Grand Hotel', source: 'krrwest',
  areas: [
    { p: [[136.6, -2.6], [128, -3], [120, -3.2], [113.8, -3.6], [105.9, -4], [105.4, -8.4], [113.6, -8.9], [120, -8.4], [136.6, -8.6]], surface: 'concrete' }, // paver bays of the hotel
    { p: [[111.4, -8.7], [131, -7.8], [130.6, -10.4], [111.4, -13.6]], surface: 'concrete' },
    { p: [[99.6, 12.6], [121.4, 14.8], [121, 20], [100, 18]], surface: 'concrete' }, { p: [[130.6, 14.2], [141.2, 14.4], [140.4, 19.8], [131, 21]], surface: 'worn' },
    { p: [[141.6, -5.1], [174.8, -0.4], [174.4, 2.9], [150, 1.2], [141.2, -0.6]], surface: 'concrete' }, // parking in front of the Medicare block: about 6 m deep, cars nose out, no footpath (Street View May 2025, videos up to October 2026)
  ],
  lamps: [
    { e: 141.1, n: 15.6, H: 7.2, arm: 175, basis: 'measured' }, { e: 109.3, n: 13, H: 7.6, arm: 185, basis: 'measured' },
  ],
  clear: [[118, 0, 34]],
  lids: [{ e: 126.5, n: -4.8, kind: 'grate', w: 0.5, l: 1 }, { e: 116.3, n: -5.8, kind: 'grate', w: 0.5, l: 1 }], // in the forecourt of the hotel, May 2025
  marks: [
    { k: 'break', pts: [[143.6, 1.2], [149, 1.9], [154, 2.7], [160, 3.6], [166, 4.3], [171, 5], [170.8, 5.7], [165.4, 5.3], [159.4, 4.6], [153.6, 3.7], [148.6, 2.9], [143.8, 2.1]], c: 'rgba(134,98,74,.75)' }, ...[143.2, 145.9, 149.3, 153.9, 157.4, 161, 164.6].map((e) => ({ k: 'paint', pts: [[e, (e - 141) * 0.143 - 4.7], [e - 0.9, (e - 141) * 0.143 + 0.9]], w: 0.1, a: 0.5, c: '#c8983a' })),
    { k: 'joint', pts: [[107.4, 1.4], [111.4, 1.5], [118.8, 2.2]] }, { k: 'joint', pts: [[104.6, 2.9], [109.3, 3], [116, 3.7]] }, { k: 'joint', pts: [[109.6, 1.4], [109.2, 4.9]] },
    { k: 'patch', pts: [[110.4, 1.5], [112.6, 1.6], [112.5, 2.7], [110.4, 2.6]], c: 'rgba(120,92,72,.5)' }, 
    { k: 'break', pts: [[102.3, 0.6], [103.4, 0.8], [103.8, 1.5], [102.9, 1.6], [102.2, 1.2]] }, { k: 'break', pts: [[105.4, 12.3], [108.6, 12.6], [112.4, 13], [112, 13.7], [107.6, 13.4], [105.2, 13]], c: 'rgba(138,130,118,.7)' }, { k: 'break', pts: [[121.4, 13.6], [124.4, 13.8], [127.2, 14.2], [126.6, 14.8], [122.2, 14.4]], c: 'rgba(132,120,104,.7)' },
    { k: 'silt', pts: [[103, 13], [111, 13.7], [120, 14.2]], w: 0.4, c: '126,114,98' }, { k: 'silt', pts: [[120, 14.2], [131, 14.4], [140, 14.8]], w: 0.6, c: '124,100,76' }, { k: 'silt', pts: [[91, -4.6], [98, -4.9], [104.4, -5.4]], w: 0.8, c: '96,74,54' }, { k: 'silt', pts: [[107, -2.8], [114, -3], [121, -2.8]], w: 0.4, c: '110,88,68' }, { k: 'stain', pts: [[136, 15.4], [139, 17.6]], w: 1.8 }, { k: 'stain', pts: [[116.8, -5.2], [125.6, -5.4]], w: 1.4 }, { k: 'silt', pts: [[131.4, 16.6], [135, 15.6], [140, 15.8]], w: 1.4, c: '134,102,74' },
    { k: 'crack', pts: [[116.4, 6.2], [118.8, 7.4], [120, 9.8]] }, { k: 'crack', pts: [[128.2, 3.4], [131, 2.6], [132.4, 0.8]] }, { k: 'crack', pts: [[136.4, 9.8], [139.4, 10.4], [142.6, 9.6]] }, { k: 'joint', pts: [[133, 6.2], [146, 8.2], [158, 10.1]] }, { k: 'crack', pts: [[98.6, 7.6], [100.4, 9.4], [100.2, 11]] },
  ],
  buildings: [
    { id: 'laneflats', name: 'Grey flats at the end of the lane beside the hotel', p: [[141.6, -34], [136, -34.8], [137.6, -47], [143.2, -46.2]], fl: 4, gh: 3.4, fh: 3.1, style: 'balcony', bay: 2.8, wall: '#8d9296', trim: '#c9ccca', glass: '#3f484e', roof: 'flat', shops: 0, basis: 'seen' },
    { id: 'ajgrand', name: 'AJ Grand Hotel', p: [[130.4, -10.5], [111.4, -13.6], [116.2, -43.2], [135.2, -40.1]], custom: true, fl: 7, gh: 5.6, fh: 3.2, basis: 'measured' },
    { id: 'orra', name: 'Lotus Paradise Elite', p: [[100.3, 17.8], [120.4, 19.8], [118.7, 36.7], [98.6, 34.7]], custom: true, fl: 5, gh: 5.6, fh: 2.75, basis: 'measured' },
    { id: 'pramod', name: 'Pramod Automobiles', p: [[131.3, 20.8], [140.1, 19.6], [143.3, 43.4], [134.5, 44.6]], custom: true, fl: 3, gh: 4.9, fh: 3.2, basis: 'measured' },
    { id: 'advocates', name: 'Advocates’ house with a tea shop', p: [[144.4, 20], [155.6, 22.2], [152.7, 36.9], [141.5, 34.7]], custom: true, fl: 3, gh: 3.4, fh: 2.95, basis: 'measured' },
  ],
  trees: [
    // behind the sheet fence by the pizza sign: low, the cream tower at (56, 33) stands clear above them (pano mXILPJx3yuxCCKa8RmpuhQ (110.5, 6.6) heading 265, May 2025, looked 2026-12-30); sizes 1.3 to 1.8 before
    ...[[92, 17.6, 'broad', 0.6, 7], [95.8, 20, 'fine', 0.3, 3.5], [91.4, 25, 'broad', 0.42, 4.9], [96, 27, 'broad', 0.55, 6.4]].map(([e, n, kind, s, H]) => ({ e, n, kind, s, link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=mXILPJx3yuxCCKa8RmpuhQ&heading=305', map: { height_m: H, basis_height: 'estimated', seen: 'yes', looked: '2026-12-30', note: 'low tree behind the sheet fence; its top read against the cream tower behind it, May 2025; species not settled' } })), { e: 125, n: 29, kind: 'broad', s: 1 }, { e: 123.4, n: 34, kind: 'palm', s: 1.1 },
    // dark trees close behind the low college wall, leaning over the road
    { e: 100.6, n: -13.4, kind: 'broad', s: 2 }, { e: 97.4, n: -8.4, kind: 'fine', s: 2 }, { e: 93.4, n: -9.6, kind: 'broad', s: 2.1 }, { e: 102.2, n: -19, kind: 'fine', s: 1.9 },
  ],
  poles: [[147.2, 16.4], [141.3, 16.2], [120.7, 15.8], [92, 12.8]],
  standing: [
    ['hatch', 103.4, 15.4, 357, { color: '#232528' }], ['hatch', 106.1, 15.9, 349, { color: '#2b2d31' }], ['hatch', 111.7, 16.1, 2, { color: '#a3282b' }], ['suv', 114.8, 16.6, 353, { color: '#8e1f22' }], ['scooter', 109.3, 16.6, 4], ['bike', 117.2, 16.1, 344], ['bike', 101.2, 14.4, 12],
    ['suv', 96, 10.9, 82, { color: '#1f2124' }], ['hatch', 134.2, 17, 76, { color: '#3a3d42' }], ['bike', 138.6, 16.6, 28], ['hatch', 149.9, 18.3, 284, { color: '#86a045' }], ['bike', 143.5, 18.6, 336], ['scooter', 153.4, 19.2, 21],
    ['suv', 117.2, -5.8, 172, { color: '#dfe1e0' }], ['hatch', 122.9, -5.4, 181, { color: '#6d7276' }], ['bike', 106.7, -5.2, 193],
    ['mpv', 144.8, -1.6, 352, { color: '#eceded' }], ['suv', 147.6, -1.2, 341, { color: '#b9bec1' }], ['suv', 152.8, -0.6, 329, { color: '#1d1f22' }], ['hatch', 156.4, 0, 335, { color: '#a3a8ab' }], ['sedan', 171.6, 2.7, 262, { color: '#e9eaea' }], ['scooter', 150.2, -1.6, 338, { color: '#b3262b' }], ['scooter', 159, -0.4, 201], ['bike', 160.6, -0.1, 172], ['scooter', 161.6, 0.1, 186],
    // lane beside the hotel
    ['scooter', 140.4, -8.4, 101], ['bike', 140.3, -9.3, 87], ['scooter', 140.7, -10.4, 95], ['bike', 140.6, -11.2, 79], ['scooter', 141.1, -13.1, 104], ['bike', 141, -14, 92], ['scooter', 141.6, -17.4, 88], ['scooter', 165.4, 0.6, 197], ['bike', 166.5, 0.7, 180], ['bike', 168.2, 0.9, 171],
  ],
  views: { krrwest: { label: 'KRR Road by AJ Grand Hotel', e: 124, n: 6, heading: 250 } },
};
