// Measured layout of the Court Road entrance, Mangaluru.
// Units are metres. e = east, n = north, h = height above the junction surface.
// Origin: Street View camera position 12.87586 N, 74.8450592 E (May 2025). Links and dates: src/data/sources.js (junction).
// See docs/MEASUREMENTS.md for how each value was obtained and how sure it is.

export const ORIGIN = { lat: 12.87586, lon: 74.8450592 };
export const CAMERA_HEIGHT = 2.1; // the car's camera above the road, from the widths of KRR Road and known vehicles (it was taken as 2.5 m at first)

export const VIEWS = {
  entrance: { label: 'Entrance', e: 0, n: 0, heading: 205 },
  banyan: { label: 'Banyan', e: 0, n: 0, heading: 240 },
  radha: { label: 'Radha Medicals', e: 0, n: 0, heading: 20 },
  gate7: { label: 'Gate 7', e: 0, n: 0, heading: 136 },
  krr: { label: 'KRR Road', e: 29.7, n: 1.1, heading: 261 },
  slope: { label: 'Up the slope', e: -20.85, n: -23.7, heading: 241 },
  iti: { label: 'St Aloysius ITI', e: -56.97, n: -42.2, heading: 325 },
  down: { label: 'Looking back', e: -20.85, n: -23.7, heading: 66 },
};

// ---- polylines -------------------------------------------------------------
// Court Road, May 2025: both kerbs measured from six camera spots (9.1 m of concrete between them). This line is not the middle of the road:
// it lies between the two moving lanes, 1.05 m right of the middle, because the left side is one long row of parked bikes and cars.
export const COURT = smooth([[-2.5, -6], [-8, -15], [-21.9, -23.3], [-34.2, -29.6], [-43.9, -34.2], [-62.7, -44.2], [-72.4, -49.4], [-86.1, -56.7], [-107, -67], [-128, -75], [-142.5, -78.4], [-157, -79.8]], 160);
/** The real middle of the concrete, where the long joint runs, in metres right of COURT. */
export const COURT_JOINT = -0.7;
export const KRR = [[-150, 0.5], [-73, -0.5], [0, -1.2], [31, -0.8], [61, 1.2], [87, 3], [135, 7]];

// Laterite wall on the south side of KRR Road, from Gate 6 down to the Gate 7 pillar
// Its foot by crossing sight lines from seven camera positions between e 20 and e 90 (May 2025), good to about 0.4 m.
export const SOUTH_WALL = [[80.6, -6.8], [78.4, -6.7], [74, -6.5], [70, -6.3], [65, -6.4], [60, -6.8], [56.6, -7.8], [54, -8.8], [49, -9.8], [43.6, -10.2], [38, -10.2], [33, -9.8], [27, -9.4], [21.7, -9.2], [17.2, -10.6], [8.9, -15], [4.6, -16.9]];
/** Raised concrete walk along the wall: its kerb. It starts at e 57; nothing like it further east. */
export const SOUTH_KERB = [[57, -6.9], [50, -8.1], [45, -8.1], [39.2, -7.4], [32.2, -7.1], [25, -7.2], [20, -7.5], [17, -7.9]];
export const GATE_FAR_POST = [0.55, -19.55];

function smooth(pts, count) {
  const out = [];
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const per = Math.ceil(count / (pts.length - 1));
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const cum = [0];
for (let i = 1; i < COURT.length; i++) cum.push(cum[i - 1] + Math.hypot(COURT[i][0] - COURT[i - 1][0], COURT[i][1] - COURT[i - 1][1]));
export const COURT_LENGTH = cum[cum.length - 1];

/** Nearest point on Court Road: s = metres uphill from the mouth, r = metres right of centre (facing uphill). */
export function courtFrame(e, n) {
  let best = 1e9, s = 0, r = 0;
  for (let i = 1; i < COURT.length; i++) {
    const [ax, ay] = COURT[i - 1], [bx, by] = COURT[i];
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((e - ax) * dx + (n - ay) * dy) / L2));
    const px = e - ax - dx * t, py = n - ay - dy * t, d = px * px + py * py;
    if (d < best) { best = d; s = cum[i - 1] + t * Math.sqrt(L2); r = Math.sqrt(d) * (px * dy - py * dx > 0 ? 1 : -1); }
  }
  return { s, r };
}
/** World point for (s, r) in Court Road coordinates. */
export function courtPoint(s, r = 0) {
  let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const [ax, ay] = COURT[i - 1], [bx, by] = COURT[i], L = cum[i] - cum[i - 1], t = (s - cum[i - 1]) / L;
  const ux = (bx - ax) / L, uy = (by - ay) / L;
  return [ax + (bx - ax) * t + uy * r, ay + (by - ay) * t - ux * r, Math.atan2(ux, uy)];
}

// The climb, from posts and lamps seen from two camera spots each: [metres from the mouth, height]. Steepest beside the ITI (12%), 7 to 9% above it.
const CLIMB = [[0, 0], [13, 0], [18, 0.32], [26.5, 1.15], [47, 3.6], [67.5, 5.9], [77, 6.75], [97, 8.6], [127.5, 10.9], [138, 11.7], [168, 13.9], [176, 14.5], [200, 16.3]];
const TAN = CLIMB.map((p, i) => { if (!i || i === CLIMB.length - 1) return 0; const a = CLIMB[i - 1], b = CLIMB[i + 1], u = (p[1] - a[1]) / (p[0] - a[0]), v = (b[1] - p[1]) / (b[0] - p[0]); return u * v <= 0 ? 0 : 2 * u * v / (u + v); }); TAN[TAN.length - 1] = 0.075;
export const GRADE = 0.1, CLIMB_START = 13;
export const courtHeight = (s) => { if (s <= 0) return 0; let i = 1; while (i < CLIMB.length - 1 && CLIMB[i][0] < s) i++; const [a, b] = [CLIMB[i - 1], CLIMB[i]], L = b[0] - a[0], t = Math.min(1, (s - a[0]) / L), u = 1 - t; return a[1] * u * u * (1 + 2 * t) + b[1] * t * t * (3 - 2 * t) + L * t * u * (TAN[i - 1] * u - TAN[i] * t) + Math.max(0, s - b[0]) * 0.075; };

// Court Road edges (metres right of COURT): kerbs, back of the concrete footpaths, foot of the left wall
export const EDGE = { kerbR: 3.5, pathR: 4.85, kerbL: -5.6, wallL: -6.95 };
/** Top of the left retaining wall above the road, read against the wall line from P1, P2, P4, P5 and P6: a step up at 47.7 m, then slowly lower. */
const LEFT_TOP = [[18, 2.6], [26, 3.1], [36, 3.1], [43, 2.92], [47.6, 2.92], [47.9, 3.42], [58, 3.5], [70, 3.6], [80, 3.4], [95, 2.75], [104, 2.95], [127, 3.05], [180, 3.1]];
const lerpAt = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
export const leftTop = (s) => lerpAt(LEFT_TOP, s);
/** Cut bank of red earth above the wall, highest across from the canteen. */
export const redBank = (s) => 1.45 * Math.max(0, Math.min(1, (s - 74) / 12)) * Math.max(0, Math.min(1, (134 - s) / 20));
export const wallR = (s) => (s < 106 ? 6.1 : s > 114 ? 4.8 : 4.75); // foot of the right wall: behind a verge at first, hard against the footpath above the small iron gate

const line = (pts) => pts.slice().sort((a, b) => a[0] - b[0]);
const yAt = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return pts[pts.length - 1][1];
};
export const COURT_LEFT_WALL = [GATE_FAR_POST, [-4, -25]].concat(range(20, 150, 3).map((s) => courtPoint(s, EDGE.wallL).slice(0, 2)));
// Wall of the ITI: from the corner by the transformer up to the gate, then again from the gate past the canteen
export const COURT_RIGHT_WALL = [[-26.6, -19.5], [-29.6, -21], [-32.4, -22.4], [-35.7, -24.1], [-39.4, -25.9], [-44.7, -28.1], [-49.5, -29.9], [-53.2, -31.1]];
export const COURT_RIGHT_WALL_2 = [[-62, -37.6], [-65.2, -39.1], [-68.6, -40.6], [-72.2, -42.3], [-75.8, -44.2], [-79.4, -46.2], [-83, -48.2], courtPoint(97.5, 6.1).slice(0, 2), courtPoint(102, 6).slice(0, 2), courtPoint(107, 5.3).slice(0, 2), [-98.8, -57.9], [-102.4, -59.6]].concat(range(118, 151, 3).map((s) => courtPoint(s, wallR(s)).slice(0, 2)));
/** The ITI gateway: tall and short pylon, and the terracotta wall that joins it to the boundary wall. */
export const ITI_GATE = { tall: [-61.6, -37], short: [-59.2, -30.2], end: [-53.6, -31.3] };
export const ITI_CORNER_N = [-26.9, -11.3];
// Along KRR Road, from sight lines crossed between four Street View positions (May 2025; docs/ALOYSIUS-SURVEY.md): a high laterite wall as far as the gate of the workshops,
// a drive 8 m wide, then a lower wall holding up the yard.
export const KRR_ITI_WALL = [ITI_CORNER_N, [-34.8, -12.6], [-52.8, -14.9], [-69.3, -15.5], [-77.6, -17.7], [-78.4, -17.2], [-87, -13.4], [-102, -13], [-121, -14.6], [-134.7, -16.1], [-150, -17.7]];
export const KRR_ITI_GATE = 5; // the gap in it: between this point and the next
/** The yard behind Court Road's gate lies on top of the workshops, one storey above KRR Road. Front of the workshops, edge of the terrace with canteen and classrooms, edge of the paved lane above the ball court. */
export const ITI_TERRACE = [[-152, -54.2], [-103.4, -37.6], [-99.7, -40.4], [-87.9, -34.9], [-82.6, -37.2], [-81.4, -48]];
const DECK = 5.8, ITI_FRONT = [[-101.4, -19.9], [-80.4, -21.5], [-74.4, -22.2]], ITI_NORTH = [[-142.8, -18.2], [-100.9, -20.7]], ITI_LANE = [[-152, -49.6], [-124, -40], [-119, -33]];
/** KRR Road falls two metres from Court Road to the west end of the institute (Street View altitude 41, 40, 39 m; three crossed views agree). */
export const krrFall = (e) => -2 * ss(-46, -122, e);
// East of the laterite wall: Gate 6, then a low terracotta wall up to the hotel's brick pier (Street View U, headings 200 and 250, May 2025; about 1 m). The hotel's own ground is level with the road.
export const LOW_WALL = [[104.6, -6.2], [98, -5.7], [91.2, -5.3]], GATE6 = [[90.9, -5.6], [89.1, -7.2], [84.2, -8], [80.6, -6.8]];
const southLine = line([[112, -97], [105.3, -96], [104.9, -6.6], [91.2, -5.7], [89.1, -7.7], [84.2, -8.3], [82.6, -8], ...SOUTH_WALL, ...COURT_LEFT_WALL, ...range(152, 175, 3).map((s) => courtPoint(s, EDGE.wallL - 0.1).slice(0, 2))]);
const itiSouth = line([ITI_CORNER_N, ...COURT_RIGHT_WALL, ITI_GATE.short, ...COURT_RIGHT_WALL_2, ...range(153, 175, 3).map((s) => courtPoint(s, 5).slice(0, 2))]);
const itiNorth = line([...KRR_ITI_WALL.slice(0, KRR_ITI_GATE), [-78.5, -9.6], [-87, -9.6], [-87.1, -13.3], ...KRR_ITI_WALL.slice(KRR_ITI_GATE + 2)]), ITI_HALL = [[-74.4, -26.1], [-65.2, -28.1], [-60.6, -28.4], [-52, -30.3]]; // the step down to the hall is hidden behind the low parapet
export const southBoundary = (e) => yAt(southLine, e);
/** Middle of the ITI's wall along KRR Road. */
export const itiWallN = (e) => yAt(itiNorth, e);
const southKerb = line(SOUTH_KERB);
export function range(a, b, st) { const o = []; for (let x = a; x <= b; x += st) o.push(x); return o; }

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const krrCentre = (e) => yAt(KRR, e);

// Gate 7 ramp, leading south-east into the campus
export const RAMP = [[2.3, -18.8], [5.5, -22], [10, -22.8], [17, -19.8], [28, -20], [42, -24]];
export function rampInfo(e, n) {
  let best = 1e9, s = 0, L = 0;
  for (let i = 1; i < RAMP.length; i++) {
    const [ax, ay] = RAMP[i - 1], [bx, by] = RAMP[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
    const t = Math.max(0, Math.min(1, ((e - ax) * dx + (n - ay) * dy) / (l * l))), d = Math.hypot(e - ax - dx * t, n - ay - dy * t);
    if (d < best) { best = d; s = L + t * l; } L += l;
  }
  return { d: best, s };
}

/** Which land the point belongs to. Decides height and surface. */
export function zone(e, n) {
  if (n < southBoundary(e)) return 'campus';
  if (e < ITI_CORNER_N[0] && n < yAt(itiNorth, e) - 0.1 && n > yAt(itiSouth, e)) return 'iti';
  return 'street';
}

// North of the shops the land falls away: the lane beside the flats drops 2.5 m in its first 20 m, then runs level (Street View altitude 41 m on
// KRR Road, 38 m at both positions in the lane; the slope is seen from both ends).
export const NORTH_DIP = 2.5;
export const northDip = (e, n) => { const w = ss(22, 32, n); return ss(11, 31, n) * ss(38 - 14 * w, 50 - 12 * w, e) * (1 - ss(86, 98, e)); };
/** How far up the drive of the ITI: 1 where the paving runs level from the road to the gate, 0 away from it. */
const apron = (e) => ss(-51.8, -53.8, e) * ss(-65.4, -63.4, e);
/** Height of the road and its edges. */
function streetHeight(e, n, s, r, hc) {
  const onCourt = e < -27 && n > (itiWallN(e) + yAt(itiSouth, e)) / 2 ? 0 : ss(-9.5, -17, n), k = apron(e); // along the ITI's wall the ground belongs to KRR Road
  let h = hc * onCourt;
  if (r > EDGE.kerbR && s > 20) h += (0.15 * (1 - k * (1 - ss(EDGE.kerbR + 0.3, 5, r))) + (1 - k) * (s < 60 ? ss(EDGE.pathR, 6.6, r) * 0.22 : ss(EDGE.pathR + 0.1, 5.6, r) * (0.55 + 0.12 * Math.sin(s * 0.7)) * ss(110, 104, s))) * onCourt; // earth verge below the gate, a cut bank of red earth above it
  if (r < EDGE.kerbL && s > 24) h += 0.15 * onCourt;
  if (n > 7) h += 0.05 * Math.min(6, n - 7);
  if (n < -6 && e < 57.2 && e > 16.5 && n < yAt(southKerb, e)) h += 0.14; // raised concrete walk
  if (n < -4) h += 0.5 * ss(-4.4, -8, n) * ss(82.6, 84.4, e) * (1 - ss(89, 90.8, e)); // broken concrete apron rising to Gate 6
  h += krrFall(e) * (1 - onCourt) - NORTH_DIP * northDip(e, n);
  return h - 0.012 * Math.abs(n - krrCentre(e)) * (1 - onCourt) * (1 - 0.8 * ss(10, 24, n));
}
/** Grounds of the ITI: a low strip along KRR Road with the drive to the workshops, the paved yard on top of them, the ball court at the west end, the terrace with canteen and classrooms. */
function yardHeight(e, n, hc) {
  const near = n - yAt(itiSouth, e), top = yAt(ITI_TERRACE, e), heap = (h) => h + (Math.max(h, hc + 0.35) - h) * (1 - ss(0.3, 2.6, near)) * ss(-62.5, -66, e); // earth is heaped against the inside of the wall along the upper part
  if (e > -74.4 && n > yAt(ITI_HALL, e)) return 2.7; // beside the hall
  if (e < -74.4) {
    const drive = krrFall(e) - 0.05 + (0.55 - krrFall(e)) * ss(-9, -22, n), low = drive + (0.7 - drive) * ss(-85.6, -88.8, e);
    if (n > (e > -101.4 ? yAt(ITI_FRONT, e) - 1 : yAt(ITI_NORTH, e) - 3)) return low;
    if (e < -124 && n > yAt(ITI_LANE, e)) return e < -149.6 ? 3 : 1;
    if (e < -82.2 && n < top - 1.2) return heap(9.35); // the step stands behind a wall
  }
  return heap(DECK + 0.4 * ss(-73, -61, e));
}
/** Ground height in metres above the junction. */
export function height(e, n) {
  const { s, r } = courtFrame(e, n);
  const hc = courtHeight(s);
  const z = zone(e, n);
  if (z === 'campus') {
    const depth = southBoundary(e) - n;
    const base = e > 4 ? 3.0 - 2.3 * ss(48, 84, e) : courtHeight(s) + (s > 20 ? leftTop(s) * (1 - ss(146, 150, s)) + ss(146, 150, s) * Math.min(leftTop(s), Math.max(0.1, (-r - 7.7) * 0.7)) - 0.12 + redBank(s) * ss(0.35, 0.95, depth) : 3.3);
    const terrace = (1 - ss(9, 14, e)) * ss(-20, -14, e);
    // A level yard behind the wall for the college blocks, then the hill. Up the drive of Gate 6 the ground climbs evenly to the school (12 cm a metre), which stands level.
    const flat = 8 + 24 * ss(10, 22, e), school = 0.5 + 0.125 * Math.max(0, Math.min(46, -8 - n)), w = ss(70, 83, e);
    const hill = ((base + ss(0, 6, depth) * 0.8 + Math.max(0, depth - flat) * 0.17) * (1 - w) + school * w) * (1 - terrace) + terrace * (2.75 + 0.25 * ss(-23, -26, n) + 2.1 * ss(-27.2, -27.7, n) + 2 * ss(-31, -31.6, n) + Math.max(0, -33 - n) * 0.16);
    const k = rampInfo(e, n);
    const ramp = Math.min(4.6, Math.max(0, k.s) * 0.125);
    return ramp + (hill - ramp) * ss(3.75, 4.3, k.d);
  }
  if (z === 'iti') return yardHeight(e, n, hc);
  return streetHeight(e, n, s, r, hc);
}
/** Same ground, but the step up to a higher plot is kept behind its wall so no earth pokes through the masonry. */
export function meshHeight(e, n) {
  if ((e > 84.3 && e < 89 && n > -11 && n < -5) || (e > -89 && e < -78.6 && n > -21 && n < -9) || (e > -63.5 && e < -58.9 && n > -37 && n < -30.4)) return height(e, n); // an open gate has no wall to hide a step behind
  if (zone(e, n) !== 'street') { if (e < -104) for (const [x, y] of [[0, e < -147 ? 2.2 : 1.35], [0, 1.35], [0.8, 0.9], [-0.8, 0.9], [0, -1.1], [0.7, -0.8], [-0.7, -0.8]]) if (zone(e + x, n + y) === 'street') { const { s, r } = courtFrame(e, n); return streetHeight(e, n, s, r, courtHeight(s)) - 0.1; } /* coarser ground here */ for (const [x, y] of [[0, 0.62], [0.5, 0.4], [-0.5, 0.4], [0, -0.45], [0.4, -0.3], [-0.4, -0.3]]) if (zone(e + x, n + y) === 'street') { const { s, r } = courtFrame(e, n); return streetHeight(e, n, s, r, courtHeight(s)) - 0.1; } }
  else { const { s, r } = courtFrame(e, n); if (n < -17 && s > 21 && ((r > EDGE.kerbR - 0.4 && r < EDGE.pathR + 0.05 && (s < 58.5 || s > 70.5)) || (r < EDGE.kerbL + 0.4 && r > EDGE.wallL - 0.6))) return courtHeight(s) - 0.03; } // the footpaths are slabs of their own (src/walls.js), so the step stays sharp
  return height(e, n);
}

// Street lights and poles seen in Street View. arm = compass direction of the lamp arm (degrees).
export const LAMPS = [
  { e: -2.75, n: 6.7, H: 5.4, arm: 180, src: 'two views' },
  { e: -2.3, n: -18.5, H: 6.6, arm: 320, src: 'two views' },
  { e: -15.8, n: -9.9, H: 8.4, arm: 60, src: 'one view + kiosk' },
  { e: 10.3, n: -10.6, H: 6.4, arm: 330, double: true, src: 'two views' },
  { e: 38.6, n: -9.3, H: 5.8, arm: 350, src: 'three views' },
  { e: -23.9, n: -31.3, H: 9, arm: 335, src: 'one view' },
  { e: -46.2, n: -42.3, H: 8.6, arm: 335, src: 'one view' },
  { e: -66.7, n: -53.2, H: 8.8, arm: 335, src: 'one view' },
  { e: -38.2, n: -25.8, H: 9, arm: 155, src: 'two views' },
  { e: -60.8, n: -38.2, H: 9, arm: 155, src: 'three views' },
  { e: -82.9, n: -49.4, H: 8.6, arm: 155, src: 'two views' },
  { e: -105.7, n: -61.7, H: 8.9, arm: 155, src: 'two views' },
  { e: -112.8, n: -76.3, H: 8.8, arm: 335, src: 'one view' },
  { e: 53.3, n: 7.6, H: 5.7, arm: 190, src: 'two views' },
  { e: 24.6, n: 7.25, H: 5.6, arm: 180, src: 'two views' },
];

// Where rubbish, grit and leaves collect: along kerbs and wall feet, and under the banyan.
export const SHADE_TREES = [{ e: -19.5, n: -12.5, r: 11, h: 12 }, { e: -21, n: 13, r: 6, h: 9 }];
export function litterEdges() {
  const c = (a, b, r) => range(a, b, 4).map((s) => courtPoint(s, r).slice(0, 2)), k = (e0, e1, d) => range(e0, e1, 5).map((e) => [e, krrCentre(e) + d]);
  return [{ pts: c(22, 150, EDGE.kerbR - 0.3), spread: 0.5, n: 5 }, { pts: c(22, 60, 5.3), spread: 0.8, n: 4 }, { pts: c(76, 150, 4.7), spread: 0.6, n: 5 }, { pts: c(24, 150, EDGE.kerbL + 0.35), spread: 0.5, n: 4 }, { pts: k(-100, -28, -8.2), spread: 1.4, n: 4 }, { pts: k(16, 57, -7.9), spread: 1.3, n: 3 }, { pts: k(-60, 58, 7.2), spread: 1.6, n: 7 }, { pts: k(-40, 40, 9.4), spread: 1.2, n: 3 }, { pts: [[-13, -9.8], [-7, -9.4], [-1, -8.4]], spread: 2.4, n: 1.6 }, { pts: [[-24, -10], [-15, -9.4], [-13, -15], [-20, -19]], spread: 2.4, n: 6 }, { pts: k(-90, 55, 0), spread: 6.5, n: 2 }];
}
