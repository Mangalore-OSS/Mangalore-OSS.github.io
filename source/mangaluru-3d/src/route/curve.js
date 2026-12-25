// The line of a road through its given points. Knows no place, so that the files of the places can use it too.
/** Smooth line through the given points, one point about every `step` metres. */
export function curve(pts, step = 2) {
  if (pts.length < 3) return pts.slice(); const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], K = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < K; k++) { const t = k / K; out.push([0, 1, 2].map((j) => (j === 2 ? b[2] + (c[2] - b[2]) * t * t * (3 - 2 * t) * 0.5 + (c[2] - b[2]) * t * 0.5 : 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))); } }
  out.push(pts[pts.length - 1].slice()); return out;
}
