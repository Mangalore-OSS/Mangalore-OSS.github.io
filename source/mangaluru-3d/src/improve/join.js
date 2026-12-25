// Lays the "what could it look like" street over the real one: what stands in its way today is left out, traffic keeps to the
// new lanes and gives way to the trams, and wheels and feet stand on the new surface. Taking the choice back restores everything.
import { buildImprove } from './build.js';
import { groundHeight } from '../terrain.js';
import { layBands, layGates } from './lanes.js';
import { sweeper } from './sweep.js';
import { POSTS } from './section.js';
import { PALM } from '../places/clocktower.data.js';

const CELL = 0.5, TILE = 64, OFF = 1 << 14, LOW = 1.7; // metres: anything lower than this on a new strip is cleared
const plain = (s) => s.tram === 'none' && !s.cycle && !s.foot;

export function joinImprove({ scene, M, fleet, fine, env, people = () => null }) {
  const layer = buildImprove(scene, M, { height: groundHeight }), T = fleet.T; let map = null, posts = [], dark = [], long = false, lamps = [], ready = false, asked = null, cycles = null, folk = null;
  /** What lies where, half a metre fine, in tiles of 32 m that exist only along the new street. */
  const grid = () => { const M = new Map(), of = (i, j, make) => { const k = ((i + OFF) >> 6) * 4096 + ((j + OFF) >> 6); let t = M.get(k); if (!t && make) M.set(k, (t = { up: new Float32Array(TILE * TILE), kind: new Uint8Array(TILE * TILE) })); return t; }, at = (i, j) => ((j + OFF) & 63) * TILE + ((i + OFF) & 63); return { up: (i, j) => { const t = of(i, j); return t ? t.up[at(i, j)] : 0; }, kind: (e, n) => { const i = Math.floor(e / CELL), j = Math.floor(n / CELL), t = of(i, j); return t ? t.kind[at(i, j)] : 0; }, put(e, n, kind, up) { const i = Math.floor(e / CELL), j = Math.floor(n / CELL), t = of(i, j, true), a = at(i, j); t.kind[a] = kind; t.up[a] = up; } }; };
  const wanted = (s) => [layer.plan('main'), ...(s.cycle || s.foot ? [layer.plan('court')] : [])], plans = (s) => wanted(s).filter((P) => P.V);

  /** How much higher the new street lies than the ground, and what each spot has become: 1 street, 2 the divider that stays, 3 under a tram. */
  function* survey(s) {
    map = grid(); posts = layer.replaces().posts;
    for (const P of plans(s)) { if (P.all) { yield* tramOnly(P); continue; } const L = P.line, T_ = P.T, gaps = P.line.id === 'main' ? layer.replaces().dividers : [];
      for (let x = 0, k = 0; x < L.L; x += 0.4) { if (++k % 60 === 0) yield null; const o = L.onRoad(x), cut = gaps.some((d) => d.road === o.id && o.s >= d.from - 0.5 && o.s <= d.to + 0.5), mid = (L.medians || []).some(([a, b]) => x >= a && x <= b) && !(T_ && T_.own(x) && P.on(x)), a = P.at(x, 0, 'foot'), b = P.at(x, 1, 'foot');
        for (let q = -a; q <= b; q += 0.4) { const p = L.at(x, q), under = T_ && P.on(x) && [T_.qd(x), T_.qu(x)].some((t) => Math.abs(t - q) < 1.35); map.put(p[0], p[1], under ? 3 : mid && !cut && Math.abs(q) < 0.75 ? 2 : 1, Math.max(0, Math.min(0.6, P.V.top(x, q) - groundHeight(p[0], p[1])))); } } }
  }
  /** The long line changes only the strip of the tracks and the platforms; what stands at the sides of the road stays. */
  function* tramOnly(P) { const L = P.line, T = P.T; for (let x = T.x0 - 2, k = 0; x < T.x1 + 2; x += 0.3) { if (++k % 40 === 0) yield null; const a = P.at(x, 0, 'plat'), b = P.at(x, 1, 'plat'), t = P.at(x, 0, 'tram') + 0.05; for (let q = -a; q <= b; q += 0.3) { if (P.keeps(x, q)) continue; const p = L.at(x, q); map.put(p[0], p[1], Math.abs(q) < t ? 3 : 1, (q < 0 ? -q > a - 0.55 && a > t + 0.5 : q > b - 0.55 && b > t + 0.5) ? 0 /* the wheels of a car beside the platform stay on the road */ : Math.max(0, Math.min(0.6, P.V.top(x, q) - groundHeight(p[0], p[1])))); } } }
  /** Extra height at a place, eased between cells so that wheels do not rattle. */
  function lift(e, n) { if (!map) return 0; const x = e / CELL - 0.5, y = n / CELL - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (map.up(i, j) * (1 - a) + map.up(i + 1, j) * a) * (1 - b) + (map.up(i, j + 1) * (1 - a) + map.up(i + 1, j + 1) * a) * b; }

  /** Should this piece of today's street go? pts = its corners in world metres, as [x, y, z, x, y, z, ...]. */
  function goes(pts) {
    let inside = 0, tram = 0, keep = 0, lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const n = pts.length / 3;
    for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2], k = map.kind(x, -z); if (k) { inside++; if (k === 3) tram++; if (k === 2) keep++; } const h = y - groundHeight(x, -z); if (h < lo) lo = h; if (h > hi) hi = h; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (long && lo > 1.2 && Math.max(x1 - x0, z1 - z0) < 5) { const e = (x0 + x1) / 2, m = -(z0 + z1) / 2; if (posts.some((p) => p.kind !== 'tree' && Math.abs(p.e - e) < 3.2 && Math.abs(p.n - m) < 3.2)) return true; } // arm and head of a post that has to go
    if (long && (lo < 2.6 || (lo < 6 && x1 - x0 < 1.2 && z1 - z0 < 1.2)) && tram && broom.crown((x0 + x1) / 2, -(z0 + z1) / 2)) return true; // the stem of a palm that goes, and the green sheath on top of it
    if (inside < n * (long ? 0.45 : 0.6) || lo > 3.6) return false; const wide = Math.max(x1 - x0, z1 - z0); if (long && tram > n * 0.6) return wide < 30 || tram > n * 0.92; if (hi < LOW) return keep < n * 0.5; return tram > n * 0.6 && Math.max(x1 - x0, z1 - z0) < 2.6;
  }
  /** Quick look before the corners are read: could a piece this big here touch the new street at all? */
  function near(e, n, r) { const d = Math.min(r, 6); if (map.kind(e, n) || (r > 6)) return true; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (map.kind(e + a, n + b)) return true; return false; }
  function parked(on) {
    for (const F of fleet.flocks) for (const m of F.M) { const p = m.p; let off = false; if (on) for (const P of wanted(layer.state)) { const o = P.line.road.near(p.e, p.n), g = o.r > 0 ? 1 : 0, half = p.W / 2; if (o.over > 0.5) continue; const at = (k) => P.at(o.s, g, k), free = layer.state.tram === 'none' && at('bay') - at('lane') > 1.9 && o.d - half > at('lane') - 0.15 && o.d + half < at('rest') + 0.2; /* along the long tram line nobody parks between the kerbs, however wide the road is: the space belongs to those who move */ if (P.all ? o.d - half < at('lane') + 0.2 : o.d - half < at('foot') && !free) off = true; } p.away = off; }
    for (const b of fleet.boxes) { const p = b.of; if (!p) continue; if (p.away && b.e < 1e5) { b.was = b.e; b.e = 1e6; } else if (!p.away && b.was !== undefined) { b.e = b.was; delete b.was; } } fleet.look();
  }
  /** The moment the street changes, everyone on it finds a place in the new lanes (drawn as a quick glide across, c.glide); whoever has none comes back later from the end of the road. */
  function settle() { for (const c of T.cars) { if (c.out || c.hero || c.lane === undefined || !c.P.band?.[Math.round(c.s / 2)]) continue; const off = T.aim(c, c.s); if (Math.abs(off - c.off) < 0.5) continue; c.glide = c.off - off; c.off = off; c.slant = c.steer = 0; T.pose(c); if (T.blocked(c, c.box, 0.2, T.cars)) { c.out = true; c.wait = 2 + (c.id % 9); } } }
  const broom = sweeper({ scene, fine, kind: (e, n) => (map ? map.kind(e, n) : 0), height: groundHeight, known: [...POSTS.filter((p) => p[3] === 'tree').map(([e, n]) => [e, n, 3]), ...PALM.map(([e, n]) => [e, n, 3])], skip: (o) => o === layer.root || o === fleet.root || /people$/.test(o.name) || o.userData.moves }), late = [];
  function lights(on) { env.heads.push(...dark); dark = []; if (on && long) for (let i = env.heads.length; i--;) { const h = env.heads[i]; if (posts.some((p) => p.kind === 'lamp' && Math.hypot(p.e - h.e, p.n - h.n) < 3.4)) dark.push(...env.heads.splice(i, 1)); } // lamps that had to go no longer shine
    for (const l of lamps) { const i = env.heads.indexOf(l); if (i >= 0) env.heads.splice(i, 1); } lamps = []; if (on) { const n = env.heads.length; env.addLamps(layer.lamps()); lamps = env.heads.slice(n); } }
  function* clean(on) { broom.back(); late.length = 0; long = on && layer.state.tram === 'long'; if (on) yield* survey(layer.state); else { map = null; posts = []; } changed = true; parked(on); lights(on); yield null; yield* layBands(T.paths, on ? plans(layer.state) : []); layGates(T.paths, on ? layer.plan('main') : null); if (on) settle(); if (layer.state.cycle) yield* ride(); if (long) broom.felled(); else folk?.set(null); yield* fine.clear(on ? goes : null, near); if (long) yield* broom.sweep(); if (long) yield* board(); }
  /** Where people on foot go: from the cycle lane and the edge of the road onto the new footpath, clear of the trees and benches along its edge where it is wide enough. Metres [east, north], or null. */
  function aside(e, n, stands) { if (long) { // the long line leaves the footpaths as they are; only who stands on the tracks today finds a place at the side of the road
      if (!stands || !map || !map.kind(e, n)) return null; const P = layer.plan('main'), L = P.line, o = L.road.near(e, n), look = people()?.look; for (const g of o.r > 0 ? [1, 0] : [0, 1]) for (let q = P.at(o.s, g, 'lane') + 0.5; q < P.at(o.s, g, 'lane') + 3.5; q += 0.3) { const t = L.at(o.s, g ? q : -q); if (!map.kind(t[0], t[1]) && (!look || people().look(t[0], t[1]) === 0)) return [t[0] - e, t[1] - n]; } return null; }
    let best = null; for (const P of wanted(layer.state)) { const o = P.line.road.near(e, n); if (o.over <= 0 && o.d < 16 && (!best || o.d < best.o.d)) best = { P, o }; } if (!best) return null; const { P, o } = best, g = o.r > 0 ? 1 : 0, L = P.line, foot = P.at(o.s, g, 'foot'), cyc = P.at(o.s, g, 'cyc'), f = foot - cyc; if (f < 0.9 || o.d > foot || o.d < 1.2 || L.inJunction(o.s, g, 0.5) || (stands && o.d > cyc + 0.25)) return null; // whoever stands on the footpath already stays
    const a = cyc + Math.min(1.4, f * 0.55), b = foot - Math.min(0.35, f * 0.3), s = g ? 1 : -1, p = L.at(o.s, s * o.d); for (let q = a + (b - a) * (o.d - 1.2) / (foot - 1.2); q > cyc + 0.3; q -= 0.3) { const t = L.at(o.s, s * q); if (!people()?.look || people().look(t[0], t[1]) === 0) return [t[0] - p[0], t[1] - p[1]]; } return null; }
  let told = null, changed = false; const tell = () => { const p = people(); if (p?.street && (changed || (map && told !== p))) { told = p; changed = false; p.street(plain(layer.state) ? null : aside); } };
  /** People on bicycles and kick scooters: made the first time somebody asks for cycle lanes, out only while there are any. */
  const height = (e, n) => groundHeight(e, n) + lift(e, n), carBoxes = () => [...T.cars.filter((c) => !c.out).map((c) => Object.assign(c.box, { v: c.v })), ...T.guests.filter((g) => !g.rider)], walkers = () => (people()?.crowd?.people || []).filter((x) => x.out && !x.fall);
  function* ride() { if (!cycles) { const { cyclists } = yield* wait(import('./cyclists.js')); cycles = yield* cyclists(scene, { height, cars: carBoxes, people: walkers, env: () => fleet.env, mats: fleet.mats }); } cycles.set(layer.state.cycle && !plain(layer.state) ? wanted(layer.state) : []); }
  /** Passengers at the stops of the long line: made the first time somebody asks for it. */
  function* board() { if (!folk) { const { platformPeople } = yield* wait(import('./platform.js')); folk = yield* platformPeople(scene, { layer }); } folk.set(layer.plan('main')); }
  function* wait(p) { let v = null, bad = null; p.then((x) => { v = x; }, (e) => { bad = e; }); while (!v) { if (bad) throw bad; yield null; } return v; }
  let job = null; /** Works for a few milliseconds a frame, so the picture never stops. */ const work = (ms = 10) => { const t = performance.now(); while (job && performance.now() - t < ms) if (job.next().done) job = null; if (!job && long && ready && late.length) { const root = late.shift(); job = root.parent ? broom.sweep(root) : null; } };

  layer.traffic = () => [...T.cars.filter((c) => !c.out).map((c) => c.box), ...T.guests.filter((g) => g.tram === undefined)];
  return {
    layer, lift, work, height, broom, /** A part of today's street has just arrived, or is about to go. */ came(root) { if (long) late.push(root); }, left(root) { broom.forget(root); }, /** what the new street has at a place: 0 nothing, 1 surface, 2 divider kept, 3 track */ kind: (e, n) => (map ? map.kind(e, n) : 0), get cycles() { return cycles; }, get folk() { return folk; }, get busy() { return !!job || !ready; }, get state() { return layer.state; },
    /** Choose: {tram: 'none' | 'one' | 'two' | 'reserved', cycle, foot}. */
    set(s) { layer.set(s); ready = false; asked = layer.state; cycles?.set([]); folk?.set(null); job = plain(layer.state) ? clean(false) : null; if (job) ready = true; else parked(true); /* parked vehicles leave first, before the new lanes appear */ },
    update(dt, camera) { layer.update(dt, camera); T.shut = layer.trams.shuts || null; if (!ready && asked && layer.standing()) { ready = true; job = clean(true); } if (changed || map) tell(); work(); cycles?.update(dt, camera); folk?.update(dt, camera); if (T.guests.some((g) => g.tram !== undefined || g.rider) || layer.trams.list.length || cycles?.on) T.guests = [...T.guests.filter((g) => g.tram === undefined && !g.rider), ...layer.boxes(), ...(cycles ? cycles.boxes() : [])]; },
  };
}
