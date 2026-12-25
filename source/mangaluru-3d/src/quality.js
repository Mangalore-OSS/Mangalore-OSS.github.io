// How much to draw. Presets for phones up to desktops, plus one switch per costly thing. Remembered on this device.
import * as THREE from 'three';
import { LEAN, RICH } from './lean.js';
/** How much further off full shapes stay at the level `full` than at `balanced`, for whoever swaps shapes by distance (market goods, the vehicles of Market Road). Always 1 on phones. */
export const MORE = 2.6, LEVEL = { far: 1 };
export const PRESETS = {
  phone: { sharp: 1, samples: 0, smooth: false, contact: false, blur: false, ao: false, mirror: false, shadow: 1024, litter: false, loose: false, leaves: 0.4, distance: 0.3, thin: 1.8, traffic: 0.55, rain: 0.35 },
  balanced: { sharp: 1, samples: 4, smooth: true, contact: false, blur: true, ao: false, mirror: true, shadow: 2048, litter: true, loose: true, leaves: 0.7, distance: 0.65, thin: 0.9, traffic: 0.85, rain: 0.65 },
  full: { sharp: 1.25, samples: 4, smooth: true, contact: true, blur: true, ao: true, mirror: true, shadow: 4096, litter: true, loose: true, leaves: 1, distance: 1, thin: 0.55, traffic: 1, rain: 1 },
};
export const KNOBS = [['shadow', 'Shadows', 'switch', 2048], ['ao', 'Soft corner shading', 'switch', true], ['contact', 'Shadows where things touch', 'switch', true], ['smooth', 'Smooth edges', 'switch', true], ['blur', 'Motion blur', 'switch', true], ['mirror', 'Wet road reflections', 'switch', true], ['litter', 'Litter and gravel', 'switch', true], ['loose', 'Loose leaves', 'switch', true], ['lightning', 'Lightning flashes', 'switch', true], ['leaves', 'Leaves', 0.2, 1], ['distance', 'Distance', 0.1, 1], ['traffic', 'Traffic', 0, 1], ['rain', 'Raindrops', 0.15, 1], ['sharp', 'Sharpness', 0.6, 2]];
/** A guess from what the browser tells us. The person can always change it. */
export function guess(renderer) { const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 4, touch = matchMedia('(pointer: coarse)').matches; if (touch || mem <= 4 || renderer.capabilities.maxTextureSize < 8192) return 'phone'; return cores >= 8 ? 'full' : 'balanced'; }
const KEY = 'm3d-detail';
export function load(renderer, force) { if (PRESETS[force]) return { preset: force, lightning: true, ...PRESETS[force], own: true }; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.preset && !s.own) { const p = guess(renderer), { flow, people } = s; return { preset: p, lightning: true, ...PRESETS[p], ...(flow !== undefined && { flow }), ...(people !== undefined && { people }) }; } /* a level nobody chose is worked out again */ if (s?.preset) return { lightning: true, ...PRESETS[s.preset === 'custom' ? 'balanced' : s.preset], ...s }; } catch { /* first visit */ } const p = guess(renderer); return { preset: p, lightning: true, ...PRESETS[p] }; }
/** Steps down by itself when the pictures come too slowly, as long as nobody has chosen a level (q.own). Call once a picture; gives the next level down, or null. */
export function pace(q) {
  let n = 0, sum = 0, rest = 6; // seconds to settle first; a gap over half a second means nobody is looking
  return (dt, busy) => { if (q.own || busy || dt > 0.5) { n = sum = 0; rest = Math.max(rest, 2); return null; } if (rest > 0) { rest -= dt; return null; } n++; sum += dt; if (sum < 5) return null; const rate = n / sum; n = sum = 0; if (rate > 26 || q.preset === 'phone') return null; rest = 5; return q.preset === 'full' ? 'balanced' : 'phone'; };
}
export const save = (q) => { try { localStorage.setItem(KEY, JSON.stringify(q)); } catch { /* private window */ } };
/** o: {scene, renderer, sun, passes: {first, ao}, fleet, litter, rain, env, resize} */
export function apply(q, o) {
  RICH.on = !LEAN.on && (PRESETS[q.preset] ? q.preset : q.base) === 'full';
  const { scene, renderer, sun } = o; const C = o.passes.cinema, still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches; Object.assign(C.on, { smooth: !!q.smooth, contact: !!q.contact, blur: !!q.blur && !still }); C.enabled = !!(q.smooth || q.contact || C.on.blur); o.passes.grade.enabled = C.enabled; o.passes.grade.sharp = q.smooth ? 0.09 : 0;
  o.passes.first.setSamples(q.smooth ? 0 : q.samples); /* smoothing over time takes the place of drawing every edge four times */ o.passes.ao.enabled = q.ao; o.passes.first.mirror = q.mirror; const on = q.shadow > 0; if (sun.castShadow !== on) sun.castShadow = on; if (on && sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  scene.traverse((m) => { if (!m.isInstancedMesh) return; const full = m.userData.leaves || (m.name === 'fartrees' && (m.userData.full ||= m.count)); if (full) m.count = Math.round(full * (m.name === 'fartrees' ? q.distance : q.leaves)); });
  LEVEL.far = !LEAN.on && q.thin < 0.7 ? MORE : 1;
  o.litter?.set({ litter: q.litter, loose: q.loose, amount: q.preset === 'balanced' ? 0.6 : 1 }); o.rain?.setAmount(q.rain); o.fleet?.setAmount(q.traffic); o.fine?.set(q.thin, innerHeight * renderer.getPixelRatio()); o.faraway?.set(q.thin, innerHeight * renderer.getPixelRatio()); if (o.env) { o.env.st.lightning = q.lightning; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, q.sharp)); o.resize(); void THREE;
}
