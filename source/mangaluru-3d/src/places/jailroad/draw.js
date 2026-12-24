// What the pictures of Jail Road show and the form of place.json has no word for: the painted lines, the lattice on the wall of the institute, and mast trees.
// Only for the picture. The lines are recorded in src/data/street/jailroad.json, walls and trees in place.json. Street View, May 2025, looked at 2026-12-24 and 2026-12-25.

/** Three broken lines part four lanes. Measured at 10 m (heading 0) and 40 m (heading 90) after the join: dashes of 1 m, gaps of 1 m, 3.2 m from line to line; the line at the kerb runs 0.3 m inside it. Fresh as far as the prison wall goes, worn under the trees. */
const LANE = 3.2, DASH = 1, KERB = 0.3, WHITE = 'rgba(226,225,218,.82)', WORN = 'rgba(214,212,204,.5)';
/** Where the line at the south kerb stops, by metres east: the mouth of the side road. */
const MOUTH = [-195.5, -183.5];

const side = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; }); // d metres to the left
const run = (pts, step, gap) => { const out = []; let s = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]; for (; s + step <= L; s += step + gap) out.push([at(s), at(s + step)]); s = Math.max(0, s - L); } return out; };

/** Takes the place as fromMap() gives it and adds what is drawn on top. */
export function draw(P) {
  P.marks = [];
  for (const R of P.roads) {
    if (!/^jail-[1-5]$/.test(R.id)) continue; const pts = R.pts.map((p) => [p[0], p[1]]), worn = /^jail-[45]$/.test(R.id), put = (q, o) => P.marks.push({ k: 'paint', pts: q, w: 0.12, a: worn ? 0.6 : 0.95, c: worn ? WORN : WHITE, ...o });
    for (const d of [-LANE, 0, LANE]) for (const q of run(side(pts, d), DASH, DASH)) put(q);
    for (const q of run(side(pts, R.left - KERB), 2, 0)) put(q);
    for (const q of run(side(pts, KERB - R.right), 2, 0)) if (q[1][0] < MOUTH[0] || q[0][0] > MOUTH[1]) put(q);
  }
  for (const q of run([[MOUTH[0] + 1, 237.5], [MOUTH[1] - 0.5, 238]], 0.6, 0.6)) P.marks.push({ k: 'paint', pts: q, w: 0.12, a: 0.95, c: WHITE });
  // the wall of the institute: cream lattice blocks, 0.7 m high, on the laterite (position I, heading 0)
  for (const w of P.walls) if (w.mat === 'laterite' && w.cap && /lattice/.test(w.map.note || '')) w.band = { h: 0.7, color: '#dccfae' };
  // mast trees by their own shape: 12 to 14 m high and narrow (positions I and M, heading 0)
  for (const t of P.trees) if (/mast tree/.test(t.map.note || '')) Object.assign(t, { plant: 'mast', H: 12 + (Math.round(Math.abs(t.e) * 10) % 5) * 0.5, W: 1.5 });
  return P;
}
