// The houses west of 4th Cross Road and beside the first metres of Bunder Road and Maidan 4th Cross Road that no picture has shown yet: second rows behind the shop houses, so that no bare earth shows through the gaps.
// ESTIMATED through and through. Known is only: shop houses of two or three storeys stand along 4th Cross Road (S3 heading 170, L5 heading 350, May 2025), a tall white tower far behind them (S3 heading 240, L4 heading 350), houses close together all round (map from the air).
// No front, no number of storeys, no shop of these houses was looked at; the names of the records say so. Like statebank.maidan.fill.js, whose rows end at Hamilton Circle.
const WALLS = ['#d9cba8', '#cbbd9c', '#e2dccb', '#c9a98a', '#b9c0b6', '#dcc79a', '#c7b7a6', '#d6d3c8', '#bfa58c', '#cfc2ae'], TRIM = ['#8f6f55', '#8a8274', '#a5583f', '#6f7d78', '#b5a88e', '#7a5a48'], TILE = ['#a0583f', '#8f5140', '#a8634a'], GOODS = ['stores', 0, 'cloth', 'glass', 0, 'stores', 'auto', 'mobile', 0, 'juice'];
/** A closed row. pts: line of the fronts, from left to right for somebody who looks at them; the houses lie on its left hand. */
function row(id, seed, pts, { deep = 12, wide = [8, 14], fl = [1, 2], shops = 0, tiled = 0.3, gap = 0.4 } = {}) {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, pick = (L) => L[Math.floor(r() * L.length)], out = []; for (let i = 0; i < 9; i++) r();
  for (let q = 1; q < pts.length; q++) {
    const [a, b] = [pts[q - 1], pts[q]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], W = []; let sum = 0; while (sum < L) W.push(wide[0] + r() * (wide[1] - wide[0])) && (sum += W[W.length - 1]); let x = 0;
    for (const w0 of W) {
      const w = w0 * L / sum, set = r() * 0.8, d = deep * (0.8 + r() * 0.35), at = (p, y) => [+(a[0] + u[0] * p - u[1] * y).toFixed(1), +(a[1] + u[1] * p + u[0] * y).toFixed(1)], p = [at(x, set), at(x + w - gap, set), at(x + w - gap, d), at(x, d)], roof = r() < tiled, n = roof ? Math.min(1, fl[0]) : Math.round(fl[0] + r() * (fl[1] - fl[0])), trim = pick(TRIM), shop = r() < shops, bay = 2.9 + r() * 0.9, k0 = Math.floor(r() * 10); x += w;
      const first = shop ? ['shops', 3.7, { list: Array.from({ length: Math.max(1, Math.round(w / 3.4)) }, (_, i) => GOODS[(k0 + i * 3) % 10]), bh: 0.85, step: 0.25 }] : ['win', 3.7, { bay, hood: trim }];
      out.push({ id: `${id}${out.length + 1}`, name: 'House of a second row, only estimated', p, custom: true, fl: n, gh: 3.7, fh: 3.1, basis: 'estimated', look: { wall: pick(WALLS), trim, seed: seed + out.length * 7, age: +(0.9 + r() * 1.5).toFixed(1), side: 'blank', tanks: 1 + Math.floor(r() * 2), ...(roof ? { roof: 'hip', roofc: pick(TILE) } : r() < 0.15 ? { roof: 'sheet', up: 2.4, roofc: '#7a7f80' } : {}), rows: [first, ...Array.from({ length: n }, () => ['win', 3.1, { bay, hood: r() < 0.5 ? trim : undefined, ac: 0.1 }])] } });
    }
  }
  return out;
}
/** Colours and storeys of the houses seen from the circle on the north side of the street going west (S3 heading 240, right edge: at 284 to 290 degrees a blue-grey house of about five storeys, one with green bands beside it). Places along the row estimated. */
const SEEN = { sbsfd4: { fl: 4, wall: '#93a9b4', trim: '#5f7f92' }, sbsfd5: { fl: 4, wall: '#9fb3a0', trim: '#4f8a63' }, sbsfd6: { fl: 3, wall: '#8fb39a', trim: '#e2e0d2' }, sbsfd7: { fl: 2, wall: '#c9c08a', trim: '#7f8f5a' }, sbsfd8: { fl: 2, wall: '#d6d3c8', trim: '#8a8274' } };
const seen = (b) => { const o = SEEN[b.id]; if (!o) return b; const { roof, roofc, ...look } = b.look, [f, w] = look.rows, row = w || ['win', 3.1, { bay: 3 }]; void roof; void roofc; return { ...b, fl: o.fl, guess: 'windows, shops, the exact place in the row', look: { ...look, wall: o.wall, trim: o.trim, rows: [f, ...Array.from({ length: o.fl }, () => ['win', 3.1, { ...row[2], bay: row[2]?.bay || 3, hood: o.trim }])] } }; };
export const WEST = [
  ...row('sbsfa', 8803, [[-954, -1451], [-952.6, -1399]], { deep: 10 }), // behind the shop houses, south of the long yellow house
  ...row('sbsfb', 8821, [[-930, -1546], [-938, -1481]], { deep: 11 }), // behind the glass hall and the houses with fins
  ...row('sbsfc', 8841, [[-957, -1546], [-972.8, -1399]], { deep: 13, fl: [1, 3], tiled: 0.2 }), // a third line, seen over the roofs
  ...row('sbsfd', 8861, [[-1050, -1305.6], [-957.4, -1311.4]], { fl: [1, 3], shops: 0.6, tiled: 0.15 }), ...row('sbsfe', 8881, [[-993, -1337], [-1050, -1331.8]], { fl: [1, 2], shops: 0.6 }), // both sides of the street going west
  ...row('sbsff', 8901, [[-1006, -1398], [-996, -1352]], { deep: 13 }), // behind the long yellow house
  ...row('sbsfg', 8921, [[-922.6, -1295.6], [-925.6, -1262]], { shops: 0.4, deep: 13 }), ...row('sbsfh', 8941, [[-911.4, -1262], [-907.4, -1300]], { shops: 0.4, deep: 10, fl: [1, 2] }), // both sides of Maidan 4th Cross Road going north
  ...row('sbsfi', 8961, [[-957, -1626], [-955, -1549]], { deep: 13 }), // behind the bank and the blue house
].map(seen);
/** Trodden yard ground between the rows, in place of bare red earth. */
export const YARDS = [{ p: [[-946.6, -1379], [-944, -1412], [-939.6, -1455], [-948, -1477], [-930, -1492], [-922.6, -1524], [-921.4, -1548], [-955, -1549], [-973, -1546], [-990, -1452], [-1008, -1398], [-958, -1397], [-957.6, -1379]], surface: 'concrete' },
  { p: [[-964, -1311], [-1052, -1306], [-1052, -1331.4], [-994, -1336.6], [-964, -1334]], surface: 'concrete' }]; // the street going west, beyond the end of its drawn road
