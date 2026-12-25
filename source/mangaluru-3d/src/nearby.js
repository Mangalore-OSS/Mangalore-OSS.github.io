// Which places stand in full, which only light. One rule for all of them: a new place is one more entry in src/places/parts.js.
//   light   what is seen from far (src/light.js), fetched once when nothing else is to do, nearest first; it stays for good, so nothing is ever missing
//   full    fetched when you come within `r` metres, taken away again `GAP` metres further out, or sooner when more than MOST triangles stand and something nearer needs the room
// An entry: { id, on: line it lies along [[e, n] ...], r, light: address of its file (none for the inside of a house), after: a part that has to stand before it, light or full, inside: a part it is the inside of: that one has to stand in full, and is kept as long }
export const GAP = 45, MOST = 3e6, ALL = 12e6 /* at full detail (o.most) */, AGAIN = 60; // what could not be fetched is tried again after so many looks (two a second)
/** Metres from a point to a part. */
export const away = ({ on: P }, e, n) => { let d = 1e9; for (let i = 0; i < Math.max(1, P.length - 1); i++) { const a = P[i], b = P[i + 1] || a, u = b[0] - a[0], v = b[1] - a[1], k = Math.max(0, Math.min(1, ((e - a[0]) * u + (n - a[1]) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(a[0] + u * k - e, a[1] + v * k - n)); } return d; };

/** o: { asked: id that is wanted wherever you are, until you have been there; free(): may something be built now; most(): triangles that may stand, MOST if left out; racing(); at(): [e, n] or null;
 *  build(part, end), lighten(part, end): build one version and call end(root, triangles of the full version if known) with it, or end(null); drop(part, root): take a full version away with all it holds }
 *  Returns what the main loop calls twice a second; .state() tells how things stand. */
export function nearby(parts, o) {
  const S = parts.map((p) => ({ p, full: null, light: null, tris: 0, nofull: 0, nolight: 0, wanted: p.id === o.asked })), of = (id) => S.find((s) => s.p.id === id), total = () => S.reduce((n, s) => n + (s.full ? s.tris : 0), 0); let busy = false, d = null;
  const show = () => { const race = o.racing(); for (const s of S) { if (s.full) s.full.visible = !race; if (s.light) s.light.visible = race || !s.full; } };
  const take = (s) => { o.drop(s.p, s.full); s.full = null; show(); }, inner = (s) => S.filter((q) => q.p.inside === s.p.id && q.full);
  const start = (s, what, f) => { busy = true; f(s.p, (root, tris = 0) => { busy = false; if (root) { s[what] = root; if (tris) s.tris = tris; } else s[`no${what}`] = AGAIN; show(); }); };
  const tick = () => {
    for (const s of S) { if (s.nofull > 0) s.nofull--; if (s.nolight > 0) s.nolight--; } show(); const at = o.racing() ? null : o.at(); if (at) { d = new Map(S.map((s) => [s, away(s.p, ...at)])); for (const s of S) if (s.wanted && d.get(s) < s.p.r) s.wanted = false; } if (busy || !o.free()) return; const asked = (s) => s.wanted || S.some((q) => q.wanted && q.p.inside === s.p.id), far = (s) => (asked(s) ? 0 : d ? d.get(s) : 1e9); // the outside of an inside that is asked for is asked for as well
    // a full version only goes when its light one is there to take over; if that could not be fetched, the full one stays
    const free = (s) => !s.p.light || s.light;
    if (d) for (const s of S) if (s.full && far(s) > s.p.r + GAP && !inner(s).length) { if (free(s)) { take(s); return; } if (!s.nolight) { start(s, 'light', o.lighten); return; } }
    let want = S.filter((s) => !s.full && !s.nofull && (s.wanted || (at && far(s) < s.p.r))).sort((a, b) => far(a) - far(b))[0];
    if (want) { const { inside, after } = want.p; if (inside && !of(inside).full) want = of(inside); else if (after && !of(after).full && !of(after).light) { want = of(after); if (want.p.light && !want.nolight) { start(want, 'light', o.lighten); return; } } if (want.nofull) want = null; }
    if (want) { const past = (s) => !asked(s) && (far(s) > far(want) + 5 || far(s) >= s.p.r), out = S.filter((s) => s.full && free(s) && past(s) && !inner(s).length && s.p.id !== want.p.inside).sort((a, b) => far(b) - far(a)); while (total() + (want.tris || 4e5) > (o.most?.() ?? MOST) && out.length) take(out.shift()); if (total() + (want.tris || 0) <= (o.most?.() ?? MOST) || !S.some((s) => s.full && !asked(s) && !past(s))) /* the nearest one always comes */ { start(want, 'full', o.build); return; } }
    const next = S.filter((s) => s.p.light && !s.light && !s.nolight).sort((a, b) => far(a) - far(b))[0]; if (next) start(next, 'light', o.lighten);
  };
  return Object.assign(tick, { state: () => S.map((s) => ({ id: s.p.id, metres: d ? Math.round(d.get(s)) : null, full: !!s.full, light: !!s.light, shown: s.full?.visible ? 'full' : s.light?.visible ? 'light' : s.full || s.light ? 'nothing' : 'rough', triangles: s.full ? s.tris : 0 })) });
}
