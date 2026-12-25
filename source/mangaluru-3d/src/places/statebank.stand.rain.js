// Roofs of the bus stand and the fish market for the rain (src/rain.js): no drop falls through them. That file takes the twelve nearest within 40 m, so every long roof comes in pieces of about 30 m.
// Same form as a vehicle: middle, turned to its heading, length, width and height of the roof. The height is the mean of eaves and top, as the box under a vault is flat.
import { Vector3 } from 'three';
import { groundHeight } from '../terrain.js';
import { AXES, ROOFS, PLATFORM, FISH } from './statebank.stand.data.js';

const cut = (A, B, n, W, H) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, e = A[0] + (B[0] - A[0]) * t, m = A[1] + (B[1] - A[1]) * t; return { visible: true, position: new Vector3(e, groundHeight(e, m), -m), rotation: { x: 0, y: -Math.atan2(B[0] - A[0], B[1] - A[1]) }, userData: { L: Math.hypot(B[0] - A[0], B[1] - A[1]) / n, W, H } }; });
export const STAND_ROOFS = [
  ...AXES.flatMap(([A, B], r) => cut(A, B, 3, Math.hypot(ROOFS[r][1][0] - ROOFS[r][0][0], ROOFS[r][1][1] - ROOFS[r][0][1]), PLATFORM.lift + PLATFORM.eaves + PLATFORM.rise * 0.6)),
  ...cut(FISH.a, FISH.b, 3, FISH.wide + 0.9, FISH.eaves + FISH.rise * 0.5),
];
