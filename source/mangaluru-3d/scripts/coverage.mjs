// How much of the city stands in 3D, measured as land. Streets are measured along their length in export-progress.mjs; the two shares are different things and are always named apart.
// Counted: land within BESIDE metres of the middle of a finished street, and within ROUND metres of a building of the dataset. Not counted: streets only begun, plain houses in the distance.
import { readFileSync } from 'node:fs'; import { roads } from '../src/route/roads.js'; import { toMetres } from '../src/geo.js';
export const BESIDE = 30, ROUND = 8; const J = (p) => JSON.parse(readFileSync(new URL('../../../data/mangaluru-3d/' + p, import.meta.url)));
/** Square metres. beside: other widths of the strip, to see how much the answer hangs on it. */
export function landBuilt(done, beside = BESIDE, C = 3) {
  const on = new Set(), near = (a, b, r) => { const [x0, x1] = [Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r], [y0, y1] = [Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9; for (let i = Math.floor(x0 / C); i <= x1 / C; i++) for (let j = Math.floor(y0 / C); j <= y1 / C; j++) { const x = (i + 0.5) * C, y = (j + 0.5) * C, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); if ((x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2 <= r * r) on.add(i + ',' + j); } };
  for (const r of roads) if (done.includes(r.name)) for (let i = 1; i < r.line.length; i++) near(r.line[i - 1], r.line[i], beside);
  for (const f of J('layers/buildings.geojson').features) { const P = f.geometry.coordinates[0].map((c) => toMetres(...c)); for (let i = 1; i < P.length; i++) near(P[i - 1], P[i], ROUND); const X = P.map((p) => p[0]), Y = P.map((p) => p[1]); for (let i = Math.floor(Math.min(...X) / C); i * C < Math.max(...X); i++) for (let j = Math.floor(Math.min(...Y) / C); j * C < Math.max(...Y); j++) { const x = (i + 0.5) * C, y = (j + 0.5) * C; let k = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > y) !== (P[b][1] > y) && x < (P[b][0] - P[a][0]) * (y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) k = !k; if (k) on.add(i + ',' + j); } }
  return on.size * C * C;
}
