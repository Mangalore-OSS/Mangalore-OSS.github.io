// The ways of setting school bells that are compared. Each gives every school a list of [minute after midnight, share of its pupils].
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Published hours of 14 schools here lie between 7:50 and 9:30, most at 8:00 to 8:30. A school whose hours nobody published gets one of these; another run, another draw. */
const LIKELY = { school: [470, 480, 480, 480, 495, 510, 510, 510, 540, 570], pu: [495, 510, 510, 525, 540], gov: [585] };
/** Minutes between the first and the last bell: the published ones of 13 schools here, for a school that says nothing one of them is drawn. */
const LENGTHS = { school: [350, 375, 385, 390, 390, 400, 405, 420, 420], pu: [420, 450, 510], gov: [405] };
/** Last bells that go with first bells: every school keeps its hours of teaching, so a school that starts later also ends later. */
export function ends(S, bells, seed = 1) { const r = rng(seed * 131 + 17); return S.map((s, i) => { const L = LENGTHS[s.kind], u = r(), len = s.end && s.start ? s.end - s.start : L[Math.floor(u * L.length)]; return bells[i].map(([m, k]) => [m + len, k]); }); }
export const FIRST = 470, LAST = 570; // 7:50 and 9:30, the earliest and latest bell found
const all = (m) => (S) => S.map(() => [[m, 1]]), order = (S, f) => S.map((s, i) => [f(s), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[1]);
const evenly = (S, a, b, step = 5) => { const o = [], L = mix(S); L.forEach((i, k) => (o[i] = [[Math.round((a + (b - a) * k / (L.length - 1)) / step) * step, 1]])); return o; };
/** An order in which schools that follow each other are far apart: always take the one farthest from the last few. */
export function mix(S) { const left = new Set(S.keys()), out = [0]; left.delete(0); while (left.size) { let b = -1, bd = -1; for (const i of left) { let d = 1e9; for (const [k, j] of out.slice(-6).reverse().entries()) d = Math.min(d, Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y) * (1 + k * 0.35)); if (d > bd) { bd = d; b = i; } } out.push(b); left.delete(b); } return out; }
/** Three groups with as few neighbours in the same one as possible, and about the same number of pupils in each. */
export function waves(S, n = 3) { const g = new Array(S.length).fill(-1), full = new Array(n).fill(0), total = S.reduce((q, s) => q + s.pupils, 0) / n; for (const i of order(S, (s) => -s.pupils)) { let b = 0, bc = 1e9; for (let k = 0; k < n; k++) { let c = (full[k] / total) * 1.5; S.forEach((s, j) => { if (g[j] === k) c += (s.pupils / 900) * Math.exp(-Math.hypot(s.x - S[i].x, s.y - S[i].y) / 500); }); if (c < bc) { bc = c; b = k; } } g[i] = b; full[b] += S[i].pupils; } return g; }
/** Parts of town: middle, north, and the rest, by distance from the city centre and side. */
export const area = (s) => (Math.hypot(s.x + 300, s.y + 200) < 1900 ? 0 : s.y > 900 ? 1 : 2);
export const PLANS = {
  none: { name: 'No school', short: 'a holiday', make: (S) => S.map(() => []) },
  today: { name: 'As it is today', short: 'published hours, the rest drawn', make: (S, seed) => { const r = rng(seed * 77 + 3); return S.map((s) => { const L = LIKELY[s.kind], u = r(); return [[s.start ?? L[Math.floor(u * L.length)], 1]]; }); } },
  same: { name: 'Everyone at 8:30', short: 'one bell for all', make: all(510) },
  gap: { name: 'Spread inside today’s gap', short: '7:50 to 9:30, evenly', make: (S) => evenly(S, FIRST, LAST) },
  dawn: { name: 'Three early waves', short: '7:00, 7:20, 7:40, neighbours apart', make: (S) => { const g = waves(S); return S.map((_, i) => [[420 + g[i] * 20, 1]]); } },
  own: { name: 'A time for each school', short: '7:15 to 9:15, two minutes apart', make: (S) => evenly(S, 435, 555, 1) },
  waves: { name: 'Three waves, neighbours apart', short: '7:45, 8:15, 8:45', make: (S) => { const g = waves(S); return S.map((_, i) => [[465 + g[i] * 30, 1]]); } },
  area: { name: 'Each part of town its time', short: 'middle 7:45, north 8:15, south and east 8:45', make: (S) => S.map((s) => [[465 + area(s) * 30, 1]]) },
  split: { name: 'Each school in two halves', short: 'half at 7:45, half at 8:45', make: (S) => S.map(() => [[465, 0.5], [525, 0.5]]) },
  early: { name: 'Everyone at 7:45', short: 'before the office rush', make: all(465) },
  late: { name: 'Everyone at 9:45', short: 'the hours meant for government schools', make: all(585) },
};
export const KEYS = Object.keys(PLANS);
/** Three waves with neighbours apart: first bell and minutes between bells. */
export const grid = (first, gap) => ({ name: `Waves from ${first}, ${gap} apart`, make: (S) => { const g = waves(S); return S.map((_, i) => [[first + g[i] * gap, 1]]); } });
/** Today, if the schools whose hours nobody published really all rang at one time. */
export const bunched = (at) => ({ name: `Today, unknown hours at ${at}`, make: (S) => S.map((s) => [[s.start ?? at, 1]]) });
export const planOf = (k) => { const [n, a, b] = String(k).split(':'); return n === 'grid' ? grid(+a, +b) : n === 'bunched' ? bunched(+a) : PLANS[k]; };
