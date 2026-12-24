// What happens when things meet: the metal bends on both sides, splinters fly, the other driver stops for a while, people bounce and get up again.
// Only part of the game: it works while somebody drives or walks themselves. The street itself, its views, the films and the dataset never show it, and leaving
// the game puts everything back as it was (clean()).
// Damage belongs to one vehicle, not to its kind: the record of its knocks goes with it when it is left, taken again or taken over from somebody else (src/game/swap.js),
// and a second one of the same kind is whole. A vehicle that the menu or a race puts there is new.
import * as THREE from 'three';
import { buildBits, shoutOf } from './bits.js';
import { fresh, contact, seenBy, share, massOf, dent, worn, wear } from './dents.js';
import { lodVehicle } from '../../fleet.js';
import { dazed } from '../../people/tumble.js';
import { giddy } from '../spill.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HEAVY = { car: 900, sedan: 1080, tall: 980, suv: 1290, bigsuv: 1420, mpv: 1340, van: 925, auto: 600, bus: 13000, truck: 4600, ape: 800, ace: 1400, bike: 185, scooter: 178 }, TALL = { bus: 0.95, truck: 0.95 }, LAMP = ['#f4f1e6', '#e9e3d2', '#d8421f', '#f0a030'], GLASS = ['#cfe0df', '#e6efee', '#a9c3c2'], DUST = ['#8d8576', '#a79d89', '#6f685c'];

/** o: {scene, height, fleet, few, sound: {play(name, {v, rate, pan, dull})}, people(): the crowd or null, now()} */
export function buildCrash(o) {
  const { scene, height, fleet } = o, T = fleet.T, bits = buildBits(scene, height, o.few), own = {} /* the record of the one that is driven, or was driven last, of each type */, swapped = new Map(), at = new THREE.Vector3(), v3 = new THREE.Vector3(), cam = new THREE.Vector3(); let last = null, smoke = 0, scraped = -9, clock = 0, shake = 0;
  const add = (m) => fleet.mats.add(m), record = (type) => (own[type] ||= fresh()), paintOf = (g) => '#' + (g?.userData?.mats?.body?.color || new THREE.Color('#bbb')).getHexString();
  const heard = (e, n) => { const d = Math.hypot(e - cam.x, n + cam.z); return clamp(1.15 - d / 45, 0.12, 1); };
  /** A parked vehicle that was hit leaves its herd and stands there alone, so it can bend. Two-wheelers fall over. */
  function alone(p) {
    let q = swapped.get(p); if (q) return q; if (swapped.size >= (o.few ? 4 : 10)) { const [k, z] = swapped.entries().next().value; back(k, z); }
    const f = fleet.flocks.map((F) => [F, F.M.find((m) => m.p === p)]).find((z) => z[1]); if (!f) return null; const [F, m] = f, G = new THREE.Group(), B = new THREE.Group(); G.applyMatrix4(m.m); G.add(B);
    for (const I of F.A) { const k = new THREE.Mesh(I.geometry, I.material); if (p.two && !I.material.transparent) { k.material = I.material.clone(); k.material.userData = { ...I.material.userData }; k.material.color.copy(m.c); add(k.material); } k.castShadow = I.castShadow; k.receiveShadow = true; k.customDepthMaterial = I.customDepthMaterial; k.renderOrder = I.renderOrder; B.add(k); }
    fleet.root.add(G); p.alone = true; fleet.look(); q = { G, B, D: fresh(), tilt: 0, fall: 0, L: p.L }; swapped.set(p, q); return q;
  }
  function back(p, q) { p.alone = false; fleet.root.remove(q.G); swapped.delete(p); fleet.look(); }
  const spray = (p, vel, hard, tint) => { bits.burst(p, vel, 5 + hard * 3.2, [tint, tint, ...DUST], 0.032); if (hard > 3.2) bits.burst(p, vel, hard * 2.2, LAMP, 0.024); if (hard > 5) bits.burst(p, vel, hard * 2.6, GLASS, 0.019); for (let i = 0; i < Math.min(5, 1 + hard / 3); i++) bits.puff(p, { size: 0.5 + hard * 0.05, a: 0.34, v: vel }); };

  const api = {
    bits, /** false: nothing bends and nobody is bumped into (films). */ on: true, get shake() { return shake; },
    /** The game is over: every vehicle whole, everybody back in their place, nothing lying about. */
    clean() { api.repair(true); shake = 0; last = null; o.people()?.settle(); }, /** Damage of what is being driven, 0 as new .. 1. */ worn: (type) => worn(own[type]), records: own, swapped,
    /** A driven vehicle is made: its shell can bend from now on. */
    hero(g, type) { g.userData.type = type; wear(g.userData.body, record(type), { at: 0, always: true, add }); },
    /** Another vehicle of this type from now on, with the knocks it has had; without a record it is a new one. */
    give(type, D = null) { own[type] = D || fresh(); },
    /** The knocks of a parked vehicle or of one of the traffic, for whoever takes it. It leaves its place, so the drawing that stood there alone goes too, and whoever comes along later in its stead is whole. */
    pickUp({ p, c }) { if (c) { const D = c.dents || null; c.dents = null; c.shock = 0; return D; } const q = swapped.get(p); if (!q) return null; back(p, q); return p.two ? null : q.D; },
    /** Shows a record on a vehicle that only stands there. */
    show(g, D) { wear(g.userData.body, D || null, { add }); },
    /** As new again. all: the others too. */
    repair(all = false) { for (const k in own) own[k] = fresh(); if (all) { for (const [p, q] of [...swapped]) back(p, q); for (const m of fleet.movers) { m.c.dents = null; m.c.shock = 0; } bits.clear(); } },
    /** me hit something with v m/s. what = {car | still, box}, or a wall when both are missing. Returns the speed that is left, or null when nothing special happens. */
    hit(me, v, { car, still, from }, hero, test) {
      if (!api.on) return null;
      const h = contact(from, test), fwd = Math.sign(v) || 1, fast = Math.abs(v); if (!h) return null; if (h.nf * fwd > 0.3) return null; const P = from, e = P.e + P.c * h.f + P.s * h.x, n = P.n + P.s * h.f - P.c * h.x, mine = record(me.type), Ma = HEAVY[me.type] || 900;
      const with_ = car ? car.v * (car.box.c * P.c + car.box.s * P.s) * fwd : 0, meet = Math.max(0, fast - with_), key = car || still || 'wall', again = last && last.key === key && clock - last.t < 0.7; if (again && meet < last.v * 0.8) { last.t = clock; return null; } last = { key, t: clock, v: meet }; if (meet < 1.6) return null;
      const Mb = car ? massOf(car.kind) : still?.of ? massOf(still.of.kind) : 1e9, S = share(meet, Ma, Mb), part = car || still?.of ? clamp((2 * Mb) / (Ma + Mb), 0.25, 1.4) : 1; if (!me.two) dent(mine, me.type, me.L, h, meet, part, { y: TALL[me.type] || 0.62 }); /* a two-wheeler does not bend, it falls over */
      const tint = paintOf(hero.g), y = height(e, n) + 0.6; at.set(e, y, -n); v3.set(P.c * v * 0.35, 0.4, -P.s * v * 0.35); spray(at, v3, meet, tint); shake = Math.min(1, shake + meet * 0.075);
      const g = heard(e, n), loud = clamp(0.25 + meet * 0.075, 0.3, 1); o.sound.play('crash-' + Math.floor(Math.random() * 3), { v: g * loud, rate: 1.12 - 0.02 * meet - (TALL[me.type] ? 0.12 : 0) + Math.random() * 0.1 }); if (meet > 5) o.sound.play('glass', { v: g * loud * 0.6, rate: 0.95 + Math.random() * 0.2 });
      if (car) { const w = seenBy(car.box, e, n), D = (car.dents ||= fresh()); dent(D, car.kind, car.L, { ...w, spread: h.spread }, meet, clamp((2 * Ma) / (Ma + Mb), 0.25, 1.4), { y: 0.62 }); const push = Math.min(6, S.other); car.shock = 3.2 + Math.random() * 2.5 + meet * 0.15; car.v = 0; car.shove = { f: push * (P.c * car.box.c + P.s * car.box.s) * fwd, x: push * (P.c * car.box.s - P.s * car.box.c) * fwd }; car.held = 0; if (Math.random() < 0.75) setTimeout(() => o.sound.play('horn-' + ({ bus: 'bus', auto: 'auto' }[car.kind] || 'car'), { v: 0.4 * g }), 500 + Math.random() * 900); }
      else if (still?.of?.stand) { const s = still.of.stand, g = s.shell(); if (!me.two && !still.of.two && g) { dent((s.dents ||= fresh()), still.of.kind, still.l * 2, { ...seenBy(still, e, n), spread: h.spread }, meet, clamp((2 * Ma) / (Ma + Mb), 0.25, 1.4)); api.show(g, s.dents); } } // one that somebody left there
      else if (still?.of) { const p = still.of, q = alone(p); if (q) { if (p.two) { q.fall = q.fall || (P.c * Math.cos(p.h) - P.s * Math.sin(p.h)) * fwd || 1; q.fall = Math.sign(q.fall); } else { dent(q.D, p.kind, q.L, { ...seenBy(still, e, n), spread: h.spread }, meet, clamp((2 * Ma) / (Ma + Mb), 0.25, 1.4)); wear(q.B, q.D, { at: -q.L / 2, add }); } } }
      return car || still?.of ? v + S.mine * fwd * 0.9 : null;
    },
    /** Rubbing along something. */
    scrape(me, v, { from }, hero, test) { if (!api.on || Math.abs(v) < 2.5) return; const h = contact(from, test); if (!h) return; if (!me.two) dent(record(me.type), me.type, me.L, h, Math.abs(v), 1, { rub: true, y: 0.6 }); const e = from.e + from.c * h.f + from.s * h.x, n = from.n + from.s * h.f - from.c * h.x; if (clock - scraped > 0.34) { scraped = clock; o.sound.play('scrape', { v: clamp(Math.abs(v) * 0.05, 0.12, 0.5), rate: 0.9 + Math.random() * 0.25 }); at.set(e, height(e, n) + 0.55, -n); v3.set(from.c * v * 0.3, 0.2, -from.s * v * 0.3); bits.burst(at, v3, 2, [paintOf(hero.g), ...DUST], 0.018); } shake = Math.max(shake, 0.12); },
    /** A hole in the road: a thud, a little dust, the picture shakes. Nothing bends. */
    jolt(k, e, n) { if (!api.on) return; shake = Math.max(shake, Math.min(0.5, 0.34 * k)); o.sound.play('thud', { v: heard(e, n) * clamp(0.22 + 0.34 * k, 0.15, 0.7), rate: 1.15 - 0.22 * k + Math.random() * 0.12 }); if (k > 0.35) { at.set(e, height(e, n) + 0.08, -n); bits.puff(at, { size: 0.35 + 0.25 * k, a: 0.2, up: 0.15 }); } },
    /** The rider of a two-wheeler flies off: a shout, a spring and a cloud of dust. x: the rider, see src/game/spill.js. */
    spill(x, type) { if (!api.on) return; at.set(x.e, x.y + 1.95, -x.n); bits.say(at, shoutOf(7, clock), () => [x.e, x.y + (dazed(x) ? 1.45 : 2 + (x.fall?.alt || 0)), -x.n]); o.sound.play('boing', { v: 0.6, rate: 0.95 }); o.sound.play('crash-1', { v: 0.4, rate: type === 'scooter' ? 1.45 : 1.3 }); shake = Math.max(shake, 0.4); },
    /** People in the way of b, which moves at v. Returns how much of the speed is left. */
    folk(b, v, type) { if (!api.on) return 1; const L = o.people()?.bump(b, v, type === 'walk') || []; let k = 1; for (const { x, how } of L) { const g = heard(x.e, x.n); at.set(x.e, x.y + 1.95, -x.n); if (how !== 'hop' || Math.random() < 0.6) bits.say(at, shoutOf(x.id, clock), () => [x.e, height(x.e, x.n) + (dazed(x) ? 1.45 : 2 + (x.fall?.alt || 0)), -x.n]); if (how === 'toss') { k *= { car: 0.93, auto: 0.88, bus: 0.985, truck: 0.97, ace: 0.95, bike: 0.72, scooter: 0.72 }[type] || 0.9; at.y = x.y + 0.25; v3.set(x.fall.ve * 0.6, 1, -x.fall.vn * 0.6); if (x.id % 3) bits.shoe(at, v3); bits.puff(at, { size: 0.5, a: 0.3 }); o.sound.play('boing', { v: 0.62 * g, rate: 0.85 + Math.random() * 0.4 }); shake = Math.max(shake, 0.16); } else if (how === 'reel') { k *= 0.45; o.sound.play('thud', { v: 0.4 * g, rate: 1.2 }); } else o.sound.play('whoop', { v: 0.32 * g, rate: 0.9 + Math.random() * 0.35 }); } return k; },
    update(dt, camera, me, hero) {
      clock += dt; camera.getWorldPosition(cam); shake *= Math.exp(-dt * 5.5); bits.update(dt); const crowd = o.people(); const off = me?.spill; bits.dizzy([...(crowd?.dizzy() || []), ...(off && giddy(off) ? [[off.x.e, off.x.y + 1.12, -off.x.n]] : [])], clock, camera); const land = (x) => { if (!x.fall?.landed) return; x.fall.landed = false; at.set(x.e, x.y + 0.1, -x.n); bits.puff(at, { size: 0.6, a: 0.36, up: 0.2 }); o.sound.play('thud', { v: 0.45 * heard(x.e, x.n), rate: 0.9 + Math.random() * 0.2 }); }; if (crowd) for (const x of crowd.crowd.people) land(x); if (off) land(off.x);
      if (hero?.g) wear(hero.g.userData.body, record(me.type), { always: true, add }); for (const m of fleet.movers) if (m.own && (m.c.dents || m.own.userData.body.userData.shell)) wear(m.own.userData.body, m.c.dents || null, { add });
      for (const [p, q] of swapped) if (p.two && Math.abs(q.tilt) < 1.24) { q.tv = (q.tv || 0) + dt * (3 + 9 * Math.abs(q.tilt)); q.tilt = Math.max(-1.26, Math.min(1.26, q.tilt - q.fall * q.tv * dt)); q.B.rotation.z = q.tilt; q.B.position.y = 0.12 * Math.abs(Math.sin(q.tilt)); if (Math.abs(q.tilt) >= 1.24) { at.set(p.e, height(p.e, p.n) + 0.1, -p.n); bits.puff(at, { size: 0.7, a: 0.35, up: 0.2 }); o.sound.play('crash-1', { v: 0.35 * heard(p.e, p.n), rate: 1.35 }); } }
      const w = me && hero?.g && own[me.type] ? worn(own[me.type]) : 0; if (w > 0.55 && (smoke -= dt) < 0) { smoke = 0.22 - 0.12 * w; const S = hero.g.userData, back_ = me.type === 'auto' ? S.L * 0.36 : -S.L * 0.42; at.set(0, 0.95, back_); hero.g.localToWorld(at); v3.set(Math.sin(me.h) * me.v, 0, -Math.cos(me.h) * me.v); bits.puff(at, { color: w > 0.9 ? '#4a4846' : '#a9a8a5', size: 0.55, up: 1.1, life: 1.9, a: 0.16 + 0.22 * w, v: v3 }); }
    },
    /** Lets the graphics card prepare the bending shells beforehand, so the first knock does not stop the picture. Returns what to take away again. */
    warm() { const G = new THREE.Group(), D = fresh(); D.list.push({ x: 0, y: 0, z: 0, r: 0.1, px: 0, py: 0, pz: 1, d: 0.001, s: 0 }); for (const kind of ['hatch', 'auto']) { const m = fleet.movers.find((q) => q.K.ready && q.K.kind === kind); if (!m) continue; const g = lodVehicle(m.K.kind, m.K.o); wear(g.userData.body, D, {}); g.position.y = -60; G.add(g); } const F = fleet.flocks.find((q) => !q.M[0].p.two); if (F) { const B = new THREE.Group(); for (const I of F.A) B.add(new THREE.Mesh(I.geometry, I.material)); wear(B, D, {}); B.position.y = -60; G.add(B); } scene.add(G); return G; },
  };
  return api;
}
