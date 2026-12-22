// Where vehicles may drive once the street is laid out anew. Numbers only, so that scripts/check-drive.mjs can test it without drawing.
const LEAD = 22, EASE = 0.16; // metres sideways per 2 m of road: how gently a lane may move over, so that nobody meets the nose of a platform

/** For every path: from and to in metres right of the path, one pair per 2 m (null = as today). plans: from layout() in section.js. */
export function* layBands(paths, plans) {
  // Beside a platform it is one or the other all along: room for a lane of their own, or the tram's line.
  for (const P of plans) P.own ||= [0, 1].map((g) => { const E = P.E[g], o = Array.from(E.lane, (v, x) => v - E.plat[x] > 2.4); for (const q of P.T?.platforms || []) if (q.side === g) { const a = Math.max(0, Math.floor(q.a - 6)), b = Math.min(o.length - 1, Math.ceil(q.b + 6)); let m = 9; for (let x = Math.ceil(q.a); x < q.b; x++) m = Math.min(m, E.lane[x] - E.plat[x]); for (let x = a; x <= b; x++) o[x] = m > 2.3; } return o; });
  // Where the road has no room for a car lane beside the rails, cars follow the tram for a while. They move over well before and after it.
  for (const P of plans) P.merge ||= P.own.map((o, g) => o.map((v, x) => { for (let k = Math.max(0, x - 46); k <= Math.min(o.length - 1, x + 46); k++) if (!o[k] && P.on(k) && P.E[g].tram[k] > 1) return true; return false; }));
  for (const p of Object.values(paths)) { p.band = null; if (!plans.length) continue; yield null;
    const B = Array.from({ length: p.roomL.length }, (_, i) => { const s = i * 2, [e, n] = p.at(s), h = p.heading(s);
      for (const P of plans) { const L = P.line, o = L.road.near(e, n), x = o.s; if (o.over > 0 || o.d > 9) continue; const c = Math.cos(h - L.at(x)[3]), g = c > 0 ? 0 : 1; if (Math.abs(c) < 0.92 || ((o.r > 0 ? 1 : 0) !== g && o.d > 0.8)) continue;
        const inner = P.divided(x) ? 0.45 : 0.15, tram = P.at(x, g, 'tram'), plat = P.at(x, g, 'plat'), lane = P.at(x, g, 'lane'), own = P.own ? P.own[g][Math.round(x)] : lane - plat > 2.4, stop = plat - tram > 0.3, rails = P.on(x) && tram > 1;
        // a lane of their own beside the platform or the track; or on the tram's line, never on the platform; or both, where nothing is between them
        const [a, b] = own ? [stop || (rails && (!P.shared(x, g) || P.pass(x, g))) ? plat : inner, lane] : rails ? [inner, stop ? tram : Math.max(tram, lane, inner + 2.5)] : [inner, Math.max(lane, inner + 2.5)]; if (own && !stop && rails && P.merge[g][Math.round(x)]) return c > 0 ? [-lane - o.r, -inner - o.r] : [o.r - lane, o.r - inner]; return c > 0 ? [-b - o.r, -a - o.r] : [o.r - b, o.r - a]; }
      return null; }), at = (i, k) => B[i][k], N = B.length;
    // Seen ahead: the way in from the road beyond belongs to it, and every narrowing counts 6 m before and after.
    for (const d of [-1, 1]) for (let i = d < 0 ? N - 1 : 0, left = 0; i >= 0 && i < N; i += d) { if (B[i]) left = B[i].in ? left : LEAD; else if (left-- > 0) { B[i] = [-Math.max(3.4, p.roomL[i]), Math.max(3.4, p.roomR[i])]; B[i].in = true; } }
    const raw = B.map((b) => b && b.slice()); for (let i = 0; i < N; i++) if (B[i]) { let lo = raw[i][0], hi = raw[i][1]; for (let k = Math.max(0, i - 3); k <= Math.min(N - 1, i + 3); k++) if (raw[k]) { lo = Math.max(lo, raw[k][0]); hi = Math.min(hi, raw[k][1]); } B[i] = squeeze(B[i], lo, hi); }
    for (let i = 1; i < B.length; i++) if (B[i] && B[i - 1]) B[i] = squeeze(B[i], at(i - 1, 0) - EASE, at(i - 1, 1) + EASE); for (let i = B.length - 2; i >= 0; i--) if (B[i] && B[i + 1]) B[i] = squeeze(B[i], at(i + 1, 0) - EASE, at(i + 1, 1) + EASE); p.band = B; }
}
/** Narrow a band to lo..hi, but never below the width of a car. */
function squeeze([a, b], lo, hi) { const x = Math.max(a, lo), y = Math.min(b, hi); return y - x >= 2.1 ? [x, y] : [a, b]; }

/** The signals on every path: [{i, s}] = number in plan.T.gates, metres along the path where a car's nose stops. */
export function layGates(paths, plan) {
  for (const p of Object.values(paths)) p.gates = []; if (!plan?.T) return; const L = plan.line;
  plan.T.gates.forEach((G, i) => { const d = G.g ? -1 : 1; // d: which way x grows for these cars
    for (const p of Object.values(paths)) for (let s = 0; s < p.L; s += 1) { const [e, n] = p.at(s), o = L.road.near(e, n); if (o.over > 0 || (o.s - G.x) * d < 0 || (o.s - G.to) * d > 0 || (o.r > 0 ? 1 : 0) !== G.g || o.d > 7 || Math.cos(p.heading(s) - L.at(o.s)[3]) * d < 0.8) continue; p.gates.push({ i, s: Math.max(1, s - ((o.s - G.x) * d < 2 ? 0 : 9)) }); break; } });
}
