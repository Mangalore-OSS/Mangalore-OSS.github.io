// Getting out of a vehicle and taking another one, for races in automatic mode and in the town itself. In the town that may also be one of the traffic, a bus too, as long as it stands or only rolls; its driver leaves it to you. Everything here belongs to the game: when the race ends, every parked vehicle is back in its place.
import * as THREE from 'three';
import { boxOf } from '../traffic.js';
import { lodVehicle, seat } from '../fleet.js';
import { CAR_INSIDES } from '../vehicle/carinsides.js';
import { LEAN } from '../lean.js';

const REACH = 1.7, SHOWN = 70, BESIDE = 9 /* metres from the middle of a vehicle to somebody right beside it, a bus too */, KEPT = 8, WORD = { auto: 'the auto', car: 'the car', bus: 'the bus', truck: 'the lorry', ace: 'the mini lorry', ape: 'the goods auto', bike: 'the motorbike', scooter: 'the scooter' }, KIND = { auto: 'auto', car: 'hatch', bus: 'bus', truck: 'truck', ace: 'ace', ape: 'ape', bike: 'bike', scooter: 'scooter' }, TWO = { bike: true, scooter: true }, UP = { bus: 3.7, truck: 3, bike: 1.7, scooter: 1.7 }, SLOW = 2.4, FETCH = 24, /** What one drives when one takes a vehicle of this kind. */ DRIVES = { auto: 'auto', eauto: 'auto', hatch: 'car', sedan: 'car', suv: 'car', tall: 'car', bigsuv: 'car', mpv: 'car', bus: 'bus', busRose: 'bus', busNight: 'bus', busCollege: 'bus', truck: 'truck', ace: 'ace', ape: 'ape', bike: 'bike', scooter: 'scooter' }, AMBER = 'hsl(38,96%,62%)';
/** The cars with an inside of their own. In a race only the hatchback can be taken. */
const CAR = { sedan: 'the sedan', tall: 'the small car', suv: 'the SUV', bigsuv: 'the big SUV', mpv: 'the people carrier', van: 'the van' }; for (const k in CAR) { DRIVES[k] = KIND[k] = k; WORD[k] = CAR[k]; }
/** Metres from a point to the outline of a box, 0 inside. */
export const apart = (b, e, n) => { const x = e - b.e, y = n - b.n, f = Math.max(0, Math.abs(x * b.c + y * b.s) - b.l), r = Math.max(0, Math.abs(x * b.s - y * b.c) - b.w); return Math.hypot(f, r); };

/** o: {scene, play, fleet, height, el: element of the race, icon(name), onSwap(), quiet: in the town itself, outside a race: no arrows, an icon in place of words, and the parked vehicles are looked up again as the streets arrive} */
export function buildSwap(o) {
  const { play, fleet, height } = o, T = fleet.T, G = new THREE.Group(); G.name = 'race'; G.visible = false; o.scene.add(G); let stands = [], on = false, near = null, told = '', best = null, sought = 0;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'race-get'; b.hidden = true; b.addEventListener('click', () => { b.blur(); api.act(); }); o.el.append(b);
  const cone = new THREE.ConeGeometry(0.3, 0.52, 4).rotateX(Math.PI), arrows = new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false, fog: false }), 40); arrows.frustumCulled = false; arrows.count = 0; G.add(arrows); const M = new THREE.Matrix4(), R = new THREE.Matrix4();
  /** Height of the road something stands on: s.y says that it is a flyover. */ const base = (s) => height(s.e, s.n, s.y), size = (type) => play.sizes[type], box = (type, e, n, h, y) => Object.assign(boxOf(e, n, h, size(type).L, size(type).W), { v: 0, ...(y !== undefined && { y, up: y - height(e, n) }), of: { kind: KIND[type], e, n, h, ...(TWO[type] && { two: true }) } });
  const solid = (s) => { T.still = T.still.concat(s.box); T.guests.push(s.box); }, open = (s) => { T.still = T.still.filter((q) => q !== s.box); T.guests = T.guests.filter((q) => q !== s.box); };
  /** A copy that only stands there. */
  function copy(type, e, n, h, color, look, dents, y) { const g = lodVehicle(KIND[type], type === 'car' ? { color: color || '#a8171c', crew: false } : type === 'auto' || type === 'bus' ? { color: undefined, v: { driver: false, back: 0 } } : { ...(color && { color }), ...look, crew: false }); if (fleet.env) for (const m of g.userData.meshes) m.material.envMap = fleet.env; seat(g, e, n, h, y === undefined ? height : (a, b) => height(a, b, y), TWO[type]); if (TWO[type]) g.rotation.z = 0.13; if (dents?.list.length) play.crash?.show(g, dents); G.add(g); return g; }
  /** The colour a parked vehicle stands there in. */ const paintOf = (p) => { if (!p.two) return p.color; for (const F of fleet.flocks) { const m = F.M.find((q) => q.p === p); if (m) return '#' + m.c.getHexString(); } return null; };
  const put = (type, e, n, h, g = null, from = 'game', y = undefined) => { const s = { type, e, n, h, ...(y !== undefined && { y }), g, from, box: box(type, e, n, h, y), shell: () => s.g || play.shell(type) }; s.box.of.stand = s; /* src/game/crash dents it when it is run into */ solid(s); stands.push(s); return s; };
  /** A copy has paint of its own (and a bent one, once it was hit); its glass, shapes and pictures belong to all of its kind and stay. */
  function scrap(g) { G.remove(g); for (const m of [g.userData.mats.body, ...(g.userData.body.userData.shell?.pairs || []).map((p) => p[2])]) { fleet.mats.delete(m); m.dispose(); } }
  function forget(s) { open(s); if (s.g) scrap(s.g); stands = stands.filter((q) => q !== s); }
  /** Which parked vehicles one could take. In the town again and again, because streets come and go. */
  const street = () => { const have = new Set(stands.map((s) => s.box)), there = new Set(T.still); stands = stands.filter((s) => s.from !== 'street' || there.has(s.box)); for (const q of T.still) { const p = q.of; if (!p || p.away || p.stand || have.has(q)) continue; const type = (p.kind === 'auto' && p.empty) ? 'auto' : p.kind === 'hatch' ? 'car' : o.quiet && p.kind !== 'auto' ? DRIVES[p.kind] : null; if (type) stands.push({ type, e: p.e, n: p.n, h: p.h, p, box: q, from: 'street' }); } }; let looked = 0;
  /** One of the traffic, seen as something to take: it says where it is just now. */
  const seen = new Map(), moving = (c) => { let s = seen.get(c); if (!s) seen.set(c, (s = { type: DRIVES[c.kind], from: 'traffic', c, get e() { return c.e; }, get n() { return c.n; }, get h() { return c.h; }, get box() { return c.box; } })); return s; };
  const rolls = (c) => !c.hero && !c.out && !c.away && c.v < SLOW && DRIVES[c.kind];
  const fits = (s, t) => { if (!(t - s.asked < 2)) { s.asked = t; s.free = play.leaves(s.type, s, s.box); } return s.free; };
  const api = {
    /** The vehicle to take when nobody says which: the nearest one that can drive off, within d metres. One that stands still comes before one of the traffic. */
    best(me, d = FETCH, may = null) { let b = null, c0 = d; const look = (s, more) => { const a = Math.hypot(s.e - me.e, s.n - me.n); if (a > d || a + more >= c0 || Math.abs((me.y ?? 0) - base(s)) > 2.5 || (may && !may(s)) || !fits(s, o.now?.() ?? 0)) return; c0 = a + more; b = s; }; for (const s of stands) look(s, 0); if (o.quiet) for (const c of T.cars) if (rolls(c)) look(moving(c), 6); return b; },
    /** Can it still be taken? */ takes(s) { return s.from === 'traffic' ? !!rolls(s.c) && T.cars.includes(s.c) : stands.includes(s); },
    /** Is somebody on foot right beside it? */ next(s, me) { return apart(s.box, me.e, me.n) < REACH * 0.8; },
    get near() { return near; }, get stands() { return stands; }, get on() { return on; },
    /** A vehicle of this type that stands within a few steps and can drive off, or null. */
    beside(type, me, d = 12) { let best = null; for (const s of stands) { const a = Math.hypot(s.e - me.e, s.n - me.n); if (s.type === type && a < d && Math.abs((me.y ?? 0) - base(s)) < 1.5 && play.leaves(s.type, s, s.box)) { d = a; best = s; } } return best; },
    /** Before you turn up in a vehicle of this type somewhere else: the one you left goes on standing where it is, as a copy. */
    keep(type, but = null) { const old = stands.find((q) => q.from === 'mine' && q.type === type && q !== but); if (!old) return; old.g = copy(old.type, old.e, old.n, old.h, old.color, old.look, old.dents, old.y); old.from = 'left'; const L = stands.filter((q) => q.from === 'left'); if (L.length > KEPT) forget(L[0]); },
    /** extra: vehicles that the route itself puts somewhere: [{type, e, n, h}]. */
    start(extra = []) {
      api.stop(); on = true; G.visible = true; street();
      for (const v of extra) put(v.type, v.e, v.n, v.h, copy(v.type, v.e, v.n, v.h));
    },
    stop() { if (!on) return; on = false; near = best = null; seen.clear(); b.hidden = true; G.visible = false; for (const s of [...stands]) if (s.from !== 'street') forget(s); for (const p of taken) { p.p.away = false; T.still.push(p.box); } taken.length = 0; stands = []; play.dropHeroes(); fleet.look(); },
    /** Get out, or get into what stands next to you. */
    act() { if (!on) return false; if (play.kind === 'walk') return near ? api.take(near) : best && api.takes(best) ? !!o.fetch?.(best) : false; const at = play.getOut(); if (!at) return false; Object.assign(put(at.type, at.e, at.n, at.h, null, 'mine', at.y), { color: at.color, look: at.look, dents: at.dents }); o.onSwap?.('walk'); return true; },
    take(s) {
      if (LEAN.on && CAR[s.type]) for (const q of [...stands]) if (q !== s && q.from === 'mine' && CAR[q.type]) api.keep(q.type, s); // on phones the car you left gives up its inside and goes on standing as a plain one
      api.keep(s.type, s); if (s.from === 'traffic') { const c = s.c, a = { e: c.e, n: c.n, h: c.h }, color = s.type === 'auto' || s.type === 'bus' ? null : fleet.movers.find((m) => m.c === c)?.K.o.color; Object.assign(c, { out: true, v: 0, wait: 30, stop: null, last: undefined }); T.nbt = 0; near = best = null; play.getIn(s.type, a, color || null, undefined, play.crash?.pickUp({ c })); o.onSwap?.(s.type); return true; } // another one like it comes along later
      const dents = s.from === 'street' ? play.crash?.pickUp({ p: s.p }) : s.dents; if (s.from === 'street') { s.p.away = true; taken.push(s); T.still = T.still.filter((q) => q !== s.box); stands = stands.filter((q) => q !== s); fleet.look(); } else forget(s);
      near = null; play.getIn(s.type, s, s.color || (s.p && s.type !== 'auto' && s.type !== 'bus' ? (s.type !== 'car' || s.p.kind === 'hatch') && paintOf(s.p) : null) || null, CAR[s.type] ? s.look || s.p?.v : undefined, dents); o.onSwap?.(s.type); return true;
    },
    update(t, me) {
      if (!on || !me) return; if (o.quiet && t - looked > 2) { looked = t; street(); } const walking = play.kind === 'walk'; near = null; let d0 = REACH, k = 0; const upTo = o.quiet ? BESIDE : SHOWN; if (walking) for (const s of stands) /* at the wheel there is nothing to show */ { if (Math.abs(s.e - me.e) > upTo) continue; const d = Math.hypot(s.e - me.e, s.n - me.n); if (d > upTo) continue; if (s.from !== 'mine' && !(t - s.asked < 2)) { s.asked = t; s.free = play.leaves(s.type, s, s.box); } if (s.free === false) continue; /* boxed in: no arrow */ if (!o.quiet && k < 40) { const y = base(s) + (UP[s.type] || 2.35) + 0.12 * Math.sin(t * 3 + s.e); M.makeRotationY(t * 1.6).setPosition(s.e, y, -s.n); const z = Math.min(1, (SHOWN - d) / 12) * (0.8 + Math.min(1.4, d / 40)); arrows.setMatrixAt(k++, M.multiply(R.makeScale(z, z, z))); } if (me.y !== undefined && Math.abs(me.y - base(s)) > 1.5) continue; const a = apart(s.box, me.e, me.n); if (a < d0) { d0 = a; near = s; } }
      if (o.quiet && walking) { for (const c of T.cars) if (rolls(c) && Math.hypot(c.e - me.e, c.n - me.n) < 9 && Math.abs((me.y ?? 0) - height(c.e, c.n) - (c.box.up || 0)) < 1.5) { const a = apart(c.box, me.e, me.n) + 0.3; if (a < d0 && fits(moving(c), t)) { d0 = a; near = moving(c); } } if (t - sought > 0.5 || t < sought) { sought = t; best = near ? null : api.best(me); } } else best = null; const go = near || best;
      arrows.count = k; if (k) arrows.instanceMatrix.needsUpdate = true;
      const slow = !walking && !me.auto && !me.spill && play.kind !== 'ride' && Math.abs(me.v) < 1.2, text = near ? `Take ${WORD[near.type]}` : go ? `Run to ${WORD[go.type]} and get in` : slow ? 'Get out' : ''; if (text !== told) { told = text; if (near) CAR_INSIDES[near.type]?.().catch(() => {}); /* its file comes while you stand beside it; it is built when you get in */ b.hidden = !text; b.innerHTML = !text ? '' : o.quiet ? `<kbd>F</kbd>${o.icon(!go ? 'walk' : CAR[go.type] ? 'car' : go.type)}` : `<kbd>F</kbd><span>${text}</span>`; if (o.quiet) { b.title = text; b.setAttribute('aria-label', text); } }
    },
  }, taken = [];
  addEventListener('keydown', (ev) => { if (!on || ev.code !== 'KeyF' || ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; ev.preventDefault(); api.act(); });
  return api;
}
