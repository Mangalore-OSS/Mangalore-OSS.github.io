// Puts the inside of the City Centre mall into the scene and takes it away again (src/places/parts.js, src/nearby.js). Its outside is a street building (ksr.build.js) and always there, so there is no light version and no ground of its own.
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { Signs } from '../route/signs.js';
import { setSeed } from '../textures.js';
import { TAGS } from '../tags.js';
import { Storeys } from '../storeys.js';
import { Lift, liftButtons } from '../lift.js';

/** The walker, as long as somebody is walking here. */ let walker = null, seen = 0; const me = () => (shown && performance.now() - seen < 400 ? walker : null);
/** Four lifts and the running escalators, for src/storeys.js. The lifts stay the same when the inside is drawn again and only get their new shapes. */
let lifts = null;
function moving(F, code) {
  if (lifts) { for (const [i, L] of lifts.entries()) { const p = code.PARTS[i]; Object.assign(L, { cabin: p.cabin, inner: p.inner, leaves: p.leaves, show: p.show }); L.apply(); L.show(L); } return; }
  lifts = code.PARTS.map((p) => new Lift(p.way, p)); for (const L of lifts) { F.moving.push(L); liftButtons(L, me); }
  F.moving.push({ floor: () => null, hit: () => false, step(dt, who) { if (!who) return; walker = who; seen = performance.now(); const v = code.carry(who.e, who.n, who.y); if (v) { who.e += v[0] * dt; who.n += v[1] * dt; } } });
}
let taken = null, feet = null, shown = false, gone = new WeakSet();
/** The land is not changed here. */ export const lift = () => 0;
export function* ground() { /* nothing */ }
/** The dark back that the outside shows to those who pass by: put away while the inside can be seen, there again in a race and when the inside goes. */
function backs(scene, off) { for (const r of scene.children) if (r.name === 'route') for (const m of r.children) if (m.userData.mat?.startsWith('ccback')) m.visible = !off; }
/** Floors for somebody on foot. src/main.js knows one set at a time: s is the one that counted before; null puts it back. */
let before = null; export const floors = (s) => { if (!s && !taken) return before; if (s !== feet) before = s; return feet; };
export function forget(id, mats) { if (!taken) return; shown = false; backs(taken.scene, false); for (const k of taken.mats) { mats[k]?.dispose(); delete mats[k]; } for (const [k, t] of TAGS) if (t.kit === taken.kit) TAGS.delete(k); taken = null; }
export function* buildPart(part, code, scene, M, { apart, settleIn }) {
  if (!scene.children.some((r) => r.name === 'route' && r.children.some((m) => m.userData.mat?.startsWith('ccback')))) return; // the house itself does not stand yet: tried again a little later (src/nearby.js)
  const had = new Set(Object.keys(M)); setSeed(30811); const root = new THREE.Group(), kb = new Kit(M), S = new Signs(64, 2048, false, false); root.name = 'citycentre-in'; root.visible = false; kb.signs = S;
  yield* code.build({ kb, S, root }); yield* kb.steps(root, 'buildings', { cast: false }); S.build(root); yield null;
  // names are lit from inside, by day as well; panes do not hide what is behind them from the walker's eye
  root.traverse((m) => { if (!m.isMesh) return; if (m.name === 'signs') { m.material.emissiveIntensity = 0.75; m.material.envMapIntensity = 0; } if (m.material.transparent) { m.renderOrder = 3; m.receiveShadow = false; } });
  taken = { scene, kit: kb, mats: Object.keys(M).filter((k) => !had.has(k) && k.startsWith('cc') && !k.startsWith('ccback')) };
  shown = false; Object.defineProperty(root, 'visible', { configurable: true, get: () => shown, set: (v) => { shown = v; backs(scene, v); } });
  if (!feet) { const F = new Storeys(code.BOX, code.under); yield* F.add(code.solids()); F.has = function (e, n) { return shown && Storeys.prototype.has.call(this, e, n); }; /* not in a race: there the terrace is a wall as before */ feet = F; } moving(feet, code);
  for (const r of scene.children) if (r.name === 'route') for (const m of r.children) if (m.isMesh && !m.userData.mat?.startsWith('ccback') && !gone.has(m)) { gone.add(m); const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), B = code.BOX; if (b.max.x < B.e0 || b.min.x > B.e1 || -b.min.z < B.n0 || -b.max.z > B.n1) continue; yield* feet.add(m); }
  yield* apart(root); scene.add(root); yield* settleIn(root); yield root;
}
