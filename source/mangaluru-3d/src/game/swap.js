// Getting out of a vehicle and taking another one, for races in automatic mode and in the town itself. In the town that may also be one of the traffic, a bus too, as long as it stands or only rolls; its driver leaves it to you. Everything here belongs to the game: when the race ends, every parked vehicle is back in its place.
import * as THREE from 'three';
import { boxOf } from '../traffic.js';
import { lodVehicle, seat } from '../fleet.js';

const REACH = 1.7, SHOWN = 70, KEPT = 8, WORD = { auto: 'the auto', car: 'the car', bus: 'the bus' }, KIND = { auto: 'auto', car: 'hatch', bus: 'bus' }, SLOW = 2.4, FETCH = 24, /** Which of the three one drives when one takes a vehicle of this kind. Two-wheelers and lorries cannot be driven yet. */ DRIVES = { auto: 'auto', eauto: 'auto', hatch: 'car', sedan: 'car', suv: 'car', tall: 'car', bigsuv: 'car', mpv: 'car', bus: 'bus', busRose: 'bus', busNight: 'bus' }, AMBER = 'hsl(38,96%,62%)';
/** Metres from a point to the outline of a box, 0 inside. */
export const apart = (b, e, n) => { const x = e - b.e, y = n - b.n, f = Math.max(0, Math.abs(x * b.c + y * b.s) - b.l), r = Math.max(0, Math.abs(x * b.s - y * b.c) - b.w); return Math.hypot(f, r); };

/** o: {scene, play, fleet, height, el: element of the race, icon(name), onSwap(), quiet: in the town itself, outside a race: no arrows, an icon in place of words, and the parked vehicles are looked up again as the streets arrive} */
export function buildSwap(o) {
  const { play, fleet, height } = o, T = fleet.T, G = new THREE.Group(); G.name = 'race'; G.visible = false; o.scene.add(G); let stands = [], on = false, near = null, told = '', best = null, sought = 0;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'race-get'; b.hidden = true; b.addEventListener('click', () => { b.blur(); api.act(); }); o.el.append(b);
  const cone = new THREE.ConeGeometry(0.3, 0.52, 4).rotateX(Math.PI), arrows = new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false, fog: false }), 40); arrows.frustumCulled = false; arrows.count = 0; G.add(arrows); const M = new THREE.Matrix4(), R = new THREE.Matrix4();
  const size = (type) => play.sizes[type], box = (type, e, n, h) => Object.assign(boxOf(e, n, h, size(type).L, size(type).W), { v: 0, of: { kind: KIND[type], e, n, h } });
  const solid = (s) => { T.still = T.still.concat(s.box); T.guests.push(s.box); }, open = (s) => { T.still = T.still.filter((q) => q !== s.box); T.guests = T.guests.filter((q) => q !== s.box); };
  /** A copy that only stands there. */
  function copy(type, e, n, h, color) { const g = lodVehicle(KIND[type], type === 'car' ? { color: color || '#a8171c', crew: false } : { color: undefined, v: { driver: false, back: 0 } }); if (fleet.env) for (const m of g.userData.meshes) m.material.envMap = fleet.env; seat(g, e, n, h, height); G.add(g); return g; }
  const put = (type, e, n, h, g = null, from = 'game') => { const s = { type, e, n, h, g, from, box: box(type, e, n, h) }; solid(s); stands.push(s); return s; };
  function forget(s) { open(s); if (s.g) G.remove(s.g); stands = stands.filter((q) => q !== s); }
  /** Which parked vehicles one could take. In the town again and again, because streets come and go. */
  const street = () => { const have = new Set(stands.map((s) => s.box)), there = new Set(T.still); stands = stands.filter((s) => s.from !== 'street' || there.has(s.box)); for (const q of T.still) { const p = q.of; if (!p || p.away || p.alone || have.has(q)) continue; const type = (p.kind === 'auto' && p.empty) ? 'auto' : p.kind === 'hatch' ? 'car' : o.quiet && !p.two && p.kind !== 'auto' ? DRIVES[p.kind] : null; if (type) stands.push({ type, e: p.e, n: p.n, h: p.h, p, box: q, from: 'street' }); } }; let looked = 0;
  /** One of the traffic, seen as something to take: it says where it is just now. */
  const seen = new Map(), moving = (c) => { let s = seen.get(c); if (!s) seen.set(c, (s = { type: DRIVES[c.kind], from: 'traffic', c, get e() { return c.e; }, get n() { return c.n; }, get h() { return c.h; }, get box() { return c.box; } })); return s; };
  const rolls = (c) => !c.hero && !c.out && !c.away && c.v < SLOW && DRIVES[c.kind];
  const fits = (s, t) => { if (!(t - s.asked < 2)) { s.asked = t; s.free = play.leaves(s.type, s, s.box); } return s.free; };
  const api = {
    /** The vehicle to take when nobody says which: the nearest one that can drive off, within d metres. One that stands still comes before one of the traffic. */
    best(me, d = FETCH) { let b = null, c0 = d; const look = (s, more) => { const a = Math.hypot(s.e - me.e, s.n - me.n); if (a > d || a + more >= c0 || Math.abs((me.y ?? 0) - height(s.e, s.n)) > 2.5 || !fits(s, o.now?.() ?? 0)) return; c0 = a + more; b = s; }; for (const s of stands) look(s, 0); if (o.quiet) for (const c of T.cars) if (rolls(c)) look(moving(c), 6); return b; },
    /** Can it still be taken? */ takes(s) { return s.from === 'traffic' ? !!rolls(s.c) && T.cars.includes(s.c) : stands.includes(s); },
    /** Is somebody on foot right beside it? */ next(s, me) { return apart(s.box, me.e, me.n) < REACH * 0.8; },
    get near() { return near; }, get stands() { return stands; }, get on() { return on; },
    /** A vehicle of this type that stands within a few steps and can drive off, or null. */
    beside(type, me, d = 12) { let best = null; for (const s of stands) { const a = Math.hypot(s.e - me.e, s.n - me.n); if (s.type === type && a < d && Math.abs((me.y ?? 0) - height(s.e, s.n)) < 1.5 && play.leaves(s.type, s, s.box)) { d = a; best = s; } } return best; },
    /** Before you turn up in a vehicle of this type somewhere else: the one you left goes on standing where it is, as a copy. */
    keep(type, but = null) { const old = stands.find((q) => q.from === 'mine' && q.type === type && q !== but); if (!old) return; old.g = copy(old.type, old.e, old.n, old.h, old.color); old.from = 'left'; const L = stands.filter((q) => q.from === 'left'); if (L.length > KEPT) forget(L[0]); },
    /** extra: vehicles that the route itself puts somewhere: [{type, e, n, h}]. */
    start(extra = []) {
      api.stop(); on = true; G.visible = true; street();
      for (const v of extra) put(v.type, v.e, v.n, v.h, copy(v.type, v.e, v.n, v.h));
    },
    stop() { if (!on) return; on = false; near = best = null; seen.clear(); b.hidden = true; G.visible = false; for (const s of [...stands]) if (s.from !== 'street') forget(s); for (const p of taken) { p.p.away = false; T.still.push(p.box); } taken.length = 0; stands = []; play.dropHeroes(); fleet.look(); },
    /** Get out, or get into what stands next to you. */
    act() { if (!on) return false; if (play.kind === 'walk') return near ? api.take(near) : best && api.takes(best) ? !!o.fetch?.(best) : false; const at = play.getOut(); if (!at) return false; put(at.type, at.e, at.n, at.h, null, 'mine').color = play.coat; o.onSwap?.('walk'); return true; },
    take(s) {
      api.keep(s.type, s); if (s.from === 'traffic') { const c = s.c, a = { e: c.e, n: c.n, h: c.h }, color = s.type === 'car' ? fleet.movers.find((m) => m.c === c)?.K.o.color : null; Object.assign(c, { out: true, v: 0, wait: 30, stop: null, last: undefined }); T.nbt = 0; near = best = null; play.getIn(s.type, a, color || null); o.onSwap?.(s.type); return true; } // another one like it comes along later
      if (s.from === 'street') { s.p.away = true; taken.push(s); T.still = T.still.filter((q) => q !== s.box); stands = stands.filter((q) => q !== s); fleet.look(); } else forget(s);
      near = null; play.getIn(s.type, s, s.color || (s.p?.kind === 'hatch' ? s.p.color : null)); o.onSwap?.(s.type); return true;
    },
    update(t, me) {
      if (!on || !me) return; if (o.quiet && t - looked > 2) { looked = t; street(); } const walking = play.kind === 'walk'; near = null; let d0 = REACH, k = 0; for (const s of stands) { const d = Math.hypot(s.e - me.e, s.n - me.n); if (d > SHOWN) continue; if (s.from !== 'mine' && !(t - s.asked < 2)) { s.asked = t; s.free = play.leaves(s.type, s, s.box); } if (s.free === false) continue; /* boxed in: no arrow */ if (k < 40) { const y = height(s.e, s.n) + (s.type === 'bus' ? 3.7 : 2.35) + 0.12 * Math.sin(t * 3 + s.e); M.makeRotationY(t * 1.6).setPosition(s.e, y, -s.n); const z = Math.min(1, (SHOWN - d) / 12) * (0.8 + Math.min(1.4, d / 40)); arrows.setMatrixAt(k++, M.multiply(R.makeScale(z, z, z))); } if (!walking || (me.y !== undefined && Math.abs(me.y - height(s.e, s.n)) > 1.5)) continue; const a = apart(s.box, me.e, me.n); if (a < d0) { d0 = a; near = s; } }
      if (o.quiet && walking) { for (const c of T.cars) if (rolls(c) && Math.hypot(c.e - me.e, c.n - me.n) < 9 && Math.abs((me.y ?? 0) - height(c.e, c.n)) < 1.5) { const a = apart(c.box, me.e, me.n) + 0.3; if (a < d0 && fits(moving(c), t)) { d0 = a; near = moving(c); } } if (t - sought > 0.5 || t < sought) { sought = t; best = near ? null : api.best(me); } } else best = null; const go = near || best;
      arrows.count = walking && !o.quiet ? k : 0; arrows.instanceMatrix.needsUpdate = true;
      const slow = !walking && !me.auto && play.kind !== 'ride' && Math.abs(me.v) < 1.2, text = near ? `Take ${WORD[near.type]}` : go ? `Run to ${WORD[go.type]} and get in` : slow ? 'Get out' : ''; if (text !== told) { told = text; b.hidden = !text; b.innerHTML = !text ? '' : o.quiet ? `<kbd>F</kbd>${o.icon(go ? go.type : 'walk')}` : `<kbd>F</kbd><span>${text}</span>`; if (o.quiet) { b.title = text; b.setAttribute('aria-label', text); } }
    },
  }, taken = [];
  addEventListener('keydown', (ev) => { if (!on || ev.code !== 'KeyF' || ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; ev.preventDefault(); api.act(); });
  return api;
}
