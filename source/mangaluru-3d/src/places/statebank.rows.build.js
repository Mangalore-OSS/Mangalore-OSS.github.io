// The old house fronts of State Bank, all drawn from the lists in statebank.rows.data.js by `house` of statebank.rows.kit.js; here stands what a list cannot say, house by house.
// Read from the lines of the survey (positions W8 to W23, S1 to S6, L4, L5, M12, films); sizes by eye. What is made up to fit is named in `guess` of each record. Questions for the next look at Street View: docs/STATEBANK-LOOK-rows.md.
import { rr } from '../textures.js';
import { arch, plate, prism } from '../route/shape.js';
import { near } from './mgroad.kit.js';
import { hoarding, gabled } from './clocktower.shapes.js';
import { GROUPS } from './statebank.street.js';
import { HOUSES } from './statebank.rows.data.js';
import { house, pl, glow } from './statebank.rows.kit.js';
import { FRONTS } from './statebank.fourth.fronts.js';
import { BUNDER } from './statebank.bunder.fronts.js';
import { NORTHSIDE } from './statebank.north.fronts.js';
import { tiledcorner } from './clocktower.corner.js';

const HOARD = { split: 0.62, lit: true }, big = (k, S, x, y, w, h, t, k2, bg, fg, drop = 1.4) => hoarding(k, S, x, y, -1.2, w, h, t, { word2: k2, bg, bg2: bg, fg, fg2: fg, ...HOARD }, drop);

const EXTRA = {
  sbcorner: tiledcorner,
  /** Round vent in the gable. */
  sbarched(k, S, L, H) { const m = k.m; near(k, L / 2, H + 0.95, 0, 0, () => { plate(k, 'plaster', arch(-0.42, -0.42, 0.84, 0.84).map(([x, y]) => [x, y]), 0, 0.06, '#d9c08a'); plate(k, 'dark', arch(-0.3, -0.3, 0.6, 0.62), 0.06, 0.074, '#2b2723'); }); k.m = m; void S; },
  sbfins(k, S, L, H) { big(k, S, 0.4, H + 1.3, L * 0.56, 5, 'JEWELLERY', 'ಆಭರಣ', '#7a1f2a', '#f0d79a', 1.2); big(k, S, L * 0.6, H + 1.3, L * 0.38, 4.4, 'BEDS & SOFAS', 'ಸೋಫಾ', '#2f6a5c', '#fff', 1.2); },
  /** White hall whose front is one triangle of glass (L4, heading 350). */
  sbglasshall(k, S, L, H) {
    const up = 4.4, T = (x) => H + up * (1 - Math.abs(x - L / 2) / (L / 2)), W = '#e6e5df', n = 12, y0 = 0.35; gabled(k, 0, L, 16, H, up, { wall: '#d6d5cf', mat: 'sheet', c: '#d9dcdc', z: -0.35 });
    plate(k, 'plaster', [[0, -0.6], [L, -0.6], [L, H + 0.3], [L / 2, H + up + 0.35], [0, H + 0.3]], -0.12, 0.1, W, [[[1.1, y0], [1.1, T(1.1) - 0.45], [L / 2, H + up - 0.55], [L - 1.1, T(L - 1.1) - 0.45], [L - 1.1, y0]]]);
    pl(k, 'dark', 1, y0 - 0.05, 0.013, L - 2, H - 0.6, '#1d2327'); plate(k, 'panel', [[1, y0], [L - 1, y0], [L - 1, T(1) - 0.4], [L / 2, H + up - 0.5], [1, T(1) - 0.4]], 0.02, 0.03, '#3f5561'); for (let i = 1; i < n; i++) { const x = 1.1 + i * (L - 2.2) / n; k.box('acp', x - 0.035, y0, 0.03, 0.07, T(x) - 0.5 - y0, 0.09, W); } for (let y = y0 + 2.4; y < H + up - 1; y += 1.7) { const x = y < T(1.1) - 0.45 ? 1.1 : L / 2 * (y + 0.55 - H) / up + 0.1; k.box('acp', x, y, 0.03, L - 2 * x, 0.07, 0.088, W); } for (const x of [L / 2 - 1.7, L / 2 + 0.1]) k.box('metal', x + (x < L / 2 ? 1.4 : 0.1), y0 + 0.9, 0.12, 0.05, 0.6, 0.06, '#c9cdce');
    for (let i = 0; i < 5; i++) glow(S, k, 1.7 + i * (L - 3.4) / 5 + 0.5, 3.1, 0.044, 1.1, 0.12, '#e6eef2');
  },
  /** Rods stand out of the columns, planks lie on the top slab. */
  sb3w3(k, S, L, H) { for (let i = 0; i <= 4; i++) for (const z of [-0.18, -5, -10]) { const x = Math.min(L - 0.2, 0.15 + i * L / 4); for (const [a, c] of [[0.09, 0.09], [-0.09, 0.09], [0.09, -0.09], [-0.09, -0.09]]) k.tube('metal', [[x + a, H, z + c], [x + a + rr(-0.05, 0.05), H + rr(0.7, 1.1), z + c + rr(-0.05, 0.05)]], 0.012, '#7a4a34', 3); } prism(k, 'conc', [[0, 0], [L, 0], [L, -13.6], [0, -13.6]], H, H + 0.12, '#8d857a'); for (let i = 0; i < 5; i++) k.box('paint', 2 + i * 0.3, H + 0.14 + (i % 2) * 0.05, -6 + rr(-0.3, 0.3), 0.24, 0.04, 3.4, '#8a7355'); void S; },
};
/** Boards 'awning on poles' of the tiled rows come from `row`; the houses of other helpers' groups (stalls, lanes, petrol station) go on hanging on the same ids. */
export const MODELS = Object.fromEntries(HOUSES.map((b) => [b.id, (k, S, r, h0, P) => { house(k, S, r, h0, P, EXTRA[r.id] || FRONTS[r.id] || BUNDER[r.id] || NORTHSIDE[r.id]); GROUPS[r.id]?.(k, S, P); }]));
