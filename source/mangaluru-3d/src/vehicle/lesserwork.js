// The sums behind src/vehicle/lesser.js, for a worker or, where there is none, for the page: which triangles of a shape can go before anybody sees it.
import { MeshoptSimplifier as M } from 'three/addons/libs/meshopt_simplifier.module.js';

const N = 0.12, U = 1; // what a turned surface and a shifted drawing count for, next to a moved corner
/** d: { index, pos, nor, uv }, steps: [[share of the triangles that may stay, metres a corner may move], ...]. Returns one list of corners for each step. Every step starts from the one before. */
export async function lessen(d, steps) {
  await M.ready; const n = d.pos.length / 3, A = new Float32Array(n * 5); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) A[i * 5 + k] = d.nor[i * 3 + k]; A[i * 5 + 3] = d.uv[i * 2]; A[i * 5 + 4] = d.uv[i * 2 + 1]; }
  let I = d.index; const all = I.length; return steps.map(([share, off, free]) => (I = M.simplifyWithAttributes(I, d.pos, 3, A, 5, [N, N, N, U, U], null, Math.max(12, Math.floor(all * share / 3)) * 3, off, ['ErrorAbsolute', 'Prune', ...(free ? ['Permissive'] : [])])[0]));
}
