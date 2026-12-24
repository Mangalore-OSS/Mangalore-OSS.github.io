// Where the new court block stands: numbers only, no drawing, so that the dataset can be worked out without the 3D library. What m, r and a mean: courts.block.js.
export const FLOOR = 26.4, STOREY = 3.85, N = 7, ROOF = FLOOR + N * STOREY, TOP = 54.7, PEAK = 57.7; // m; the yard is 25.2
export const A = [-201.5, -109]; const U = [0.989, -0.1476], O = [0.1476, 0.989]; // west corner; along the north front to the east; out of it to the north
/** Point of the north front: s metres east of the west corner, p metres out from the wall. */
export const NP = (s, p = 0) => [A[0] + U[0] * s + O[0] * p, A[1] + U[1] * s + O[1] * p];
export const G = [-205.4, -123.8], S1 = [-208, -136.8], SE = [-138.5, -152.3]; // gable corner m, south-west corner m, south-east corner a
const SL = Math.hypot(SE[0] - S1[0], SE[1] - S1[1]), SU = [(SE[0] - S1[0]) / SL, (SE[1] - S1[1]) / SL];
/** Point of the south front: x metres east of the south-west corner, p metres out to the south. */
export const SP = (x, p = 0) => [S1[0] + SU[0] * x + SU[1] * p, S1[1] + SU[1] * x - SU[0] * p];
export const FRONT = [22.2, 64.2], OUT = 2.5, WINGS = [[0, 16], [21.7, 43.5], [52.6, SL]], DEEP = 3, PORCH = { s: [45.9, 57.4], p: 10.96, h: [31.2, 33.25] }; // porch worked out from the picture of The Hindu of 15 February 2026 (camera fitted to the front, about 0.3 m either way); its west side also m
export const OUTLINE = [A, G, S1, SP(16), SP(16, -DEEP), SP(21.7, -DEEP), SP(21.7), SP(43.5), SP(43.5, -DEEP), SP(52.6, -DEEP), SP(52.6), SE, NP(64.2, OUT), NP(22.2, OUT), NP(22.2)];
export { U };
