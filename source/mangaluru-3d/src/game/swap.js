// Getting out of a vehicle and taking another one that stands nearby, for races in automatic mode. Everything here belongs to the game: when the race ends, every parked vehicle is back in its place.
import * as THREE from 'three';
import { boxOf } from '../traffic.js';
import { lodVehicle, seat } from '../fleet.js';

const REACH = 1.7, SHOWN = 70, KEPT = 8, WORD = { auto: 'the auto', car: 'the car', bus: 'the bus' }, KIND = { auto: 'auto', car: 'hatch', bus: 'bus' }, AMBER = 'hsl(38,96%,62%)';
/** Metres from a point to the outline of a box, 0 inside. */
export const apart = (b, e, n) => { const x = e - b.e, y = n - b.n, f = Math.max(0, Math.abs(x * b.c + y * b.s) - b.l), r = Math.max(0, Math.abs(x * b.s - y * b.c) - b.w); return Math.hypot(f, r); };

/** o: {scene, play, fleet, height, el: element of the race, icon(name), onSwap()} */
export function buildSwap(o) {
  const { play, fleet, height } = o, T = fleet.T, G = new THREE.Group(); G.name = 'race'; G.visible = false; o.scene.add(G); let stands = [], on = false, near = null, told = '';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'race-get'; b.hidden = true; b.addEventListener('click', () => { b.blur(); api.act(); }); o.el.append(b);
  const cone = new THREE.ConeGeometry(0.3, 0.52, 4).rotateX(Math.PI), arrows = new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false, fog: false }), 40); arrows.frustumCulled = false; arrows.count = 0; G.add(arrows); const M = new THREE.Matrix4(), R = new THREE.Matrix4();
  const size = (type) => play.sizes[type], box = (type, e, n, h) => Object.assign(boxOf(e, n, h, size(type).L, size(type).W), { v: 0, of: { kind: KIND[type], e, n, h } });
  const solid = (s) => { T.still = T.still.concat(s.box); T.guests.push(s.box); }, open = (s) => { T.still = T.still.filter((q) => q !== s.box); T.guests = T.guests.filter((q) => q !== s.box); };
  /** A copy that only stands there. */
  function copy(type, e, n, h) { const g = lodVehicle(KIND[type], type === 'car' ? { color: '#a8171c', crew: false } : { color: undefined, v: { driver: false, back: 0 } }); if (fleet.env) for (const m of g.userData.meshes) m.material.envMap = fleet.env; seat(g, e, n, h, height); G.add(g); return g; }
  const put = (type, e, n, h, g = null, from = 'game') => { const s = { type, e, n, h, g, from, box: box(type, e, n, h) }; solid(s); stands.push(s); return s; };
  function forget(s) { open(s); if (s.g) G.remove(s.g); stands = stands.filter((q) => q !== s); }
  const api = {
    get near() { return near; }, get stands() { return stands; },
    /** extra: vehicles that the route itself puts somewhere: [{type, e, n, h}]. */
    start(extra = []) {
      api.stop(); on = true; G.visible = true; for (const q of T.still) { const p = q.of; if (!p || p.away || p.alone) continue; const type = (p.kind === 'auto' && p.empty) ? 'auto' : p.kind === 'hatch' ? 'car' : null; if (type) stands.push({ type, e: p.e, n: p.n, h: p.h, p, box: q, from: 'street' }); }
      for (const v of extra) put(v.type, v.e, v.n, v.h, copy(v.type, v.e, v.n, v.h));
    },
    stop() { if (!on) return; on = false; near = null; b.hidden = true; G.visible = false; for (const s of [...stands]) if (s.from !== 'street') forget(s); for (const p of taken) { p.p.away = false; T.still.push(p.box); } taken.length = 0; stands = []; play.dropHeroes(); fleet.look(); },
    /** Get out, or get into what stands next to you. */
    act() { if (!on) return false; if (play.kind === 'walk') return near ? api.take(near) : false; const at = play.getOut(); if (!at) return false; put(at.type, at.e, at.n, at.h, null, 'mine'); o.onSwap?.('walk'); return true; },
    take(s) {
      const old = stands.find((q) => q.from === 'mine' && q.type === s.type && q !== s); // the one you left goes on standing where it is, as a copy
      if (old) { old.g = copy(old.type, old.e, old.n, old.h); old.from = 'left'; const L = stands.filter((q) => q.from === 'left'); if (L.length > KEPT) forget(L[0]); }
      if (s.from === 'street') { s.p.away = true; taken.push(s); T.still = T.still.filter((q) => q !== s.box); stands = stands.filter((q) => q !== s); fleet.look(); } else forget(s);
      near = null; play.getIn(s.type, s, s.p?.kind === 'hatch' ? s.p.color : null); o.onSwap?.(s.type); return true;
    },
    update(t, me) {
      if (!on || !me) return; const walking = play.kind === 'walk'; near = null; let best = REACH, k = 0; for (const s of stands) { const d = Math.hypot(s.e - me.e, s.n - me.n); if (d > SHOWN) continue; if (s.from !== 'mine' && !(t - s.asked < 2)) { s.asked = t; s.free = play.leaves(s.type, s, s.box); } if (s.free === false) continue; /* boxed in: no arrow */ if (k < 40) { const y = height(s.e, s.n) + (s.type === 'bus' ? 3.7 : 2.35) + 0.12 * Math.sin(t * 3 + s.e); M.makeRotationY(t * 1.6).setPosition(s.e, y, -s.n); const z = Math.min(1, (SHOWN - d) / 12) * (0.8 + Math.min(1.4, d / 40)); arrows.setMatrixAt(k++, M.multiply(R.makeScale(z, z, z))); } if (!walking || (me.y !== undefined && Math.abs(me.y - height(s.e, s.n)) > 1.5)) continue; const a = apart(s.box, me.e, me.n); if (a < best) { best = a; near = s; } }
      arrows.count = walking ? k : 0; arrows.instanceMatrix.needsUpdate = true;
      const slow = !walking && Math.abs(me.v) < 1.2, text = near ? `Take ${WORD[near.type]}` : slow ? 'Get out' : ''; if (text !== told) { told = text; b.hidden = !text; b.innerHTML = text ? `<kbd>F</kbd><span>${text}</span>` : ''; }
    },
  }, taken = [];
  addEventListener('keydown', (ev) => { if (!on || ev.code !== 'KeyF' || ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; ev.preventDefault(); api.act(); });
  return api;
}
