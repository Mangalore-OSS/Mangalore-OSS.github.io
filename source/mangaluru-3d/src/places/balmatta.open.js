// Is Balmatta Road from Jyoti Circle to Collector's Gate Circle open to walk and drive in? NOT YET: it stays shut until it has been looked at.
// To open it: OPEN = true, then scripts/bake-walls.mjs, scripts/bake-light.mjs, and the checks fence, home, feet, traffic. Pure numbers; read by src/route/fence.js. `globalThis.openEast = true` before the first import opens it for a trial.
import { SHUT } from './balmatta.line.js';
export const OPEN = globalThis.openEast ?? false;
/** What opens: the four pieces of the road, and each arm as far as its barricades. While it is shut, the barricades stand where they stood, on jyoti-e. */
export const STREETS = [{ id: 'bm-1' }, { id: 'bm-2' }, { id: 'bm-3' }, { id: 'bm-4' }, ...Object.entries(SHUT).map(([id, to]) => ({ id: `bm-${id}`, to, shut: ['to'] }))];
/** The list of open streets with Balmatta Road in it, or as it is. */
export const eastOf = (list) => (OPEN ? [...list.map((o) => (o.id === 'jyoti-e' ? { id: 'jyoti-e' } : o)), ...STREETS] : list);
/** Everything here comes only when somebody gets near, on computers only: i, j = square of 120 m; e, n = middle of a square or a tile, or where somebody is. */
/* Its houses stand west of 893 m. The streets further east (Bendoorwell) need nothing of it and come by themselves: scripts/check-comes.mjs. */
export const eastCol = (i, j) => i >= 4 && i <= 7 && j < 0, eastTile = (e, n) => e > 500 && e < 960 && n < -60, nearEast = (e, n) => e > 220 && n < -90, eastSoon = (e, n) => e > 280 && n < -130;
