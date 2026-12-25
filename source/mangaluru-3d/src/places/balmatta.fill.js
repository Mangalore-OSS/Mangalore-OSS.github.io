// Houses beside the arms of Collector's Gate Circle and in the gaps of Balmatta Road that no picture has shown yet: closed rows, so that nobody looks out on bare earth. Pure data for balmatta.data.js.
// ESTIMATED through and through: front, number of floors, shops, colours. The names of the records say so. As soon as a line of the survey describes one of them, it moves to balmatta.data.js.
const WALLS = ['#d9cba8', '#cbbd9c', '#e2dccb', '#d3b3a0', '#b9c0b6', '#dcc79a', '#c7b7a6', '#d6d3c8', '#c9a494', '#cfc2ae', '#e6e0d2'], TRIM = ['#8f6f55', '#8a8274', '#a5583f', '#6f7d78', '#b5a88e', '#7a5a48'], TILE = ['#a0583f', '#8f5140', '#a8634a'];
const GOODS = ['stores', 'glass', 'mobile', 'cloth', 'juice', 'stores', 0, 'medical', 'auto', 0, 'stores', 'bakery'];
const dice = (seed) => { let s = seed; for (let i = 0; i < 9; i++) s = (s * 16807) % 2147483647; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** One row. pts: the fronts from left to right as somebody in the street sees them; the houses lie on the left hand of the line. deep, wide [from, to], fl [from, to] = floors above the ground floor, shops and tiled 0 to 1, gap in metres. */
export function rowOf(id, seed, pts, { deep = 12, wide = [9, 15], fl = [1, 3], shops = 0.7, tiled = 0.2, gap = 0.3 } = {}) {
  const r = dice(seed), pick = (L) => L[Math.floor(r() * L.length)], out = [];
  for (let q = 1; q < pts.length; q++) {
    const [a, b] = [pts[q - 1], pts[q]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], n = Math.max(1, Math.round(L / (wide[0] + r() * (wide[1] - wide[0])))), at = (x, y) => [+(a[0] + u[0] * x + v[0] * y).toFixed(1), +(a[1] + u[1] * x + v[1] * y).toFixed(1)]; let s = 0;
    for (let i = 0; i < n; i++) {
      const w = i === n - 1 ? L - s : L / n * (0.86 + r() * 0.28), back = r() * 0.8, d = deep * (0.85 + r() * 0.3), p = [at(s, back), at(s + w - gap, back), at(s + w - gap, d), at(s, d)]; s += w;
      const roof = r() < tiled, f = roof ? Math.min(1, fl[0]) : Math.round(fl[0] + r() * (fl[1] - fl[0])), wall = pick(WALLS), trim = pick(TRIM), m = Math.max(1, Math.round(w / 3.4)), k0 = Math.floor(r() * 12), bay = 2.9 + r() * 0.8, up = pick(['win', 'win', 'balc', 'win', 'band']), hood = r() < 0.6 ? trim : undefined;
      const first = r() < shops ? ['shops', 3.7, { list: Array.from({ length: m }, (_, j) => GOODS[(k0 + j * 5) % 12]), bh: 0.85, step: 0.25 }] : ['win', 3.7, { bay, ac: 0, hood: trim }], floor = up === 'balc' ? ['balc', 3.1, { bay: 3.8, d: 1, para: trim }] : up === 'band' ? ['band', 3.1, { sill: 0.9, ht: 1.35, frame: trim }] : ['win', 3.1, { bay, hood, ac: 0.12 }];
      out.push({ id: `${id}${out.length + 1}`, name: 'House of a row, only estimated', p, custom: true, fl: f, gh: 3.7, fh: 3.1, basis: 'estimated', look: { wall, trim, seed: seed + out.length * 7, age: +(0.8 + r() * 1.4).toFixed(1), side: 'blank', tanks: 1 + Math.floor(r() * 2), ...(roof ? { roof: 'hip', roofc: pick(TILE) } : r() < 0.15 ? { roof: 'sheet', up: 2.4, roofc: '#7a7f80' } : {}), rows: [first, ...Array.from({ length: f }, () => floor)] } });
    }
  }
  return out;
}
