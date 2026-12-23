// City Centre mall, ground floor: the floor pattern of the round hall, laid flat from photo sphere E (eye 1.70 m over the floor) and checked against C from two storeys up. Pure data.
// MEASURED to about 5 degrees and 0.15 m inside 5 m from the middle; further out more loosely. Colours judged by eye.
// Angle in degrees from straight inward (away from the street), clockwise toward the south; radius in metres. Later ones lie over earlier ones.
export const CREAM = '#a2957d', RED = '#6d2f27', BROWN = '#6b4a35', GREY = '#5d6066', BLUE = '#48566a';
export const CELLS = [
  [75, 275, 0.55, 1.6, RED], [248, 272, 0.5, 1.2, GREY], [300, 317, 0.3, 1, RED], [310, 380, 0.65, 1, BROWN], [40, 80, 0.35, 0.65, RED],
  [20, 59, 0.8, 4.7, RED], [295, 312, 1, 3.6, RED], [300, 313, 4.3, 7, RED], [288, 322, 3.4, 4.5, BROWN], [322, 337, 0.3, 3.1, GREY], [340, 381, 3.4, 4.4, BROWN], [355, 443, 4.6, 5.7, BLUE],
  [93, 133, 3.1, 4.3, BROWN], [88, 132, 5.2, 6.4, RED], [146, 169, 4.6, 5.6, RED], [134, 143, 1.6, 3.1, GREY], [150, 162, 1.6, 2.3, GREY], [147, 165, 2.7, 3.7, BROWN],
  [174, 214, 3.3, 4.3, RED], [214, 240, 3.5, 4.6, RED], [240, 268, 3.9, 5, RED], [240, 290, 3, 3.9, BROWN], [246, 262, 1.8, 3, GREY], [242, 256, 5, 5.4, BLUE], [213, 222, 6, 7, RED],
  [325, 338, 4.4, 7, BROWN], [128, 147, 6.4, 7, BROWN], [224, 236, 5.4, 7, BROWN], [28, 45, 5.9, 7, RED], [0, 360, 0, 0.28, GREY],
];
/** Bands on the rest of the floor, corners [x, u] in the plan. What W shows on the way in (1:14 to 2:05, 3:00): colours and order are right, sizes ESTIMATED. */
export const BANDS = [
  [[[24, 4.6], [36, 4.6], [36, 5.3], [24, 5.3]], RED], [[[22, 7.4], [30, 7.4], [25.2, 12.6], [22, 12.6]], RED], [[[31, 7.4], [36.6, 7.4], [36.6, 10.6]], BROWN], [[[27.6, 12.2], [29.4, 12.2], [33.4, 22.6], [30.8, 22.6]], RED],
  [[[23.6, 25.2], [26.4, 25.2], [24.6, 34], [23.6, 34]], RED], [[[33.4, 25.2], [36.3, 25.2], [36.3, 33], [35, 33]], RED],
  [[[22.6, 58.2], [25.8, 58.8], [25.4, 59.2], [22.4, 58.6]], BLUE], [[[22.4, 58.6], [25.4, 59.2], [25, 60.6], [22, 60]], BROWN], [[[22, 60], [25, 60.6], [24.9, 61], [21.9, 60.4]], BLUE],
  ...[63.6, 65.6, 67.6, 69.6, 71.6].map((u, i) => [[[20.9, u], [23, u], [23, u + 0.8], [20.9, u + 0.8]], i % 2 ? RED : GREY]), [[[33.6, 62.8], [36.2, 62], [36.4, 63.4], [33.8, 64.2]], RED],
];
/** The blue-grey sweep across the entrance hall: middle, radius inside and out, angles. W 1:50 */
export const SWEEP = { x: 38.6, u: 17.2, r0: 5.2, r1: 6.7, a0: 195, a1: 335 };
