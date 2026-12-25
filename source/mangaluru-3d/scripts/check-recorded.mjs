// Which covers and drains are drawn on the ground, but written down nowhere? A drawing is redone some day, a record stays.
// node scripts/check-recorded.mjs [place]    lists them; --strict: ends with 1 if there are any (for a new place).
import { PLACES } from '../src/places/index.js';
import { STREET } from '../src/data/street/index.js';
const only = process.argv.slice(2).find((a) => !a.startsWith('--')), R = STREET.filter((r) => r.kind === 'drain');
// from a point to a record that is a point or a stretch
const off = (e, n, r) => { if (!r.to) return Math.hypot(r.e - e, r.n - n); const x = r.to[0] - r.e, y = r.to[1] - r.n, t = Math.max(0, Math.min(1, ((e - r.e) * x + (n - r.n) * y) / (x * x + y * y || 1))); return Math.hypot(r.e + x * t - e, r.n + y * t - n); };
let drawn = 0, open = 0; for (const p of PLACES) { if (only && p.id !== only) continue; const L = [];
  for (const m of p.marks || []) if (m.k === 'cover' || m.k === 'drain') { drawn++; const [e, n] = m.pts[Math.floor(m.pts.length / 2)]; if (!R.some((r) => off(e, n, r) < 4)) L.push(`${m.k} ${e.toFixed(1)}, ${n.toFixed(1)}${m.w ? `, ${m.w} m wide` : ''}`); }
  open += L.length; if (L.length) console.log(`${p.id}: ${L.length} drawn, not recorded\n   ${L.join('\n   ')}`); }
const sized = R.filter((r) => r.width_m || r.length_m).length;
console.log(`${drawn} covers and drains drawn on the ground, ${open} of them without a record; ${R.length} records of drains, ${sized} with a size`);
if (process.argv.includes('--strict') && open) process.exit(1);
