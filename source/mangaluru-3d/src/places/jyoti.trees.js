// Trees of the Jyoti stretch with an outline of their own, each compared with its pictures (Street View of May and June 2025, read 23 Dec 2026; links in src/data/sources.js, `jyoti`).
// The species is only named where a picture settles it. shape = what plantKit.tree() takes: crown rows are [east, height, north, radius, half height], metres from the foot.

import { RICH } from '../lean.js';

export const SHAPES = {
  /** The great tree in the edge of Balmatta Road (N1 heading 0, N2 headings 90 and 180, N3 heading 190): about 17 m high, 13 m wide, a dense oval of plain broad leaves over a fissured trunk more than a metre thick; no branch below 4.5 m. Species not settled. */
  great: { r: 0.68, fork: 5.4, leaf: 'broad', size: 1.35, density: 4, twigs: 9, tone: 0.86, bark: '#8a7965', crown: [[0, 14.2, 0, 4.4, 3.2], [2.9, 11.6, 1.2, 4, 3.1], [-3, 11.3, -0.8, 4, 3.1], [0.5, 10.4, -3.3, 3.8, 2.9], [-0.6, 10.7, 3.3, 3.8, 2.9], [-3.9, 8.1, -1.8, 2.6, 1.6], [3.6, 8.4, -1.6, 2.4, 1.5]] },
  /** The two dark domes before the hospital, grown into each other (L8 headings 65 and 155, C1 heading 195, C2 heading 215): 13 m high, together about 14 m wide, leaves down to 3 m. Species not settled. */
  dome: { r: 0.38, fork: 3, leaf: 'broad', size: 1.1, density: 4.6, twigs: 9, tone: 0.66, bark: '#7d6c59', crown: [[0, 9.6, 0, 4.2, 3.5], [2.7, 7.4, 0.7, 3.3, 3.2], [-2.7, 7.5, -0.8, 3.3, 3.2], [0.5, 6.6, -2.7, 3.1, 3], [-0.5, 6.7, 2.7, 3.1, 3]] },
  /** The bush grown through the sheet fence at the corner of the empty plot (L9 headings 245 and 335): about 10 m wide, 6 m high, leaves down to the fence. Species not settled. */
  corner: { r: 0.17, fork: 1.7, leaf: 'broad', size: 1.2, density: 4, twigs: 8, tone: 1.05, bark: '#8a7965', crown: [[0, 4.9, 0, 3.1, 1.6], [3, 4.4, 1.6, 2.6, 1.4], [-2.8, 4.1, -1.7, 2.7, 1.5], [1.6, 3.8, -1.9, 2.3, 1.3], [-0.6, 5.6, 0.6, 2, 1.1]] },
  /** Trees on the bank behind the stone wall of the college (L3 headings 65, 245 and 335): thin trunks, the crowns run together above the wall and reach a little over the footpath; nothing hangs below 5 m. */
  bank: { r: 0.22, fork: 5.4, leaf: 'broad', size: 1.2, density: 3.4, twigs: 8, tone: 0.8, bark: '#7b6c5b', crown: [[0, 9.8, 0.8, 3.7, 2.9], [2.8, 8.2, 0.4, 2.9, 2.3], [-2.8, 8.4, 0.6, 2.9, 2.3], [0.3, 7.7, -1.2, 2.5, 1.9]] },
};
/** Draws a tree by its outline, or by its species where `plant` names one (H metres to the top, W crown radius). rich: what changes at the level full. */
export function own(P, t) { if (RICH.on && t.rich) t = { ...t, ...t.rich }; if (t.plant) return P.plant(t.plant, t.e, t.n, t.H, { W: t.W, thick: t.thick, slim: t.slim, low: t.low, fine: t.fine, tone: t.tone, limb: t.limb, fork: t.fork, lean: t.lean, leaf: t.leaves, flower: t.flower, bark: t.bark, blunt: t.blunt }); const S = t.shape.crown ? t.shape /* an outline of the place's own */ : SHAPES[t.shape], q = t.s2 || 1; return P.tree(t.e, t.n, q === 1 ? S : { ...S, r: S.r * q, fork: S.fork * q, crown: S.crown.map((c) => c.map((v) => v * q)) }); }
