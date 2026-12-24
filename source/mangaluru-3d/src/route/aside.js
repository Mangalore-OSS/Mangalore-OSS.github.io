/** A line of [e, n] points moved d metres to the right of the way it runs. d: one number, or one for each point. */
export const aside = (P, d) => P.map(([e, n], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Array.isArray(d) ? d[i] : d; return [e + (b[1] - a[1]) / l * w, n - (b[0] - a[0]) / l * w]; });
