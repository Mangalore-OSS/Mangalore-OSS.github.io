// The lamps of the signals at Hampankatta Junction, changing with the traffic. src/traffic.js says who may drive when (SIGNALS, ROUND); here only the light is switched on.
// Poles seen in Street View, May 2025. The lengths of the phases are estimated, and so is the last 4 seconds of amber.
import * as THREE from 'three';
import { terrainHeight } from '../terrain.js';

/** Signal poles: [e, n, compass direction the lamps look to, side: 'bal' Balmatta Road both ways, 'ksr' KS Rao Road, form]. */
export const POLES = [[-278.6, -858.1, 42, 'bal', { arm: -5, sign: true }], [-285, -849, 42, 'bal', { arm: 0.6, H: 4.6, panels: 0 }], [-293.7, -891.3, 285, 'ksr', { arm: -5 }], [-311.1, -910.8, 222, 'bal', { arm: 0.5, H: 5.8, panels: 0 }]];
/** The traffic of this street, for those who cross it on foot (hampan.people.js); nothing before the page runs. */
export const ROADS = { traffic: null };
const AMBER = 4, COLORS = { red: '#ff2a1c', amber: '#ffb01f', green: '#1fe07a' };
/** Which lamp is on at second x of the round, and how many seconds it stays. */
export function lampAt(x, from, to, round) { if (x >= from && x < to - AMBER) return ['green', to - AMBER - x]; if (x >= to - AMBER && x < to) return ['amber', to - x]; return ['red', x < from ? from - x : round - x + from]; }
/** phases: { bal: [from, to], ksr: [from, to] }, taken from SIGNALS by `phasesOf`. */
export const phasesOf = (SIGNALS) => ({ bal: SIGNALS.find((q) => q[0] === 'hup')?.slice(2, 4) || [0, 42], ksr: SIGNALS.find((q) => q[0] === 'climb')?.slice(2, 4) || [46, 74] });
/** The lamps in the scene, only while the street round them stands in full. o: {scene, traffic: the Traffic object, SIGNALS, ROUND, stands(e, n): does the street there stand in full?}. Returns what to call once a picture. */
export function signalsHere({ scene, traffic, SIGNALS, ROUND, stands }) {
  let L = null, wait = 0, on = false; ROADS.traffic = traffic;
  return () => { if (wait-- <= 0) { wait = 12; on = HOMES.every((p) => stands(...p)); if (on && !L) { L = signalLamps(SIGNALS, ROUND); scene.add(L.object); } if (L) L.object.visible = on; } if (on) L.update(traffic.t); };
}
/** The houses whose squares carry the poles: the vegetarian hotel and Wenlock Hospital (GROUPS in hampan.street.js). */
const HOMES = [[-235, -872], [-298, -915]];
/** Give the returned object to the scene, then call update(t) every frame with the time of the Traffic object. It only works when a lamp or a figure changes. */
export function signalLamps(SIGNALS, ROUND) {
  const object = new THREE.Group(), phases = phasesOf(SIGNALS), ball = new THREE.SphereGeometry(0.113, 12, 8), plate = new THREE.PlaneGeometry(0.4, 0.32), M = Object.fromEntries(Object.entries(COLORS).map(([c, v]) => [c, new THREE.MeshBasicMaterial({ color: v })])), sides = {}; object.name = 'signals-hampankatta';
  for (const side of ['bal', 'ksr']) { const c = document.createElement('canvas'); c.width = 64; c.height = 51; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; sides[side] = { lamps: { red: [], amber: [], green: [] }, c, tex, mat: new THREE.MeshBasicMaterial({ map: tex }), key: '' }; }
  for (const [e, n, face, side, { arm = -5, H = 6.4 } = {}] of POLES) {
    const p = new THREE.Group(), q = sides[side], d = Math.sign(arm); p.position.set(e, terrainHeight(e, n), -n); p.rotation.y = Math.PI - face * Math.PI / 180; object.add(p); // same frame as `stand` in hampan.street.js
    const lamp = (kind, x, y, z) => { const m = new THREE.Mesh(ball, M[kind]); m.position.set(x, y, z); m.visible = false; p.add(m); q.lamps[kind].push(m); };
    for (const [x, y, z, L] of [[arm + 0.1 * -d, H - 0.62, 0.05, ['red', 'amber', 'green', 'green']], [0, 2.3, 0.1, ['red', 'amber', 'green']]]) L.forEach((kind, i) => lamp(kind, x, y + L.length * 0.32 + 0.08 - 0.24 - i * 0.32, z + 0.19));
    const f = new THREE.Mesh(plate, q.mat); f.position.set(arm - d * 0.42, H - 0.25, 0.222); p.add(f);
  }
  object.traverse((o) => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  return { object, update(t) {
    const x = ((t % ROUND) + ROUND) % ROUND;
    for (const side of ['bal', 'ksr']) { const q = sides[side], [on, left] = lampAt(x, ...phases[side], ROUND), s = Math.ceil(left), key = on + s; if (key === q.key) continue; q.key = key; for (const kind of ['red', 'amber', 'green']) for (const m of q.lamps[kind]) m.visible = kind === on; const g = q.c.getContext('2d'); g.fillStyle = '#1a1012'; g.fillRect(0, 0, 64, 51); if (on !== 'amber') { g.fillStyle = COLORS[on]; g.font = 'bold 44px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.min(99, s)).padStart(2, '0'), 32, 27); } q.tex.needsUpdate = true; }
  } };
}
