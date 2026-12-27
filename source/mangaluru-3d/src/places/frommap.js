// Reads a place that was written as a map file (place.json, longitude and latitude) into the form that the rest of the code uses (metres, short names).
// The form of the file: schemas/place.schema.json. The guide: docs/FILE-GUIDE.md. Which fields end up where is only decided here.
import { toMetres } from '../geo.js';

const MAT = { 'coursed stone': 'coursed', concrete: 'conc', steel: 'metal' }, FOOT = { concrete: 'conc' }, TOLD = ['basis_position', 'basis_height', 'basis_line', 'basis_width', 'basis_heights', 'basis_front', 'basis_depth', 'seen', 'note', 'height_m', 'crown_radius_m', 'material', 'storeys'];
const m = (c) => toMetres(c[0], c[1]), ring = (g) => g.coordinates[0].slice(0, -1).map(m);
/** Metres along a line at which a point lies nearest, and how far off it is. */
function along(P, [e, n]) { let s = 0, best = { s: 0, d: Infinity }; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = Math.hypot(u, v) || 1e-9, t = Math.max(0, Math.min(1, ((e - a) * u + (n - b) * v) / (l * l))), d = Math.hypot(a + u * t - e, b + v * t - n); if (d < best.d) best = { s: s + l * t, d }; s += l; } return { ...best, L: s }; }
/** Stretches [from, to] of one side of a road as one record with gaps between them, which is how a road holds its footpath and its divider. */
const joined = (S, o, L) => { S.sort((a, b) => a[0] - b[0]); const gaps = []; for (let i = 1; i < S.length; i++) if (S[i][0] - S[i - 1][1] > 0.3) gaps.push([S[i - 1][1], S[i][0]]); const from = S[0][0], to = Math.max(...S.map((q) => q[1])); return { ...o, ...(from > 0.5 ? { from } : {}), ...(to < L - 0.5 ? { to } : {}), ...(gaps.length ? { gaps } : {}) }; };

/** json: the whole file. Gives the same object as the default export of a <id>.data.js. */
export function fromMap(json) {
  const I = json.place, S = Object.fromEntries(I.sources.map((s) => [s.id, s.url || s.title])), F = (l) => json.features.filter((f) => f.properties.layer === l).map((f) => ({ g: f.geometry, p: f.properties }));
  /** What the file says about a thing goes into the dataset as it stands there. */
  const map = (p) => ({ ...Object.fromEntries(TOLD.filter((k) => p[k] !== undefined).map((k) => [k, p[k]])), src: p.sources.map((s) => S[s]) });
  const roads = F('roads').map(({ g, p }) => { const { slab, grey, verge } = p.draw || {}, R = { id: p.code_id, name: p.name, pts: g.coordinates.map((c, i) => [...m(c), p.line_heights_m[i]]), left: p.width_left_m, right: p.width_right_m, surface: p.surface, foot: {}, basis: { line: p.basis_line, width: p.basis_width, height: p.basis_heights }, map: map(p) }; if (slab) R.slab = true; if (grey !== undefined) R.grey = grey; if (verge) R.verge = verge; return R; }), byId = Object.fromEntries(roads.map((r) => [r.id, r]));
  const of = (p, what) => { const R = byId[p.road]; if (!R) throw new Error(`${I.id}: a ${what} names the road "${p.road}", which is not in this file`); return R; }, stretch = (R, g) => { const a = along(R.pts, m(g.coordinates[0])), b = along(R.pts, m(g.coordinates[g.coordinates.length - 1])); return [Math.min(a.s, b.s), Math.max(a.s, b.s)].map((x) => +x.toFixed(1)); };
  const sides = new Map(); for (const { g, p } of F('footpaths')) { const R = of(p, 'footpath'), k = R.id + p.side; if (!sides.has(k)) sides.set(k, { R, p, S: [] }); sides.get(k).S.push(stretch(R, g)); }
  for (const { R, p, S: q } of sides.values()) R.foot[p.side === 'left' ? 'l' : 'r'] = joined(q, { w: p.width_m, mat: FOOT[p.material] || p.material, map: map(p) }, along(R.pts, R.pts[0]).L);
  const cross = F('crossings-and-dividers'), mid = (g) => { const A = m(g.coordinates[0]), B = m(g.coordinates[g.coordinates.length - 1]); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; };
  for (const R of roads) { const D = cross.filter((c) => c.p.kind === 'divider-kerb' && c.p.road === R.id); if (D.length) R.median = joined(D.map((c) => stretch(R, c.g)), { w: D[0].p.width_m, h: D[0].p.height_m ?? 0.3, paint: D[0].p.paint === 'plain' ? 'plain' : 'blackyellow' }, along(R.pts, R.pts[0]).L); }
  const P = {
    id: I.id, label: I.name, source: I.id, roads,
    zebras: cross.filter((c) => c.p.kind === 'zebra-crossing').map(({ g, p }) => ({ road: of(p, 'crossing').id, s: +along(byId[p.road].pts, mid(g)).s.toFixed(1), w: p.width_m })),
    lamps: F('street-lights').map(({ g, p }) => { const [e, n] = m(g.coordinates); return { e, n, H: p.height_m, arm: p.arm_deg, ...(p.heads === 2 ? { double: true } : {}), ...(p.draw?.warm ? { warm: true } : {}), basis: p.basis_position, map: map(p) }; }),
    poles: F('poles').map(({ g, p }) => Object.assign(m(g.coordinates), { map: map(p) })),
    trees: F('trees').map(({ g, p }) => { const [e, n] = m(g.coordinates); return { e, n, kind: p.kind, s: p.drawn_size, map: map(p) }; }),
    gates: F('walls').filter((f) => f.p.kind === 'gate').map(({ g, p }) => { const [a, b] = [g.coordinates[0], g.coordinates.at(-1)].map(m), { pillars_m: ph, arch_m: arch, ...draw } = p.draw || {}; return { a, b, h: p.height_m, leaf: 'bars', ...(ph !== undefined ? { ph } : {}), ...(arch ? { arch } : {}), ...draw, map: { ...map(p), kind: 'gate' } }; }),
    walls: F('walls').filter((f) => f.p.kind !== 'rail' && f.p.kind !== 'gate').map(({ g, p }) => ({ pts: g.coordinates.map(m), h: p.height_m, thick: p.thickness_m ?? 0.23, mat: MAT[p.material] || p.material || 'plaster', ...(p.kind === 'fence' ? { fence: true } : {}), ...p.draw, map: { ...map(p), kind: p.kind } })),
    rails: F('walls').filter((f) => f.p.kind === 'rail').map(({ g, p }) => ({ pts: g.coordinates.map(m), h: p.height_m, color: p.draw?.color || '#9aa0a2', map: { ...map(p), kind: 'rail' } })),
    areas: F('open-ground').map(({ g, p }) => ({ p: ring(g), surface: p.surface === 'earth' ? 'worn' : p.surface })),
    buildings: F('buildings').map(({ g, p }) => { const { model, shops, ...draw } = p.draw || {}; if (shops?.length) draw.shops = shops.map((s) => ({ ...(s.name || !s.open ? { t: s.name || '' } : {}), ...(s.name_kannada ? { k: s.name_kannada } : {}), bg: s.board || '#e8e2d2', fg: s.letters || '#2b2b2b', open: s.open, ...(s.awning ? { awning: s.awning } : {}) })); return { id: p.code_id, name: p.name, p: ring(g), fl: p.storeys - 1, gh: p.ground_floor_height_m, fh: p.floor_height_m, ...(model ? { custom: true } : {}), basis: p.basis_front, ...draw, map: { height_m: +(p.height_m ?? p.ground_floor_height_m + (p.storeys - 1) * p.floor_height_m).toFixed(1), ...map(p) } }; }),
    replaces: (I.hides_map_buildings || []).map((c) => { const [e, n] = m(c); return [e, n]; }),
    views: Object.fromEntries(I.views.map((v) => { const [e, n] = toMetres(v.lon, v.lat); return [v.id, { label: v.name, e, n, heading: v.heading_deg }]; })),
  };
  /** For src/data/sources.js and src/data/passes.js. */
  const shot = (s) => s.type === 'street-view' && /viewpoint=/.test(s.url || ''), looked = I.sources.map((s) => s.date_looked).sort().at(-1);
  P.sourceRecord = { file: `src/places/${I.id}/place.json, build.js`, what: I.about, imagery: I.sources.map((s) => s.date_of_image).filter(Boolean).sort().at(-1) || looked.slice(0, 7), looked, views: I.sources.filter(shot).map((s) => ({ at: s.title, link: s.url, imagery: s.date_of_image, headings: s.headings_deg || [] })), newer: I.sources.filter((s) => !shot(s)).map((s) => ({ kind: { visit: 'survey', 'street-view': 'photo', record: 'other' }[s.type] || s.type, at: s.title, title: s.title, by: s.author || I.made.by, link: s.url || '', posted: s.date_of_image || '', looked: s.date_looked, ...(s.times ? { times: s.times } : {}) })) };
  P.passRecord = { name: I.name, ...I.passes, collected: I.collected }; P.made = I.made; return P;
}
