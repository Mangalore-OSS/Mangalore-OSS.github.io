// The houses round the maidan that no picture has shown yet: closed rows along the streets, so that no hole stays between the houses that were seen. Pure data for statebank.maidan.data.js.
// ESTIMATED through and through: that houses stand close together there is known from the map from the air (map data 2026), but no front, no number of floors and no shop was looked at. The names of the records say so.
// Words on boards are common ones; what a shop sells is only for the picture.
const WALLS = ['#d9cba8', '#cbbd9c', '#e2dccb', '#c9a98a', '#b9c0b6', '#dcc79a', '#c7b7a6', '#d6d3c8', '#bfa58c', '#cfc2ae', '#a9b3b5', '#e0d2b4'], TRIM = ['#8f6f55', '#8a8274', '#a5583f', '#6f7d78', '#b5a88e', '#7a5a48'], TILE = ['#a0583f', '#8f5140', '#a8634a'];
const GOODS = ['stores', 'glass', 'mobile', 'cloth', 'juice', 'stores', 0, 'medical', 'auto', 0, 'stores', 'bakery'];
const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** A closed row. pts: line of the fronts, from left to right as somebody in the street sees it; the houses lie on its left hand. o: deep, wide [from, to], fl [from, to], shops 0 to 1, tiled 0 to 1, gap = metres between two houses. */
export function row(id, seed, pts, { deep = 12, wide = [8, 15], fl = [1, 3], shops = 0.8, tiled = 0.15, gap = 0.05 } = {}) {
  const r = rand(seed), pick = (L) => L[Math.floor(r() * L.length)], out = []; for (let i = 0; i < 9; i++) r();
  for (let q = 1; q < pts.length; q++) {
    const [a, b] = [pts[q - 1], pts[q]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], W = []; let sum = 0; while (sum < L) { const w = wide[0] + r() * (wide[1] - wide[0]); W.push(w); sum += w; } const f = L / sum; let s = 0;
    W.forEach((w0) => {
      const w = w0 * f, set = r() * 0.7, d = deep * (0.85 + r() * 0.3), at = (x, y) => [+(a[0] + u[0] * x + v[0] * y).toFixed(1), +(a[1] + u[1] * x + v[1] * y).toFixed(1)], p = [at(s, set), at(s + w - gap, set), at(s + w - gap, d), at(s, d)]; s += w;
      const roof = r() < tiled, n = roof ? Math.min(1, fl[0]) : Math.round(fl[0] + r() * (fl[1] - fl[0])), wall = pick(WALLS), trim = pick(TRIM), shop = r() < shops, m = Math.max(1, Math.round(w / 3.4)), up = pick(['win', 'win', 'win', 'balc', 'band', 'balc']), bay = 2.9 + r() * 0.8, k0 = Math.floor(r() * 12);
      const first = shop ? ['shops', 3.7, { list: Array.from({ length: m }, (_, i) => GOODS[(k0 + i * 5) % 12]), bh: 0.85, step: 0.25 }] : ['win', 3.7, { bay, ac: 0, hood: trim }];
      const floor = () => (up === 'win' ? ['win', 3.1, { bay, hood: r() < 0.5 ? trim : undefined, ac: 0.12 }] : up === 'balc' ? ['balc', 3.1, { bay: 3.8, d: 1, para: trim }] : ['band', 3.1, { sill: 0.9, ht: 1.35, frame: trim }]);
      out.push({ id: `${id}${out.length + 1}`, name: 'House of a closed row, only estimated', p, custom: true, fl: n, gh: 3.7, fh: 3.1, basis: 'estimated', look: { wall, trim, seed: seed + out.length * 7, age: +(0.8 + r() * 1.6).toFixed(1), side: 'blank', tanks: 1 + Math.floor(r() * 2), ...(roof ? { roof: 'hip', roofc: pick(TILE) } : r() < 0.15 ? { roof: 'sheet', up: 2.4, roofc: '#7a7f80' } : {}), rows: [first, ...Array.from({ length: n }, floor)] } });
    });
  }
  return out;
}
const HOME = { shops: 0.05, tiled: 0.45, fl: [1, 2], gap: 1.6, wide: [10, 17] };
/** by: a spot beside Maidan Road (statebank.maidan.data.js). */
export const FILL = (by) => [
  // round Hamilton Circle: south side, the road going south, behind the long house with the green bands, behind the wall of the church
  ...row('sbmfa', 7601, [[-870, -1622], [-919, -1630.5]], { fl: [1, 3] }), ...row('sbmfb', 7621, [[-866, -1724], [-866.6, -1652], [-869, -1636]], { fl: [1, 3] }), ...row('sbmfc', 7641, [[-848.4, -1662], [-847.6, -1724]], { fl: [1, 2] }), ...row('sbmfd', 7661, [[-844, -1731], [-870, -1731]]),
  ...row('sbmfe', 7681, [[-941, -1692], [-932, -1640]], { fl: [1, 3] }), ...row('sbmff', 7701, [[-869, -1552], [-827, -1555.4]], { ...HOME, gap: 0.3, shops: 0, fl: [1, 2], tiled: 0.3 }),
  // second row south of Telecom House Road, behind walls and trees
  ...row('sbmfg', 7721, [[-722, -1688], [-770, -1672], [-842, -1662]], { ...HOME, deep: 11 }),
  // Mangaladevi Temple Road going south, both sides
  ...row('sbmfh', 7741, [[-720.6, -1832], [-704.4, -1774], [-687.6, -1721]], { fl: [1, 3] }), ...row('sbmfi', 7761, [[-673.6, -1757], [-680.8, -1780], [-693, -1820]], { fl: [1, 3] }),
  // the short arm going east from the junction, both sides
  ...row('sbmfj', 7781, [[-600, -1678.6], [-572.5, -1685.8], [-520, -1695]], { deep: 10 }), ...row('sbmfk', 7801, [[-520, -1718], [-575, -1708.5], [-598.6, -1702.6]]),
  // behind the gardens on the east side of Maidan Road
  ...row('sbmfl', 7821, [-1292, -1330, -1370, -1418].map((n) => by(n, -44)), HOME), ...row('sbmfm', 7841, [by(-1566, -46), by(-1604, -46)], HOME), ...row('sbmfn', 7861, [[-481, -1295], [-505, -1284.6]], { shops: 0.5 }),
];
