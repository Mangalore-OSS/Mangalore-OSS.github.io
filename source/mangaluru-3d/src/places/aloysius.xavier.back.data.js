// Xavier Block, back wall (away from the road) and everything above the roof slab: measurements. Pure data.
// [film] https://www.youtube.com/watch?v=xLbXG3Nbcbo "Campus Tour | St Aloysius deemed to be University Mangalore", channel St Aloysius University Mangaluru, posted 2025-02-03, looked at 2026-12-23.
//   33-36 s (its caption says ARRUPE BLOCK, but the observatory stands on it and LCRI beside it): the whole back wall and all roofs from a drone. 4.6-5.9 s: the roofs and the top of the front from over the chapel. 20.4-24 s: the lower front.
// [sat] Google satellite picture, imagery 2026, 12.874045,74.845930. [insta] a photo post of 2019-02-10 (address left out, whose it is was not checked), pictures 1 and 2. [reel] https://www.instagram.com/reel/DgFYoDusr_1/ (2026-11-23), 50-53.5 s: under the arched roof: purple posts and trusses, tan and grey sheets with a clear one, orange floor, orange parapet with round red pots, wall of the south room with a louvred window. All looked at 2026-12-23.
// HOW: a camera was fitted to 25 ends of the beams at 34.5 s; what is left over is 1.8 of 1920 pixels. Scale: the length of the wall, 29.2 m [sat]. MEASURED so to about 0.15 m along the wall and 0.1 m in height, on the roof to about 0.7 m.
// The storeys come out at 3.80 m by that scale, against 3.55 m in aloysius.xavier.levels.js. Not settled; heights here are given for the storeys of 3.55 m, so that windows and floors fit each other.
// NOT SHOWN: storey b4 and the right half of b3 (below the picture; drawn like the storey above, ESTIMATED), how deep the slot is behind its first 3.8 m, the south wall, how one gets from f4 to the roof slab.

/** Windows, x from the corner at LCRI to the right as seen from outside, y above the floor of that storey. t: with top lights. */
const row = (y0, y1, ...x) => x.map(([a, b]) => [a, y0, b, y1]);
const FULL = [[0.6, 2.85], [4.25, 6.5], [7.1, 9.35], [9.9, 12.1], [15.95, 18.0], [19.0, 21.2], [22.1, 24.35], [25.5, 27.75]];
export const BACK = {
  rows: {
    f4: row(1.0, 1.9, [0.6, 2.6], [4.3, 6.3], [7.2, 9.2], [10, 12], [13.3, 14.8], [16.2, 18], [19.9, 21.2], [22.2, 24.2], [25.5, 27.6]),
    f3: [...row(1.27, 2.83, [1, 2.8], [4.9, 7.2], [8.4, 10.7], [11.2, 12.3], [16.2, 17.7]), [19.1, 0.6, 21.2, 2.78], ...row(1.17, 2.8, [22, 24.3], [25.4, 27.7])],
    f2: row(1.3, 2.83, [0.8, 1.8], [4.1, 5.8], [10.6, 12.2], [15.9, 18.0], [19, 21.2], [22, 24.3], [25.5, 27.7]),
    f1: row(1.05, 2.4, [4.2, 6.6], [7.7, 9.3], [10.4, 12], [16.2, 17.8], [19, 21.2], [22.1, 24.3], [25.7, 27.5]),
    f0: row(1.12, 2.83, ...FULL), b1: row(1.32, 2.8, ...FULL), b2: row(1.17, 2.73, ...FULL), b3: row(1.13, 2.68, ...FULL), b4: row(1.13, 2.68, ...FULL),
  },
  /** Deep slot between the two halves, from b3 up to the floor of f4. Its back is the end of the corridor inside (glazed there at 39.2 s of https://www.instagram.com/p/CqCH7hPtysO/), at 40.8 m behind the front: whatever the inside draws must stop there. */
  slot: { x: [13.2, 15.35], deep: 3.8 },
  /** Cream ribs of the right half; salmon columns with rain pipes on the left half. */
  ribs: [[15.35, 15.65], [18.12, 18.58], [21.4, 21.82], [24.65, 25.08], [28.02, 28.5]], pipes: [2.95, 3.25, 12.85],
  /** Parapet over f4, above the floor of f4; the board on it. */
  parapet: [2.17, 3.55], sign: { x: [4.8, 18.2], y: [2.4, 3.75] },
};
/** Above f4. x along the front, d behind the front wall, heights above the floor of f4. wall: front of the rooms of f4, 1.6 m further back under the arched roof, where the stair and the lift end; inside of [x0, x1]. */
export const TOP5 = {
  slab: 2.75, eave: 3.3,
  wall: { d: 10.8, back: 12.6, x: [11, 20.9] }, north: { x: 2.2, d: [10.8, 30.6] },
  /** Three tiled roofs of about 27 degrees: two with the ridge away from the road, one across them along the back wall. */
  south: { ridge: 21.1, h: 5.9, x: [16.05, 26.2], d: [17.4, 44.1] }, middle: { ridge: 9, h: 5.8, x: [3.55, 14.5], d: [11.9, 31.1] }, cross: { ridge: 37.6, h: 5.8, d: [31.1, 44.1], x: [0.3, 14.45] },
  /** Sheet roofs over the terrace. red: falls to the north. arch: white from above, purple trusses. room: front room at the south corner under a flat sheet. */
  red: { x: [-0.3, 10.3], d: [-0.4, 10.7], h: [2.15, 3.1] }, white: { x: [0.2, 2.3], d: [11, 27], h: [2.65, 2.9] }, arch: { x: [11, 20.3], d: [1.9, 9.6], h: 2.6, up: 1.75 }, room: { x: [20.9, 29], d: [1.9, 11.2], h: 3.15 },
  box: { x: [27.4, 29.8], d: [39.6, 43.8], h: 7.2, leg: 4.7 }, tank: { x: 28.3, d: 18, r: 0.6 }, flue: { x: 28.7, d: 12.2, r: 0.2, h: 6.6 },
};
/** Colours after the repainting, [film]; before it, in [insta] and in the virtual tour of about 2020-21, the walls were pale and the ribs brown. */
export const PAINT = { salmon: '#f3bfa4', cream: '#fcefcf', red: '#8f3a31', joint: '#6b2a24', rust: '#a05a42', post: '#c27c58', panel: '#e9b198', pipe: '#803430', white: '#eceae2' };
