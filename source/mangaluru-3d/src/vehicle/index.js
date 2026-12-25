import * as THREE from 'three';
import { car, CARS } from './cars.js';
import { materials } from './hull.js';
import { litBody, lampsOf } from './lights.js';
import { crewed, crewMaterial, seedOf, inAuto, onTwo, inCar, inCab, inBus } from '../people/riders.js';
/** Turn a vehicle model into a scene group. Nose points to -z, origin on the ground at the middle. */
export function assemble(v, { color = '#dcdedd', env = null } = {}) {
  const G = new THREE.Group(), body = new THREE.Group(), lit = litBody(v), m = materials(v.atlas, color, env, lit), z0 = v.L / 2; body.name = 'body'; const A = new THREE.Mesh(v.body, m.body); A.position.z = -z0; A.castShadow = A.receiveShadow = true; body.add(A); if (v.glass) { const g = new THREE.Mesh(v.glass, m.glass); g.position.z = -z0; g.renderOrder = 2; body.add(g); } G.add(body);
  if (v.crew) { const c = new THREE.Mesh(v.crew, crewMaterial(v.type)); c.name = 'crew'; c.position.z = -z0; c.castShadow = c.receiveShadow = true; c.userData.plain = c.userData.crew = true; body.add(c); } // the people inside, see people/riders.js
  const W = []; const put = (x, z, steer, geo, r, flip) => { const st = new THREE.Group(), w = new THREE.Mesh(geo, m.body); st.position.set(x, r, z - z0); w.castShadow = true; const sp = new THREE.Group(); sp.add(w); if (flip) w.rotation.y = Math.PI; st.add(sp); G.add(st); W.push({ steer: st, spin: sp, r, front: steer }); };
  if (v.layout) for (const w of v.layout) put(w.x, w.z, w.steer, w.geo || v.wheel, w.r || v.r, w.x < 0); else for (const [i, z] of v.wb.entries()) for (const s of [-1, 1]) put(s * v.track, z, i === 0, v.wheel, v.r, s < 0);
  G.userData = { L: v.L, W: v.W, H: v.H, wheels: W, body, lit, lamps: lampsOf(v), model: v, kind: v.type, axle: [v.wb[0] - z0, v.wb[1] - z0], mats: m }; return G;
}
const EXTRA = {};
export const register = (o) => Object.assign(EXTRA, o);
/** o.crew: false = nobody inside; a number picks other people. The same options always give the same people. */
export function make(name, o = {}) {
  const seed = typeof o.crew === 'number' ? o.crew : seedOf(name + JSON.stringify([o.color, o.v]));
  if (CARS[name]) { const v = car(name, name === 'van' ? { windows: o.windows, stripe: o.stripe, sideText: o.sideText } : {}); return assemble(o.crew === false ? v : crewed(v, inCar(v, seed), { below: 0.86 }), o); }
  if (EXTRA[name]) return EXTRA[name](o, seed); throw new Error('no vehicle ' + name);
}
import { autoRickshaw, carrier } from './three.js';
import { twoWheeler } from './bikes.js';
const Y = '#e79b12';
// Only what changes the drawing goes to the model; who rides in it is added on top.
const auto = (v, o, s) => { const { back, look, driver, ...drawn } = v; return o.crew === false ? autoRickshaw(drawn) : crewed(autoRickshaw(drawn), inAuto(v, s), { below: 0.42 }); };
const goods = (kind, v, o, s) => { const { driver, ...drawn } = v, m = carrier(kind, drawn); return o.crew === false ? m : crewed(m, inCab(m, v, s), { below: 0.7 }); };
const two = (kind, o, s) => { const m = twoWheeler(kind, o.v?.rider ? { rider: true } : {}); return o.crew === false ? m : crewed(m, onTwo(kind, o.v || {}, s)); };
const town = (livery, o, s) => { const m = bus(livery); return o.crew === false ? m : crewed(m, inBus(s, m.cabin), { below: 1.42 }); };
register({
  auto: (o, s) => assemble(auto(o.v || {}, o, s), { ...o, color: o.color && o.color !== '#dcdedd' ? o.color : Y }),
  eauto: (o, s) => assemble(auto({ body: '#2f7fc4', canopy: '#1d5a9c', trim: '#dfe7ee', seat: '#26282c', band: '#f0efe8', word: 'E-AUTO', ...(o.v || {}) }, o, s), { ...o, color: '#3a8bd0' }),
  gas: (o, s) => assemble(goods('ape', { gas: true, name: 'ಶ್ರೀ ದುರ್ಗಾ', ...(o.v || {}) }, o, s), { ...o, color: Y }),
  ape: (o, s) => assemble(goods('ape', { load: 'tan', ...(o.v || {}) }, o, s), { ...o, color: Y }),
  ace: (o, s) => assemble(goods('ace', { load: 'wood', ...(o.v || {}) }, o, s), { ...o, color: o.color || '#e4e4de' }),
  truck: (o, s) => assemble(goods('truck', { board: 'tan', ...(o.v || {}) }, o, s), { ...o, color: o.color || '#e7e4d8' }),
  bike: (o, s) => assemble(two('bike', o, s), o), scooter: (o, s) => assemble(two('scooter', o, s), o),
});
import { bus } from './bus.js';
register({ bus: (o, s) => assemble(town('sea', o, s), { ...o, color: '#fff' }), busNight: (o, s) => assemble(town('night', o, s), { ...o, color: '#fff' }), busRose: (o, s) => assemble(town('rose', o, s), { ...o, color: '#fff' }), busCollege: (o, s) => assemble(town('college', o, s), { ...o, color: '#fff' }) });
