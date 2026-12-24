// Rules for the placards of contributors which a schema cannot say: where they may stand and what may not be on them. Used by scripts/check-contributors.mjs.
import { toMetres } from '../geo.js';

export const OFF = 0.6, REACH = 25;
/** One placard for each area. Names of the stretches of street, as in src/places. */
export const STRETCH = { junction: 'Court Road junction', bunts: 'Bunts Hostel', krrwest: 'KRR Road', court: 'Court Road', bishop: 'Bishop\'s House', ksr: 'KS Rao Road and City Centre', pvs: 'PVS Circle', ornate: 'Inland Ornate', jyoti: 'Jyoti Circle', mgroad: 'MG Road' };
/** Areas of their own beside the streets: name, middle in metres (e, n), radius. */
export const SPOTS = [['Tagore Park', -88, -455, 28], ['Light House Hill', 40, -470, 60], ['St Aloysius', 20, -330, 85], ['Lobo Prabhu Court', -150, -535, 45], ['Court grounds', -210, -60, 60]];
/** The area a point belongs to, or null if nothing is built there. */
export function area(e, n, roads) { let best = null, d = 1; for (const [name, a, b, r] of SPOTS) { const q = Math.hypot(e - a, n - b) / r; if (q < d) { d = q; best = name; } } if (best) return best; let g = REACH; for (const r of roads) { const t = r.near(e, n); if ((t.over || 0) > REACH) continue; const q = t.d - (t.r > 0 ? r.right : r.left); if (q <= g) { g = q; best = STRETCH[r.place] || r.place; } } return best; }
const inside = (P, e, n) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > n) !== (P[j][1] > n) && e < (P[j][0] - P[i][0]) * (n - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** What is wrong with one placard, in plain words. roads: with near(e, n), left, right. buildings: { name, p }. others: those checked before. */
export function wrong(q, { roads, buildings, others = [] }) {
  const out = [], words = [q.name, q.did, q.who, q.about, ...(q.contact || []).map((c) => c.label), ...(q.made_with || []).map((m) => m.model)].join(' '); if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(words)) out.push('no e-mail address, please'); if (/(\+?\d[\s-]?){8,}/.test(words)) out.push('no telephone number, please'); if (/[<>{}\\]/.test(words)) out.push('the text has signs that do not belong there: < > { } \\');
  for (const c of q.contact || []) if (c.kind === 'other' && !c.label) out.push('a contact of the kind "other" needs a label'); if (!q.place) return out; // credit without a placard
  if (!Array.isArray(q.place) || q.place.length !== 2 || !(q.place[0] > 74.7 && q.place[0] < 75) || !(q.place[1] > 12.7 && q.place[1] < 13.1)) { out.push('the place is not in Mangaluru. Write longitude first, then latitude'); return out; }
  const [e, n] = toMetres(...q.place); let gap = 1e9, on = null; for (const r of roads) { const t = r.near(e, n); if ((t.over || 0) > REACH) continue; const g = t.d - (t.r > 0 ? r.right : r.left); if (g < gap) { gap = g; on = r; } }
  const here = area(e, n, roads); if (!here) out.push(`it stands ${gap > 1e8 ? 'far' : Math.round(gap) + ' m'} from the nearest street that is built. At most ${REACH} m`); else if (gap < OFF) out.push(`it stands on ${on.name || on.id}. Move it ${(OFF - gap).toFixed(1)} m further from the middle of the road`);
  const b = buildings.find((x) => inside(x.p, e, n)); if (b) out.push(`it stands inside ${b.name || b.id}`); for (const o of others) if (o.place && here && area(...toMetres(...o.place), roads) === here) { out.push(`${here} already has a placard, ${o.id}. Only one for each area: choose another one`); break; }
  return out;
}
