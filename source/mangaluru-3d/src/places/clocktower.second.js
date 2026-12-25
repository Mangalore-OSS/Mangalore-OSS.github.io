// Second row and missing houses between Hampankatta and the clock tower: what stands in the gaps of the front row and behind it. Records only, drawn by mgroad.kit.js like the front row.
// Seen (Street View, May 2025, looked at on 24 December 2026; lines in survey/statebank/s15 and s6): that a house stands there, its kind, floors and colours where a line names them.
// Estimated: every outline and depth, and all houses marked `behind`, of which the pictures show only roofs and upper floors.
const pano = (id, h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&heading=${h}`;
export const LOOKS = { J19: pano('QBRtRdLv0phnuoCu9zZJlQ', 280), W2: pano('XzZav8lR-0jyW-RizDjMlA', 330) };
/** Quad from its front line (left end first, seen from the road) and its depth. */
const quad = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * d, y = (b[0] - a[0]) / L * d, r = (v) => +v.toFixed(1); return [a, b, [r(b[0] + x), r(b[1] + y)], [r(a[0] + x), r(a[1] + y)]]; };
const house = (id, name, p, fl, gh, fh, look, more = {}) => ({ id, name, p, custom: true, fl, gh, fh, basis: 'estimated', look: { tanks: 1, ...look }, ...more });
const behind = (id, a, b, d, fl, look) => house(id, 'House in the second row', quad(a, b, d), fl, 3.6, 3.1, { side: 'win', ...look, rows: [['blank', 3.6], ...Array.from({ length: fl }, () => look.row || ['win', 3.1, { bay: 3.3, w: 1.6 }])] });
const frame = (id, name, p, fl, seed) => house(id, name, p, fl, 3.4, 3.2, { wall: '#8f8b82', trim: '#7c786f', seed, age: 2.4, side: 'blank', roof: 'none', rows: Array.from({ length: fl + 1 }, () => ['open', 3.2, { in: 3.6, bay: 4 }]) });

export const HOUSES = [
  // the closed row between the corner building and the red tower (J19, heading 280)
  house('ctbalcony', 'White house of three storeys with balconies', [[-579.6, -1152.2], [-573.4, -1149.4], [-587.6, -1135.4], [-590.4, -1140.2]], 2, 3.8, 3.2, { wall: '#dbd8cd', trim: '#c2bdae', seed: 6231, age: 2.2, side: 'win', rows: [['shops', 3.8, { list: ['stores', 'cloth'], bh: 0.8, step: 0.2, awn: '#3f6f9c', t: [['STORES', null, '#8c2a2a', '#fff'], ['BAGS', null, '#23407f', '#fff']] }], ['balc', 3.2, { n: 2, w: 0.86, para: '#cfcabb' }], ['balc', 3.2, { n: 2, w: 0.86, bars: '#5a5650' }]] }, { link: LOOKS.J19 }),
  house('ctgreenboard', 'Two-storey house behind a green board', [[-590.9, -1157.3], [-580.2, -1152.5], [-591, -1140.6], [-600, -1141.2]], 1, 3.8, 3.4, { wall: '#b9b3a2', trim: '#8f897b', seed: 6232, age: 2.4, side: 'win', roof: 'sheet', roofc: '#7d7a72', up: 0.8, rows: [['shops', 3.8, { list: ['cloth', 'stores', 'cloth'], bh: 0.5, step: 0.2, awn: '#2f6fb0' }], ['blank', 3.4]] }, { link: LOOKS.J19 }),
  // behind the corner building: an unfinished grey frame of five floors
  frame('ctframe5', 'Unfinished frame of five floors', quad([-608.5, -1130], [-596, -1124.4], 11), 4, 6233),
  // behind the red tower, left to right (W2, heading 330)
  frame('ctframe2', 'Raw concrete frame behind the way under the road', quad([-655, -1172], [-643, -1166], 12), 2, 6234),
  house('ctwhite4', 'White block of four storeys', quad([-640.6, -1164.6], [-630.6, -1160], 9), 3, 3.6, 3.2, { wall: '#dedcd3', trim: '#bfbbaf', seed: 6235, age: 1.8, side: 'win', rows: [['blank', 3.6], ['win', 3.2, { bay: 3.2 }], ['win', 3.2, { bay: 3.2 }], ['win', 3.2, { bay: 3.2 }]] }, { link: LOOKS.W2 }),
  // roofs and upper floors behind the front row, north to south
  behind('ctb1', [-414, -946], [-402, -932.6], 8.6, 1, { wall: '#b9ad94', trim: '#93886f', seed: 6240, age: 2.8, roof: 'hip', roofc: '#96543e' }),
  behind('ctb2', [-437.4, -957], [-426.6, -945.2], 8.6, 3, { wall: '#d6d2c6', trim: '#b5afa0', seed: 6241, age: 2.2 }),
  behind('ctb3', [-487, -1005], [-473.4, -981.6], 10, 4, { wall: '#cfcbc0', trim: '#a9a496', seed: 6242, age: 2, tanks: 2 }),
  behind('ctb4', [-506, -1036], [-493.6, -1015], 9, 1, { wall: '#c4b594', trim: '#9b8c6b', seed: 6243, age: 3, roof: 'hip', roofc: '#8f4a38' }),
  frame('ctb5', 'Concrete frame in the second row', quad([-512.4, -1049.6], [-506.4, -1039.4], 9), 3, 6244),
  behind('ctb6', [-526.6, -1085], [-517.6, -1070], 8.6, 3, { wall: '#d9d6cc', trim: '#b9b4a6', seed: 6245, age: 2.4 }),
  // no house between this one and the burnt ruin: big trees stand there (clocktower.trees.js)
  // white building with columns behind the fence of Gandhi Park (J19, heading 195; s15 and s19, line 3): two storeys, about 60 m away, clear between the two groups of mast trees. Seen: that much. Estimated: its line, depth, how many columns.
  // It may be the Town Hall seen past the trees; that one stands 110 m from this place, so by the distance of both lines it is a house of its own. A picture from inside the park would settle it.
  // the white building with columns seen over the park fence at (-534.8, -1158.4) heading 195 is the Town Hall itself (bearings from two pictures cross there); the house once drawn in the park is gone
  // small brick-red house with a tiled roof on the far side of Maidan Road (J19, heading 195, at the left end)
  house('ctredhut', 'Small brick-red house with a tiled roof', quad([-504.4, -1220], [-506.6, -1227], 5), 0, 3.4, 3, { wall: '#96493a', trim: '#7d3a2e', seed: 6236, age: 1.8, side: 'win', roof: 'hip', roofc: '#a0583f', rows: [['win', 3.4, { n: 2, w: 1.1 }]] }, { link: pano('QBRtRdLv0phnuoCu9zZJlQ', 195) }),
];
