// What the pictures of the inside of Kadri Park show and the form of place.json has no word for: the lie of the land, lawns, the hollow under the basins, how the trees look.
// Only for the picture; what counts stands in place.json and in src/data. The numbers: plan.js. Looked at 2026-12-30.
import { shapeOf } from '../georgefernandeschurch/draw.js';
import { at, back, ring, BASINS, WATER, DEEP, OUTER, INNER, WAYS, inside } from './plan.js';
import { on, ROUND, RAIL, WOOD, OPEN, POND } from './track.js';
import LAND from './land.json' with { type: 'json' };

/** Drawn by hand in build.js: the rail round the fountain, the light masts, trees of a special shape. Filled by draw(). */
export const RAILS = [], LAMPS = [], OWN = [], CROWNS = []; // CROWNS: u, v of the recorded trees, so that the drawn wood keeps clear of them
const odd = (i, k) => (((i + 1) * k * 7919) % 101) / 101;
/** On one of the straight paths, or close beside it? */
export const onWay = (u, v, more = 0.4) => Object.values(WAYS).some(([a, b, w]) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y))); return Math.hypot(a[0] + x * t - u, a[1] + y * t - v) < w / 2 + more; });
/** An outline of park metres drawn in by d metres. */
export const inset = (p, d) => { const c = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length); return p.map(([u, v]) => [u - Math.sign(u - c[0]) * d, v - Math.sign(v - c[1]) * d]); };

/** The same outline with fewer and larger bunches of leaves: a whole belt of trees stands here, seen one by one only from the air. */
const BELT = new Map(), belt = (S) => { if (!BELT.has(S)) BELT.set(S, { ...S, density: S.density * 0.24, size: S.size * 1.95, twigs: 3 }); return BELT.get(S); };

export function draw(P) {
  Object.assign(P, { computers: true /* closed on phones: they do not build it */, seed: 8820, lands: [LAND], cleared: [], boards: [], marks: [], lids: [], bollards: [], cabinets: [], tufts: [], shrubs: [], pots: [], zebras: [] });
  for (let u = -175; u <= 165; u += 15) for (let v = Math.abs(u) > 100 ? 19 : 4; v <= 170; v += 15) P.cleared.push([...at(u, v), 11]); // the trees of the map of the whole city: here every crown was looked at
  P.turf = [Array.from({ length: 48 }, (_, i) => at(...ring(i * Math.PI / 24, 9))), [[-60, 16], [60, 16], [58, 42], [-58, 42]].map((q) => at(...q)), [[-62, 40], [62, 40], [62, 145], [-62, 143]].map((q) => at(...q))];
  P.turf.push(WOOD.map((q) => at(...q))); // grass under the trees, out to the fence
  (P.areas ||= []).push(...['stage', 'garden', 'play'].map((k) => ({ surface: 'soil', p: OPEN[k].map((q) => at(...q)) }))); // bare red earth where photos and the view from the air show it
  for (const r of P.roads) Object.assign(r, { flatL: 0.3, flatR: 0.3, blend: 2.5, joins: true, verge: 0.15 });
  // the ground beside the track follows its height; in two halves, because it closes on itself. Not a road: only the ground knows it
  P.side = [0, 1].map((i) => ({ id: `kdp-track${i + 1}`, name: 'Track of the toy train', pts: Array.from({ length: 104 }, (_, j) => { const q = on(ROUND * (i + j / 103) / 2); return [q.e, q.n, q.y - RAIL]; }), left: 0.7, right: 0.7, surface: 'worn', verge: 0.4, flatL: 0.7, flatR: 0.7, blend: 4, foot: {}, basis: 'estimated', placeholder: true }));
  P.pads = BASINS.map((b) => ({ p: inset(b.p, 0.5).map((q) => at(...q)), h: b.top - WATER - DEEP })); P.pads.push({ p: inset(POND.rim, 1.4).map((q) => at(...q)), h: POND.water - 0.6 });
  RAILS.push(...P.rails.filter((r) => r.h < 0.97)); P.rails = []; // the fence of the playground and the low wall: outer.js
   for (const l of P.lamps) { if (l.H < 8) continue; /* slim posts along the outer path: drawn like every street lamp */ l.drawn = true; LAMPS.push(l); const R = l.H > 20 ? 0.95 : 0.55; l.heads = l.H > 20 ? [[R, 0, -0.4], [-R, 0, -0.4], [0, R, -0.4], [0, -R, -0.4]] : [[R, 0, -0.4], [-R, 0, -0.4]]; l.k = l.H > 20 ? 2.4 : l.H > 12 ? 1.8 : 1; } // high up: strong lamps
  for (const b of P.buildings) b.onPosts = !/^kdp(old|kiosk)$/.test(b.id); // one walks under and through the rest
  for (const t of P.trees) { const n = t.map.note || ''; if (/^Clump of cane|^Palm with thin/.test(n)) Object.assign(t, { palm: 'cane', H: t.map.height_m * 0.72, lean: [odd(t.e | 0, 3) - 0.5, odd(t.n | 0, 7) - 0.5] }); else if (/^Mango/.test(n)) Object.assign(t, { plant: 'mangofull', H: t.map.height_m }); else if (/^Tree in yellow/.test(n)) Object.assign(t, { plant: 'copperpod', H: t.map.height_m }); else if (/^Royal palm/.test(n)) Object.assign(t, { palm: 'royal', H: t.map.height_m, lean: [0, 0] }); else if (/^Tall feather/.test(n)) Object.assign(t, { palm: 'feather', H: t.map.height_m, lean: [0.2, 0.1] }); else if (!/^Araucaria/.test(n)) Object.assign(t, { shape: belt(shapeOf(['Dense tree', 'Tree', 'Light green tree', 'Dense tree', 'Wide feathery tree'][Math.abs(Math.round(t.e * 3 + t.n)) % 5])), s2: t.map.height_m / 5.6 }); }
  OWN.push(...P.trees.filter((t) => /^Araucaria/.test(t.map.note))); P.trees = P.trees.filter((t) => !/^Araucaria/.test(t.map.note));
  CROWNS.push(...P.trees.map((t) => back(t.e, t.n)));
  // grass: thick on the strip round the basins, thin on the lawns
  let i = 0; for (let v = 62.5; v < 106; v += 0.62) for (let u = -12; u < 8.4; u += 0.62) { if (odd(i, 13) < 0.45) { i++; continue; } const a = u + (odd(i, 3) - 0.5) * 0.5, b = v + (odd(i++, 5) - 0.5) * 0.5; if (!inside(INNER, a, b) || BASINS.some((q) => inside(inset(q.p, -0.15), a, b))) continue; const [e, n] = at(a, b); P.tufts.push({ e, n, s: 0.07 + 0.08 * odd(i, 7) }); }
  return P;
}
