// Copied as it is from the Mangalore 3D Travel project (src/data/bell.js), December 2026. Everything on this page is worked out from it, live.
// Change it there first, then copy it here again.
// What does a school bell do to a road? A waiting line, worked out second by second, for one direction of KRR Road past Gate 6 of St Aloysius.
// This is the plain model traffic engineers start with: so many vehicles come, so many can pass, the rest wait. A vehicle that stops to let a
// child out takes a place at the kerb; when those are full it stands in the road and takes a lane away.
// Nobody has counted anything here yet. Every number in ASSUMED is a guess to be replaced by a count, and changing one changes the answer.
export const ASSUMED = {
  school: 240,            // vehicles that stop at the gate before the bell
  same_side: 0.65,        // share of them that comes on this side of the road
  others: 200,            // vehicles on the way to other schools near by for 8:00, both directions together; they only pass
  early: 12, spread: 5,   // minutes before the bell: on average, and how far apart (standard deviation)
  stand: [20, 50],        // seconds one of them stands
  kerb: 5,                // places at the kerb near the gate
  lane: 750,              // vehicles an hour one lane can pass in mixed traffic; two lanes each way
  traffic: 1150,          // everyone else, vehicles an hour in this direction at the busiest time (9:00)
};
export const FROM = 390, TO = 555; // 6:30 to 9:15, so that a bell from 7:00 on has all its arrivals inside
/** How busy the road is without any school, 0..1 of the busiest hour. A guess at the shape of a morning. */
export const morning = (m) => { const K = [[420, 0.38], [450, 0.52], [480, 0.74], [510, 0.92], [540, 1], [600, 0.94]]; for (let i = 1; i < K.length; i++) if (m <= K[i][0]) { const [a, b] = [K[i - 1], K[i]], t = (m - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * Math.max(0, t); } return K[K.length - 1][1]; };
const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** bells: [[minute, share of the school]], [] = no school day. Gives the mean of `days` mornings, each with its own chance. */
export function mornings(bells, change = {}, days = 40) {
  const A = { ...ASSUMED, ...change }, N = (TO - FROM) * 60, per = TO - FROM, wait = new Float64Array(per), stood = new Float64Array(per), out = { lost: 0, worst: 0, line: 0, blocked: 0 }, each = [];
  for (let d = 0; d < days; d++) {
    const r = random(1000 + d * 77), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185 * r()), when = (bell) => Math.floor((bell - Math.max(0.5, A.early + A.spread * gauss()) - FROM) * 60), extra = new Uint16Array(N), stop = new Uint16Array(N), leave = new Uint16Array(N + 60);
    for (const [bell, part] of bells) for (let i = Math.round(A.school * A.same_side * part); i--;) { const t = when(bell); if (t >= 0 && t < N) stop[t]++; }
    if (bells.length) for (let i = Math.round(A.others / 2); i--;) { const t = when(480); if (t >= 0 && t < N) extra[t]++; }
    let line = 0, here = 0, can = 0, lost = 0, top = 0, blocked = 0, worst = 0; for (let t = 0; t < N; t++) {
      const m = FROM + t / 60, come = (A.traffic * morning(m)) / 3600; here -= leave[t]; for (let i = stop[t]; i--;) { here++; leave[Math.min(N + 59, t + Math.round(A.stand[0] + r() * (A.stand[1] - A.stand[0])))]++; }
      if (r() < come) line++; line += extra[t] + stop[t]; const shut = here > A.kerb; can += (shut ? A.lane : 2 * A.lane) / 3600; if (line > 0 && can >= 1) { line--; can -= 1; } else if (line === 0) can = Math.min(can, 1);
      if (shut) blocked++; lost += line / 60; top = Math.max(top, line); worst = Math.max(worst, line * 3600 / (shut ? A.lane : 2 * A.lane) / 60); const i = Math.floor(t / 60); wait[i] += line / 60 / days; stood[i] += here / 60 / days;
    } out.lost += lost / days; out.line += top / days; out.worst += worst / days; out.blocked += blocked / 60 / days; each.push(lost);
  }
  const mean = out.lost, sd = Math.sqrt(each.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, days - 1)); return { ...out, spread: sd, waiting: Array.from(wait), standing: Array.from(stood) };
}
/** lost: minutes lost by everybody together; line: longest line of waiting vehicles; blocked: minutes with a lane shut. */
export const CASES = [
  { id: 'none', name: 'No school', bells: [] }, { id: 'together', name: 'Everyone at 8:00', bells: [[480, 1]] }, { id: 'early15', name: 'Primary at 7:45', bells: [[465, 1]] },
  { id: 'early30', name: 'Primary at 7:30', bells: [[450, 1]] }, { id: 'late30', name: 'Primary at 8:30', bells: [[510, 1]] }, { id: 'split', name: 'Two halves, 7:40 and 8:20', bells: [[460, 0.5], [500, 0.5]] },
];
