// Lays the "what could it look like" street over the real one: what stands in its way today is left out, traffic keeps to the
// new lanes and gives way to the trams, and wheels and feet stand on the new surface. Taking the choice back restores everything.
import { buildImprove } from './build.js';
import { groundHeight } from '../terrain.js';
import { layBands, layGates } from './lanes.js';

const CELL = 0.5, BOX = [-560, 420, -700, 210], NX = Math.ceil((BOX[1] - BOX[0]) / CELL), NY = Math.ceil((BOX[3] - BOX[2]) / CELL), LOW = 1.7; // metres: anything lower than this on a new strip is cleared
const plain = (s) => s.tram === 'none' && !s.cycle && !s.foot;

export function joinImprove({ scene, M, fleet, fine, env, people = () => null }) {
  const layer = buildImprove(scene, M, { height: groundHeight }), T = fleet.T; let up = null, kind = null, lamps = [], ready = false, asked = null, cycles = null;
  const cell = (e, n) => { const i = Math.floor((e - BOX[0]) / CELL), j = Math.floor((n - BOX[2]) / CELL); return i < 0 || j < 0 || i >= NX || j >= NY ? -1 : j * NX + i; };
  const wanted = (s) => [layer.plan('main'), ...(s.cycle || s.foot ? [layer.plan('court')] : [])], plans = (s) => wanted(s).filter((P) => P.V);

  /** How much higher the new street lies than the ground, and what each spot has become: 1 street, 2 the divider that stays, 3 under a tram. */
  function* survey(s) {
    up = new Float32Array(NX * NY); kind = new Uint8Array(NX * NY);
    for (const P of plans(s)) { const L = P.line, T_ = P.T, gaps = P.line.id === 'main' ? layer.replaces().dividers : [];
      for (let x = 0, k = 0; x < L.L; x += 0.4) { if (++k % 60 === 0) yield null; const o = L.onRoad(x), cut = gaps.some((d) => d.road === o.id && o.s >= d.from - 0.5 && o.s <= d.to + 0.5), mid = (L.medians || []).some(([a, b]) => x >= a && x <= b) && !(T_ && T_.own(x) && P.on(x)), a = P.at(x, 0, 'foot'), b = P.at(x, 1, 'foot');
        for (let q = -a; q <= b; q += 0.4) { const p = L.at(x, q), i = cell(p[0], p[1]); if (i < 0) continue; const under = T_ && P.on(x) && [T_.qd(x), T_.qu(x)].some((t) => Math.abs(t - q) < 1.35); kind[i] = under ? 3 : mid && !cut && Math.abs(q) < 0.75 ? 2 : 1; up[i] = Math.max(0, Math.min(0.6, P.V.top(x, q) - groundHeight(p[0], p[1]))); } } }
  }
  /** Extra height at a place, eased between cells so that wheels do not rattle. */
  function lift(e, n) { if (!up) return 0; const x = (e - BOX[0]) / CELL - 0.5, y = (n - BOX[2]) / CELL - 0.5, i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= NX - 1 || j >= NY - 1) return 0; const a = x - i, b = y - j, k = j * NX + i; return (up[k] * (1 - a) + up[k + 1] * a) * (1 - b) + (up[k + NX] * (1 - a) + up[k + NX + 1] * a) * b; }

  /** Should this piece of today's street go? pts = its corners in world metres, as [x, y, z, x, y, z, ...]. */
  function goes(pts) {
    let inside = 0, tram = 0, keep = 0, lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const n = pts.length / 3;
    for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2], c = cell(x, -z), k = c < 0 ? 0 : kind[c]; if (k) { inside++; if (k === 3) tram++; if (k === 2) keep++; } const h = y - groundHeight(x, -z); if (h < lo) lo = h; if (h > hi) hi = h; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (inside < n * 0.6 || lo > 3.6) return false; if (hi < LOW) return keep < n * 0.5; return tram > n * 0.6 && Math.max(x1 - x0, z1 - z0) < 2.6;
  }
  /** Quick look before the corners are read: could a piece this big here touch the new street at all? */
  function near(e, n, r) { const d = Math.min(r, 6); if (kind[cell(e, n)] || (r > 6)) return true; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const c = cell(e + a, n + b); if (c >= 0 && kind[c]) return true; } return false; }
  function parked(on) {
    for (const F of fleet.flocks) for (const m of F.M) { const p = m.p; let off = false; if (on) for (const P of wanted(layer.state)) { const o = P.line.road.near(p.e, p.n), g = o.r > 0 ? 1 : 0, half = p.W / 2; if (o.over > 0.5) continue; const at = (k) => P.at(o.s, g, k), free = at('bay') - at('lane') > 1.9 && o.d - half > at('lane') - 0.15 && o.d + half < at('rest') + 0.2; if (o.d - half < at('foot') && !free) off = true; } p.away = off; }
    for (const b of fleet.boxes) { const p = b.of; if (!p) continue; if (p.away && b.e < 1e5) { b.was = b.e; b.e = 1e6; } else if (!p.away && b.was !== undefined) { b.e = b.was; delete b.was; } } fleet.look();
  }
  /** The moment the street changes, everyone on it finds a place in the new lanes (drawn as a quick glide across, c.glide); whoever has none comes back later from the end of the road. */
  function settle() { for (const c of T.cars) { if (c.out || c.hero || c.lane === undefined || !c.P.band?.[Math.round(c.s / 2)]) continue; const off = T.aim(c, c.s); if (Math.abs(off - c.off) < 0.5) continue; c.glide = c.off - off; c.off = off; c.slant = c.steer = 0; T.pose(c); if (T.blocked(c, c.box, 0.2, T.cars)) { c.out = true; c.wait = 2 + (c.id % 9); } } }
  function lights(on) { for (const l of lamps) { const i = env.heads.indexOf(l); if (i >= 0) env.heads.splice(i, 1); } lamps = []; if (on) { const n = env.heads.length; env.addLamps(layer.lamps()); lamps = env.heads.slice(n); } }
  function* clean(on) { if (on) yield* survey(layer.state); else up = kind = null; changed = true; parked(on); lights(on); yield null; yield* layBands(T.paths, on ? plans(layer.state) : []); layGates(T.paths, on ? layer.plan('main') : null); if (on) settle(); if (layer.state.cycle) yield* ride(); yield* fine.clear(on ? goes : null, near); }
  /** Where people on foot go: from the cycle lane and the edge of the road onto the new footpath, clear of the trees and benches along its edge where it is wide enough. Metres [east, north], or null. */
  function aside(e, n, stands) { let best = null; for (const P of wanted(layer.state)) { const o = P.line.road.near(e, n); if (o.over <= 0 && o.d < 16 && (!best || o.d < best.o.d)) best = { P, o }; } if (!best) return null; const { P, o } = best, g = o.r > 0 ? 1 : 0, L = P.line, foot = P.at(o.s, g, 'foot'), cyc = P.at(o.s, g, 'cyc'), f = foot - cyc; if (f < 0.9 || o.d > foot || o.d < 1.2 || L.inJunction(o.s, g, 0.5) || (stands && o.d > cyc + 0.25)) return null; // whoever stands on the footpath already stays
    const a = cyc + Math.min(1.4, f * 0.55), b = foot - Math.min(0.35, f * 0.3), s = g ? 1 : -1, p = L.at(o.s, s * o.d); for (let q = a + (b - a) * (o.d - 1.2) / (foot - 1.2); q > cyc + 0.3; q -= 0.3) { const t = L.at(o.s, s * q); if (!people()?.look || people().look(t[0], t[1]) === 0) return [t[0] - p[0], t[1] - p[1]]; } return null; }
  let told = null, changed = false; const tell = () => { const p = people(); if (p?.street && (changed || (up && told !== p))) { told = p; changed = false; p.street(plain(layer.state) ? null : aside); } };
  /** People on bicycles and kick scooters: made the first time somebody asks for cycle lanes, out only while there are any. */
  const height = (e, n) => groundHeight(e, n) + lift(e, n), carBoxes = () => [...T.cars.filter((c) => !c.out).map((c) => Object.assign(c.box, { v: c.v })), ...T.guests.filter((g) => !g.rider)], walkers = () => (people()?.crowd?.people || []).filter((x) => x.out && !x.fall);
  function* ride() { if (!cycles) { const { cyclists } = yield* wait(import('./cyclists.js')); cycles = yield* cyclists(scene, { height, cars: carBoxes, people: walkers, env: () => fleet.env, mats: fleet.mats }); } cycles.set(layer.state.cycle && !plain(layer.state) ? wanted(layer.state) : []); }
  function* wait(p) { let v = null, bad = null; p.then((x) => { v = x; }, (e) => { bad = e; }); while (!v) { if (bad) throw bad; yield null; } return v; }
  let job = null; /** Works for a few milliseconds a frame, so the picture never stops. */ const work = (ms = 10) => { const t = performance.now(); while (job && performance.now() - t < ms) if (job.next().done) job = null; };

  layer.traffic = () => [...T.cars.filter((c) => !c.out).map((c) => c.box), ...T.guests.filter((g) => g.tram === undefined)];
  return {
    layer, lift, work, get cycles() { return cycles; }, get busy() { return !!job || !ready; }, get state() { return layer.state; },
    /** Choose: {tram: 'none' | 'one' | 'two' | 'reserved', cycle, foot}. */
    set(s) { layer.set(s); ready = false; asked = layer.state; cycles?.set([]); job = plain(layer.state) ? clean(false) : null; if (job) ready = true; else parked(true); /* parked vehicles leave first, before the new lanes appear */ },
    update(dt, camera) { layer.update(dt, camera); T.shut = layer.trams.shuts || null; if (!ready && asked && layer.standing()) { ready = true; job = clean(true); } if (changed || up) tell(); work(); cycles?.update(dt, camera); if (T.guests.some((g) => g.tram !== undefined || g.rider) || layer.trams.list.length || cycles?.on) T.guests = [...T.guests.filter((g) => g.tram === undefined && !g.rider), ...layer.boxes(), ...(cycles ? cycles.boxes() : [])]; },
  };
}
