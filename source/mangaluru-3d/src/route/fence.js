// Which part of the city is finished and open to walk and drive in. One route, Bunts Hostel, KRR Road, Court Road, Bishop's House, City Centre, and the way round it: KRR Road on to PVS Circle and KS Rao Road past Inland Ornate.
// Pure numbers. To open more, add a road here or move its end. from / to = metres along the road; shut = this end is closed by police barricades.
import { road } from './roads.js';
import { LAMPS_ALL } from '../places/index.js';
import { LEAN } from '../lean.js';

const ALL = [
  { id: 'krr-1' }, { id: 'krr-2' }, { id: 'krr-3' }, { id: 'kadri', to: 46, shut: ['to'] }, { id: 'balmatta', to: 46, shut: ['to'] },
  { id: 'court-1' }, { id: 'court-2' }, { id: 'court-3' }, { id: 'courts-lane', to: 22, shut: ['to'] }, { id: 'court-4' },
  { id: 'ksr-1' }, { id: 'ksr-2', to: 348, shut: ['to'] },
  { id: 'pvs-krr-1' }, { id: 'pvs-krr-2' }, { id: 'pvs-krr-3' }, { id: 'pvs-krr-4' }, { id: 'pvs-mg', to: 42, shut: ['to'] }, { id: 'pvs-ksr' },
  { id: 'orn-1' }, { id: 'orn-2' }, { id: 'orn-3' }, { id: 'orn-4' }, { id: 'orn-n', to: 20, shut: ['to'] }, { id: 'orn-w', to: 13, shut: ['to'] }, { id: 'orn-sw', to: 20, shut: ['to'] },
];
/** Phones keep to the one route for now, Bunts Hostel, Court Road, City Centre: KRR Road ends just past the mouth of Court Road, KS Rao Road by Bishop's House. PVS Circle and Inland Ornate are for computers (decided on 2026-12-23, until a phone has shown that it can carry both). */
const ENDS = { 'krr-1': { from: 90, shut: ['from'] }, 'ksr-1': { from: 5, shut: ['from'] } }, ONE = LEAN.on ? ALL.filter((o) => !/^(pvs|orn)-/.test(o.id)).map((o) => ({ ...o, ...ENDS[o.id] })) : null;
export const OPEN = ONE || ALL;
/** Is this place left out on phones? */
export const beyond = (e, n) => !!ONE && room(e, n, true) < -25;
const R = OPEN.map((o) => { const r = road(o.id), a = o.from ?? 0, b = o.to ?? r.length; return { r, a, b, sa: !!o.shut?.includes('from'), sb: !!o.shut?.includes('to') }; });
/** Metres left before the edge of the open area: above 0 inside, below 0 outside. feet: people may go further off the road than wheels. */
export function room(e, n, feet = false) {
  const side = feet ? 14 : 8, short = feet ? 1 : 3.5; let best = -1e9;
  for (const { r, a, b, sa, sb } of R) { const q = r.near(e, n), w = (q.r > 0 ? r.right : r.left) + side; let d = w - q.d; if (d <= best) continue;
    if (sa) d = Math.min(d, q.s - a - short - (q.s <= 0 ? q.over || 0 : 0)); if (sb) d = Math.min(d, b - short - q.s - (q.s >= r.length - 1e-6 ? q.over || 0 : 0)); if (d > best) best = d; }
  return best;
}
/** Where each closed end lies: {R, s, out}, out = 1 if the closed side is further along the road, -1 if it is back towards its start. */
export const CLOSED = R.flatMap(({ r, a, b, sa, sb }) => [...(sa ? [{ R: r, s: a, out: -1 }] : []), ...(sb ? [{ R: r, s: b, out: 1 }] : [])]);
/** Barricades across the closed ends, a little uneven, leaving the lanes of the passing traffic free. paths = the lines vehicles follow. */
export function barriers(paths, busy = (e, n) => LAMPS_ALL.some((l) => Math.hypot(l.e - e, l.n - n) < 0.7)) {
  const P = Object.values(paths).flatMap((p) => p.p), out = []; let k = 0; const j = (a, b) => { k += 1; const f = Math.sin(k * 78.233) * 43758.5453; return a + (b - a) * (f - Math.floor(f)); };
  for (const { R: r, s, out: o } of CLOSED) { const near = P.filter(([e, n]) => { const c = r.at(s); return Math.hypot(e - c[0], n - c[1]) < 30; });
    for (let x = -r.left - 1.4; x < r.right + 1.4; x += 0.35) { const w = j(1.45, 1.75), at = s + j(-0.55, 0.55), c = r.at(Math.max(0, Math.min(r.length, at)), x + w / 2), yaw = c[3] + (o > 0 ? 0 : Math.PI) + j(-0.16, 0.16); // it faces the open side
      const u = [Math.cos(yaw), -Math.sin(yaw)], ends = [-w / 2, -w / 4, 0, w / 4, w / 2].map((t) => [c[0] + u[0] * t, c[1] + u[1] * t]);
      if (ends.some(([e, n]) => near.some((q) => Math.hypot(q[0] - e, q[1] - n) < 2.15) || busy(e, n))) continue; out.push({ road: r.id, e: c[0], n: c[1], yaw, w, kind: out.length % 3 }); x += w + j(0.1, 0.7); } }
  return out;
}
