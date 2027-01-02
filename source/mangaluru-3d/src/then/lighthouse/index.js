// Light House Hill between about 1903 and 1914, rebuilt after one postcard: Basel Mission Archives QC-30.012.0109, printed by the Basel Mission Press in Mangalore, no date, photographer unknown, https://www.bmarchives.org/items/show/66637 .
// The tower still stands in Tagore Park; the scene stands at it. The photographer's spot is ESTIMATED (field.js). What lies inside the frame follows the postcard, everything else and all the people are made up. The picture itself is not in the project, nor a texture made from it.
// ../stage.js opens it and gives today's hill back.
import * as THREE from 'three';
import { PHOTO, FOV, ASPECT, SHIFT, SUN, TOWER, TURN, TOP, ground, room, inHouse, inPlinth } from './field.js';
import { groundSteps } from './ground.js';
import { towerSteps, woodwork } from './tower.js';
import { houseSteps } from './house.js';
import { greenSteps, TREES_AT } from './green.js';
import { farSteps } from './far.js';
import { folkSteps } from './folk.js';
import { plaster } from './plaster.js';
import { apparatus, LENS } from './photographer.js';
import { release } from '../../lean.js';
import { calm } from '../slim.js';
import { fetched as whole } from '../ready.js';
export { looks } from './folk.js';
/** The finished place for a phone. */
export const ready = (part, coming) => whole(coming || new URL('./place.bin', import.meta.url), part);
import { fetched } from '../hampankatta/cloth.js';
export { Print } from './print.js';

/** In steps. o: { enter, dry: the clothes, for a check without a browser }. The place lies round its own middle, the photographer: x to the right, y up, -z the way the lens looked. */
export function* build({ mats, enter, dry = null, ready = null }) {
  let baked; if (typeof document !== 'undefined' && typeof DecompressionStream !== 'undefined' && !dry) fetched(new URL('./cloth.bin', import.meta.url)).then((m) => { baked = m; }); else baked = dry || null;
  const root = new THREE.Group(), T = new THREE.Group(), lime = plaster(), woods = woodwork(); root.name = 'then-lighthouse'; let looking = false; T.position.set(TOWER[0], TOP, -TOWER[1]); T.rotation.y = Math.PI / 2 - TURN; 
  while (baked === undefined && ready) yield null; if (!baked) ready = null; if (ready) yield* ready.into(root, mats); else { root.add(T); yield* groundSteps(root); yield* towerSteps(T, lime, woods); yield* houseSteps(T, lime, woods); yield* greenSteps(root); yield* farSteps(root); }
  while (baked === undefined) yield null; const F = yield* folkSteps({ enter, baked, ready }), A = ready ? { root: root.getObjectByName('then-camera') } : apparatus(); root.add(F.root, A.root); calm(root); { const a = (180 + SUN.right) * Math.PI / 180, e = SUN.up * Math.PI / 180; root.getObjectByName('then-clouds').material.uniforms.sun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); } yield null;
  return { root, /** The camera of the postcard: height of the lens, level, its upright angle, breadth to height, and how far its front is pushed up (a share of the height of the picture). */ photo: { eye: PHOTO.eye, pitch: 0, fov: FOV, aspect: ASPECT, shift: SHIFT },
    /** Where the sun stands: degrees from the way the lens looks, clockwise, and above the ground. */ sun: { turn: 180 + SUN.right, up: SUN.up, color: [1, 0.9, 0.74], power: 4.9, /** how much of the light of the open sky reaches the hill */ shade: 0.62, /** metres round the middle of the picture that get shadows, and how far ahead that middle lies */ reach: 44, /** shadows are drawn again every third picture */ every: 3 }, focus: 30,
    haze: { density: 0.00115, color: [0.74, 0.76, 0.74] }, sky: { zenith: [0.2, 0.33, 0.5], horizon: [0.66, 0.71, 0.72] }, exposure: 0.84,
    ground, update: (dt) => F.update(dt), /** Everybody as t seconds after the picture was taken. */ at: (t) => F.at(t),
    /** Where a visitor stands first: beside the photographer. */ start: { u: -2.3, d: -3.7, yaw: 0.17 }, lens: LENS,
    /** Looking through the camera: it, the case and the photographer are not drawn, nor their shadows. */ through(yes) { if (looking === yes) return; looking = yes; A.root.visible = !yes; F.without(yes); }, get looking() { return looking; },
    /** May somebody stand here? Not in the plinth, the house, a tree, the camera or a person, and not further off than the top of the hill. */ free: (u, d) => room(u, d) > 0 && !inPlinth(u, d, 0.45) && !inHouse(u, d, 0.45) && TREES_AT.every(([a, b]) => Math.hypot(u - a, d - b) > 0.8) && Math.hypot(u, d + 0.2) > 0.72 && Math.hypot(u + 0.82, d + 0.72) > 0.45 && !F.wall(u, d),
    /** The film: its way and its pictures, fetched only when it is made. */ fly: () => import('./fly.js'),
    get folk() { return F; }, dispose() { F.dispose(); for (const m of release(root)) if (m.name !== 'people') m.dispose(); for (const m of Object.values(woods)) m.dispose(); lime.dispose(); } };
}
