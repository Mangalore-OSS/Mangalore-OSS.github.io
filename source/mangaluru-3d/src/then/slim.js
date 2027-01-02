// The old places on a phone. A computer draws eleven to twenty million triangles for one picture of them, a phone can take about one. So on phones there are fewer and larger leaves, blades and far trees, and plainer shapes; where things stand, how large they are and what colour they have is the same.
// Only phones ask for this (LEAN.on, src/lean.js). On computers nothing here changes anything.
import { LEAN } from '../lean.js';

/** name of a group, what share of its pieces stays, how much larger each of them gets. The first that fits counts. */
const FEWER = [[/^then-leaves-low\d/, 0.4, 1.2], [/^then-leaves-(far|belt|slope|low|back)/, 0.36, 1.5], [/^then-leaves-/, 0.5, 1.32], [/^then-sward/, 0.34, 1.35], [/^then-high-grass/, 0.4, 1.3], [/^then-stones/, 0.5, 1], [/^then-nuts/, 0.5, 1.15], [/^then-far-(trees|palms)/, 0.55, 1.25], [/^then-dry/, 0.7, 1]];
/** Shadows are drawn for what stands round the square, not for what lies beyond them anyway. */
const NO_SHADE = /^then-(leaves-(far|belt|slope|low|back)|fronds-far|nuts|stones|grass|dry)/;
/** M: [[matrix, colour] ...]. Spread evenly through the list, always the same ones. */
export function fewer(M, name) { const q = LEAN.on && FEWER.find(([k]) => k.test(name)); if (!q) return M; const [, keep, size] = q, L = M.filter((_, i) => (i * 0.61803399) % 1 < keep); return size === 1 ? L : L.map(([m, c]) => { const e = m.clone(), a = e.elements; for (let i = 0; i < 11; i++) if (i % 4 !== 3) a[i] *= size; return [e, c]; }); }
/** After a place is built: who throws no shadow on a phone. */
export function calm(root) { if (LEAN.on) root.traverse((m) => { if (NO_SHADE.test(m.name)) m.castShadow = false; }); }
