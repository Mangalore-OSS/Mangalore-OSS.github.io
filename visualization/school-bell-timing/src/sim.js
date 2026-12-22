// A morning in Mangaluru, second by second. Every vehicle follows the real roads and waits in a real queue: it can only go on when the road ahead has room
// and when the junction has let the ones in front through. The same file runs in the browser and on the command line. It knows nothing about pictures.
// ---- what goes in. Everything under GUESS is a guess or a rule of thumb, not a count; changing one changes the answer.
export const GUESS = {
  from: 390, to: 675,          // 6:30 to 11:15, minutes after midnight
  sample: 0.25,                // one simulated vehicle stands for four real ones, on roads that let through a quarter
  flow: 2.5,                   // how much more a road lets through than its map class says; set so that the busiest hour matches the counts
  busy: 40000,                 // everybody else: trips an hour at the busiest time, whole map; set together with flow
  peak: 9.25 * 60,             // when that is
  mode: { bus: 0.447, auto: 0.18, two: 0.12, car: 0.047 }, // share of pupils; the rest walk or cycle. Survey of 150 pupils in Mangaluru, 2017 ("others" is read as two-wheelers)
  load: { bus: 40, auto: 4, two: 1.2, car: 1.3 },          // pupils in one vehicle
  schoolbus: 0.5,              // half of the bus pupils come in buses that run for the school, the others in city buses that run anyway
  room: { bus: 3, auto: 1, two: 0.5, car: 1 },             // how much road one takes, in cars (IRC 106 uses the same idea)
  dwell: { bus: 60, auto: 40, two: 25, car: 45 },          // seconds at the gate
  early: 12, spread: 6,        // minutes before the bell that people aim for, and how far apart
  reach: 2600,                 // how far children live from school, metres (falls off with distance)
  watchful: 0.5,               // share of drivers who look every ten minutes which way is quickest; the others take their usual way
  patience: 15,                // seconds before a blocked driver squeezes in anyway
  kerb: 6,                     // places to stop at a gate without standing in the road
};
const mulberry = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** How full the roads are without any school, 0..1 through the morning. A guess at the shape: slow start, busiest a little after nine. */
export const shape = (m, peak = GUESS.peak) => { const d = m - peak; return d < 0 ? 0.1 + 0.9 * Math.exp(-((d / 95) ** 2)) : 0.88 + 0.12 * Math.exp(-((d / 60) ** 2)); };

/** What is different after school: people go home, those who fetch children come early and wait at the gate until the last bell. */
export const EVENING = { busy: 36000, low: 0.7, from: 780, to: 1245, peak: 18 * 60, early: 9, spread: 5 }; // 13:00 to 20:45; busiest around six is a guess
/** The same for the afternoon: half full after lunch, busiest around six, thinning out after half past seven. */
export const dusk = (m, peak = EVENING.peak) => { const d = m - peak; return d < 0 ? EVENING.low + (1 - EVENING.low) * Math.exp(-((d / 75) ** 2)) : 0.15 + 0.85 * Math.exp(-((d / 95) ** 2)); };

/** How strongly the middle of the city draws people, and how far that reaches in metres. Set so that the counted roads match. */
export const CENTRE = { pull: 2.2, reach: 1900 };

export class City {
  constructor(net, CENTRE_ = {}) {
    Object.assign(CENTRE, CENTRE_);
    const { nodes, links, classes } = net; this.net = net; const n = (this.n = nodes.length), m = (this.m = links.length); this.x = nodes.map((q) => q[0]); this.y = nodes.map((q) => q[1]); this.home = nodes.map((q) => q[2]);
    this.from = Int32Array.from(links, (l) => l[0]); this.to = Int32Array.from(links, (l) => l[1]); this.len = Float32Array.from(links, (l) => l[2]); this.cls = Uint8Array.from(links, (l) => l[3]); this.lanes = Float32Array.from(links, (l) => l[4]);
    this.free = Float32Array.from(links, (l) => l[2] / (classes[l[3]].v / 3.6) + (l[3] > 0 ? 3 : 0)); // seconds with an empty road, and a little for the junction
    this.cap = Float32Array.from(links, (l) => (classes[l[3]].lane * l[4]) / 3600); // cars a second
    this.hold = Float32Array.from(links, (l) => Math.max(4, (l[2] * l[4]) / 6.5)); // cars that fit
    const head = new Int32Array(n + 1), into = new Int32Array(m); for (let i = 0; i < m; i++) head[this.to[i] + 1]++; for (let i = 0; i < n; i++) head[i + 1] += head[i]; const at = head.slice(); for (let i = 0; i < m; i++) into[at[this.to[i]]++] = i; this.head = head; this.into = into;
    // places people go: 70 patches of homes, and the ways out of town
    const big = [...Array(n).keys()].filter((i) => this.home[i] > 0); const r = mulberry(11), C = []; for (let i = 0; i < 70; i++) { let b = -1, bd = -1; for (let k = 0; k < 30; k++) { const q = big[Math.floor(r() * big.length)], d = C.reduce((s, c) => Math.min(s, Math.hypot(this.x[q] - this.x[c], this.y[q] - this.y[c])), 1e9) * (0.3 + r()); if (d > bd) { bd = d; b = q; } } C.push(b); }
    this.zones = C; this.zoneOf = Int32Array.from({ length: n }, (_, i) => { let b = 0, bd = 1e12; C.forEach((c, k) => { const d = (this.x[i] - this.x[c]) ** 2 + (this.y[i] - this.y[c]) ** 2; if (d < bd) { bd = d; b = k; } }); return b; });
    // the highways out of town: how much of the through traffic each takes is a guess from their size
    this.gates = (net.gates || []).map((g) => [g, this.x[g] > 5000 ? 0.8 : this.x[g] > 0 && this.y[g] > 0 ? 0.35 : 1]); this.gateSum = this.gates.reduce((q, g) => q + g[1], 0);
    // what draws people in the morning: main streets, more so near the middle
    const pull = new Float64Array(70); for (let i = 0; i < m; i++) if (this.cls[i] >= 1 && this.cls[i] <= 3) { const d = Math.hypot(this.x[this.to[i]] + 200, this.y[this.to[i]] + 500); pull[this.zoneOf[this.to[i]]] += this.len[i] * (4 - this.cls[i]) * (0.25 + Math.exp(-((d / CENTRE.reach) ** 2)) * CENTRE.pull); }
    this.pull = pull; this.homeSum = this.sums(this.home); this.pullSum = this.sums(pull);
  }
  sums(w) { const s = new Float64Array(w.length); let t = 0; for (let i = 0; i < w.length; i++) s[i] = t += w[i]; return s; }
  draw(s, u) { const v = u * s[s.length - 1]; let a = 0, b = s.length - 1; while (a < b) { const c = (a + b) >> 1; if (s[c] < v) a = c + 1; else b = c; } return a; }
  nearest(x, y, main = 5) { let b = 0, bd = 1e12; for (let i = 0; i < this.m; i++) { if (this.cls[i] > main) continue; const j = this.to[i], d = (this.x[j] - x) ** 2 + (this.y[j] - y) ** 2; if (d < bd) { bd = d; b = j; } } return b; }
  /** Next link towards `goal` from every junction, given seconds per link. */
  tree(goal, cost, out, dist) {
    const { n, head, into, from } = this; dist.fill(1e9); out.fill(-1); dist[goal] = 0; const H = [goal], K = [0]; let size = 1; void n;
    const push = (v, k) => { let i = size++; while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= k) break; H[i] = H[p]; K[i] = K[p]; i = p; } H[i] = v; K[i] = k; };
    while (size) { const v = H[0], k = K[0], lv = H[--size], lk = K[size]; if (size) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= size) break; if (c + 1 < size && K[c + 1] < K[c]) c++; if (K[c] >= lk) break; H[i] = H[c]; K[i] = K[c]; i = c; } H[i] = lv; K[i] = lk; } if (k > dist[v]) continue; for (let q = head[v]; q < head[v + 1]; q++) { const l = into[q], u = from[l], d = k + cost[l]; if (d < dist[u]) { dist[u] = d; out[u] = l; push(u, d); } } }
  }
}
const MODES = ['bus', 'auto', 'two', 'car'];
/**
 * One morning. schools: [{x, y, pupils, bells: [[minute, share], …]}] (no bells: closed; mode: how its own pupils travel, if that is known). opt: {shut: links nobody drives through, only to a place on it, part: 'evening' for the way home, then the bells are the last ones, seed, change, habit, watch, onProgress}. watch: also keep how many vehicles stood or drove on every road, and how many of them for a school
 * Gives minutes lost by everybody (against empty roads), by school vehicles and by others, and for each link how it went every five minutes.
 */
export function morning(city, schools, opt = {}) {
  const eve = opt.part === 'evening', G = { ...GUESS, ...(eve ? EVENING : null), ...opt.change, mode: { ...GUESS.mode, ...opt.change?.mode } }, seed = opt.seed || 1, C = city, dt = 3, T0 = G.from * 60, steps = ((G.to - G.from) * 60) / dt, f = G.sample, w = 1 / f;
  const hold = Float32Array.from(C.hold, (h) => Math.max(h * 1.25, 6 * w)), cap = Float32Array.from(C.cap, (c) => c * G.flow); const goals = [...C.zones, ...C.gates.map((g) => g[0])], GZ = C.gates.length, Z = C.zones.length, sNode = schools.map((s) => (s.node ??= C.nearest(s.x, s.y))), goalNode = [...goals, ...sNode], NG = goalNode.length;
  // ---- who travels: [start second, from node, goal, mode room, school or -1, dwell]
  const V = []; { // everybody else: the same people whatever the schools do
    const r = mulberry(seed * 7919 + 1), perMin = (G.busy * f) / 60; let owe = 0; for (let m = G.from; m < G.to; m++) { owe += perMin * (eve ? dusk : shape)(m, G.peak); while (owe >= 1) { owe--; const u = r(), inGate = u < 0.2, outGate = u >= 0.12 && u < 0.32, gate = () => { let q = r() * C.gateSum; for (let i = 0; i < GZ; i++) { q -= C.gates[i][1]; if (q <= 0) return i; } return 0; }, gi = gate(), go = gate(), a = inGate ? C.gates[gi][0] : eve ? C.zones[C.draw(C.pullSum, r())] : C.draw(C.homeSum, r()), b = outGate ? Z + (inGate && go === gi ? (go + 1) % GZ : go) : eve ? C.zoneOf[C.draw(C.homeSum, r())] : C.draw(C.pullSum, r()), k = r(); V.push([(m + r()) * 60 - T0, a, b, k < 0.55 ? 0.5 : k < 0.7 ? 1 : k < 0.94 ? 1 : 3, -1, 0]); } } }
  const others = V.length, cost0 = C.free, dist = new Float64Array(C.n), tmp = new Int32Array(C.n);
  schools.forEach((s, si) => { const r = mulberry(seed * 104729 + si * 613 + 5); if (!s.bells?.length) return; const sx = C.x[sNode[si]], sy = C.y[sNode[si]]; let near = s.near; if (!near) { const h = new Float64Array(C.n); for (let i = 0; i < C.n; i++) h[i] = C.home[i] * Math.exp(-Math.hypot(C.x[i] - sx, C.y[i] - sy) / G.reach); near = s.near = C.sums(h); } C.tree(sNode[si], cost0, tmp, dist);
    for (const mode of MODES) { let count = (s.pupils * (G.alike || !s.mode ? G.mode[mode] : s.mode[mode] * (G.mode[mode] / GUESS.mode[mode])) * (mode === 'bus' ? (G.alike ? G.schoolbus : s.ownbus ?? G.schoolbus) : 1)) / G.load[mode] * f; count = Math.floor(count) + (r() < count % 1 ? 1 : 0); for (let i = 0; i < count; i++) { let u = r(), bell = s.bells[0][0]; for (const [b, part] of s.bells) { bell = b; if ((u -= part) < 0) break; } const g = Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185 * r()), home = C.draw(near, r()), aim = bell - Math.max(1, (mode === 'bus' ? G.early + 6 : G.early) + G.spread * g); V.push([aim * 60 - T0 - dist[home] * 1.15, home, Z + GZ + si, G.room[mode], si, G.dwell[mode], eve ? bell * 60 - T0 + 60 + 420 * r() ** 1.5 : 0]); } } });
  V.sort((a, b) => a[0] - b[0]); const N = V.length, N2 = N * 2; void others;
  // ---- vehicles, two rows each: the trip, and for school vehicles the way on afterwards
  const start = new Float32Array(N2), node = new Int32Array(N2), goal = new Int16Array(N2), room = new Float32Array(N2), school = new Int16Array(N2).fill(-1), dwell = new Uint8Array(N2), next = new Int32Array(N2).fill(-1), ready = new Float32Array(N2), begun = new Float32Array(N2), free = new Float32Array(N2), smart = new Uint8Array(N2), wait0 = new Float32Array(N2), until = new Float32Array(N2); { const r = mulberry(seed * 31 + 9); for (let i = 0; i < N; i++) { const v = V[i]; start[i] = Math.max(0, v[0]); node[i] = v[1]; goal[i] = v[2]; room[i] = v[3]; school[i] = v[4]; dwell[i] = v[5]; until[i] = v[6] || 0; smart[i] = r() < G.watchful ? 1 : 0; } }
  // ---- routes: half of the people take the way they always take, the others look at how slow the roads are (every ten minutes)
  const usual = new Int32Array(NG * C.n), now = new Int32Array(NG * C.n), fd = new Float32Array(NG * C.n), cost = Float32Array.from(C.free), seen = new Float32Array(C.free), shutNow = opt.shut?.length ? new Float32Array(C.m) : null, open = (c) => { if (!shutNow) return c; shutNow.set(c); for (const l of opt.shut) shutNow[l] += 900; return shutNow; }; for (let g = 0; g < NG; g++) { C.tree(goalNode[g], C.free, tmp, dist); fd.set(dist, g * C.n); if (opt.habit || opt.shut) C.tree(goalNode[g], open(opt.habit || C.free), tmp, dist); usual.set(tmp, g * C.n); } now.set(usual); if (opt.habit) cost.set(opt.habit);
  const first = new Int32Array(C.m).fill(-1), last = new Int32Array(C.m).fill(-1), on = new Float32Array(C.m), kids = new Float32Array(C.m), credit = new Float32Array(C.m).fill(3 * w), tick = new Float32Array(C.m).fill(-dt), stuck = new Float32Array(C.m), gate = new Uint8Array(C.m), shut = new Float32Array(C.m).fill(1), standing = new Float32Array(schools.length), gateLinks = sNode.map((q) => { const L = []; for (let i = C.head[q]; i < C.head[q + 1]; i++) L.push(C.into[i]); return L; }); void gate;
  const bins = (G.to - G.from) / 5, watch = opt.watch ? { on: new Float32Array(C.m * bins), kids: new Float32Array(C.m * bins) } : null, slow = new Float32Array(C.m * bins), pass = new Float32Array(C.m * bins), late = new Float64Array(bins), queue = new Float32Array(bins), out = { all: 0, school: 0, others: 0, trips: 0, schoolTrips: 0, otherTrips: 0, left: 0, empty: 0 }, bySchool = new Float32Array(schools.length), nSchool = new Float32Array(schools.length), wheel = [], live = new Uint8Array(C.m), active = []; let at = 0, extra = N; const again = []; // vehicles that come back on the road after the gate
  const enter = (v, l, t) => { next[v] = -1; if (last[l] >= 0) next[last[l]] = v; else first[l] = v; last[l] = v; on[l] += room[v] * w; if (school[v] >= 0) kids[l] += room[v] * w; ready[v] = t + C.free[l]; wait0[v] = t; if (!live[l]) { live[l] = 1; active.push(l); } };
  const way = (v, q) => (smart[v] ? now : usual)[goal[v] * C.n + q], pend = [];
  const done = (v, t) => { const d = Math.max(0, t - begun[v] - free[v]) / 60 * w; out.all += d; out.trips += w; out.empty += free[v] / 60 * w; if (school[v] >= 0) { out.school += d; out.schoolTrips += w; bySchool[school[v]] += d; nSchool[school[v]] += w; } else { out.others += d; out.otherTrips += w; } };
  const depart = (v, t) => { begun[v] = t; free[v] = fd[goal[v] * C.n + node[v]]; const l = way(v, node[v]); if (l < 0) { return; } if (on[l] + room[v] * w > hold[l] * 1.0 && on[l] > 0) { pend.push([v, l]); return; } enter(v, l, t); };
  for (let k = 0; k < steps; k++) {
    const t = k * dt, m = G.from + t / 60, bin = Math.min(bins - 1, Math.floor(t / 300));
    if (k % 200 === 0 && k) { for (let l = 0; l < C.m; l++) cost[l] = C.free[l] + 0.7 * Math.max(0, Math.max(seen[l], first[l] >= 0 ? t - ready[first[l]] + (on[l] / cap[l]) * 0.5 : 0) - C.free[l]) + 0.3 * (cost[l] - C.free[l]); for (let g = 0; g < NG; g++) { C.tree(goalNode[g], open(cost), tmp, dist); now.set(tmp, g * C.n); } seen.set(C.free); opt.onProgress?.(k / steps, m); }
    for (let i = pend.length; i--;) { const [v, l] = pend[i]; if (on[l] + room[v] * w <= hold[l] || on[l] === 0) { pend[i] = pend[pend.length - 1]; pend.pop(); enter(v, l, t); } }
    while (at < N && start[at] <= t) depart(at++, t); const back = again[k]; if (back) for (const v of back) { standing[school[v]] -= w; if (extra < N2) { const q = extra++; node[q] = sNode[school[v]]; const r = ((v * 2654435761) >>> 0) / 4294967296; goal[q] = r < (eve ? 0.85 : 0.55) ? C.zoneOf[node[v]] : C.draw(C.pullSum, (r - (eve ? 0.85 : 0.55)) / (eve ? 0.15 : 0.45)); room[q] = room[v]; school[q] = school[v]; smart[q] = smart[v]; dwell[q] = 0; if (goalNode[goal[q]] !== node[q]) depart(q, t); } again[k] = null; }
    for (let s = 0; s < schools.length; s++) { const x = standing[s] > G.kerb * 1 ? 0.5 : 1; for (const l of gateLinks[s]) shut[l] = x; }
    // take the junctions in a different order each time, so that nobody always goes first
    const A = active.length, o = (k * 7919) % (A || 1); for (let i = 0; i < A; i++) { const l = active[(i + o) % A], c = cap[l] * shut[l] * (t - tick[l]); tick[l] = t; credit[l] = Math.min(3 * w, credit[l] + c); let v; while ((v = first[l]) >= 0 && ready[v] <= t && credit[l] >= room[v] * w * 0.999) {
        const q = C.to[l], arrived = goalNode[goal[v]] === q; if (!arrived) { const l2 = way(v, q); if (l2 < 0) { /* lost */ } else { if (on[l2] + room[v] * w > hold[l2] && on[l2] > 0 && stuck[l] < G.patience) { stuck[l] += dt; break; } } }
        stuck[l] = 0; credit[l] -= room[v] * w; first[l] = next[v]; if (first[l] < 0) last[l] = -1; on[l] -= room[v] * w; if (school[v] >= 0) kids[l] = Math.max(0, kids[l] - room[v] * w); if (on[l] < 0.01) on[l] = 0; const at0 = Math.max(ready[v], t - dt), took = at0 - wait0[v]; seen[l] += 0.2 * (took - seen[l]); slow[l * bins + bin] += took * room[v] * w; pass[l * bins + bin] += room[v] * w; late[bin] += Math.max(0, took - C.free[l]) * w / 60;
        if (arrived) { done(v, at0); if (dwell[v]) { standing[school[v]] += w; const z = Math.min(steps - 1, k + Math.ceil(dwell[v] * (0.6 + 0.8 * (((v * 40503) & 1023) / 1023)) / dt), 1e9), z1 = Math.min(steps - 1, Math.max(z, Math.ceil(until[v] / dt))); (again[z1] ||= []).push(v); } } else { const l2 = way(v, q); if (l2 >= 0) enter(v, l2, at0); else done(v, at0); }
      } }
    if (k % 20 === 0) for (let i = active.length; i--;) if (first[active[i]] < 0) { live[active[i]] = 0; active[i] = active[active.length - 1]; active.pop(); }
    if (k % 20 === 0) { let q = 0; for (const l of active) if (on[l] > hold[l] * 0.5) q += (C.len[l] * on[l]) / hold[l] / 1000; queue[bin] += q / 5; if (watch) for (const l of active) { watch.on[l * bins + bin] += on[l] / 5; watch.kids[l * bins + bin] += kids[l] / 5; } }
  }
  for (let l = 0; l < C.m; l++) for (let v = first[l]; v >= 0; v = next[v]) { out.left += w; done(v, steps * dt); } for (const [v] of pend) { out.left += w; done(v, steps * dt); }
  return { ...out, late: Array.from(late), queue: Array.from(queue), slow, pass, bins, watch, bySchool: Array.from(bySchool, (d, i) => d / (nSchool[i] || 1)), vehicles: N * w };
}

/** What a normal morning costs on every road, averaged over 7:30 to 10:00 (or 16:00 to 19:40), after people have tried their ways for some weeks: each round half of what was learnt before is kept. */
export function habits(city, schools, opt = {}, rounds = 8, start = null) {
  let habit = start; const m = city.m; for (let k = 0; k < rounds; k++) { const r = morning(city, schools, { ...opt, habit, seed: 900 + k + (opt.learn || 0) * 50 }), a = opt.part === 'evening' ? 36 : 12, b = opt.part === 'evening' ? 80 : 42, h = new Float32Array(m); for (let l = 0; l < m; l++) { let s = 0, p = 0; for (let i = a; i < b; i++) { s += r.slow[l * r.bins + i]; p += r.pass[l * r.bins + i]; } const c = p ? Math.max(city.free[l], s / p) : city.free[l]; h[l] = habit ? habit[l] + (c - habit[l]) * (start ? 0.3 : 1 / Math.min(k + 1, 4)) : c; } habit = h; opt.onRound?.(k, r); } return habit;
}
