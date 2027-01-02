// Hampankatta between about 1901 and 1920, rebuilt after one photograph: Basel Mission Archives, QC-30.007.0061 and QC-30.019.0050, photographer unknown, https://www.bmarchives.org/items/show/66977 .
// The archive's title: "Street scene in Mangalore. Hampana Katta. On the left the street leads to the Bazaar, on the right it leads to the seat of the Bishop of Mangalore." The picture itself is not in the project, nor a texture made from it.
// Where it stood is LIKELY, not certain (place_basis in ../list.js). What lies inside the frame follows the photograph, everything else and all the people are made up. ../stage.js opens it and gives today's street back.
import * as THREE from 'three';
import { PHOTO, PITCH, FOV, SUN, ground, room, toHouse } from './field.js';
import { groundSteps } from './ground.js';
import { houseSteps } from './houses.js';
import { thatchSteps } from './thatch.js';
import { greenSteps, TREES_AT } from './green.js';
import { folkSteps } from './folk.js';
import { apparatus, LENS } from './photographer.js';
import { fetched } from './cloth.js';
import { release } from '../../lean.js';
import { calm } from '../slim.js';
import { fetched as whole } from '../ready.js';
export { looks } from './folk.js';
/** The finished place for a phone. */
export const ready = (part, coming) => whole(coming || new URL('./place.bin', import.meta.url), part);

/** In steps. o: { mats, enter, dry: the clothes, for a check without a browser }. The place lies round its own middle, the photographer: x to the right, y up, -z the way the lens looked. */
export function* build({ mats, enter, dry = null, ready = null }) {
  const root = new THREE.Group(); root.name = 'then-hampankatta'; let looking = false, baked; if (typeof document !== 'undefined' && typeof DecompressionStream !== 'undefined' && !dry) fetched().then((m) => { baked = m; }); else baked = dry || null;
  while (baked === undefined && ready) yield null; if (!baked) ready = null; if (ready) yield* ready.into(root, mats); else { yield* groundSteps(root); yield* houseSteps(root, mats); yield* thatchSteps(root); yield* greenSteps(root); }
  while (baked === undefined) yield null; const F = yield* folkSteps({ enter, baked, ready }), A = ready ? { root: root.getObjectByName('then-camera') } : apparatus(); root.add(F.root, A.root); calm(root); yield null;
  return { root, /** The camera of the photograph: height of the lens, how far it looks up, its upright angle, breadth to height of the picture. */ photo: { eye: PHOTO.eye, pitch: PITCH, fov: FOV, aspect: PHOTO.w / PHOTO.h },
    /** Where the sun stands: degrees from the way the lens looks, clockwise, and above the ground. */ sun: { turn: 180 + SUN.right, up: SUN.up, color: [1, 0.87, 0.69], power: 6.5, /** how much of the light of the open sky reaches the square */ shade: 0.4, /** metres round the middle of the picture that get shadows */ reach: 46 },
    haze: { density: 0.0042, color: [0.86, 0.8, 0.69] }, /** The sky of the photograph: no cloud, no blue, nearly white. */ sky: { zenith: [0.5, 0.56, 0.6], horizon: [0.95, 0.88, 0.75] }, exposure: 0.94,
    ground, update: (dt) => F.update(dt), /** Everybody as t seconds after the picture was taken. */ at: (t) => F.at(t),
    /** Where a visitor stands first: beside the photographer. */ start: { u: 1.05, d: -0.55, yaw: -0.05 }, lens: LENS,
    /** Looking through the camera: it, the case and the photographer are not drawn, nor their shadows. */ through(yes) { if (looking === yes) return; looking = yes; A.root.visible = !yes; F.without(yes); }, get looking() { return looking; },
    /** May somebody stand here? Not in a house, a tree, the camera or a person, and not further off than a few steps. */ free: (u, d) => room(u, d) > 0 && toHouse(u, d) > 0.75 && TREES_AT.every(([a, b]) => Math.hypot(u - a, d - b) > 0.8) && Math.hypot(u, d + 0.2) > 0.62 && Math.hypot(u + 0.62, d + 0.74) > 0.42 && !F.wall(u, d),
    /** The film: its way and its pictures, fetched only when it is made. */ fly: () => import('./fly.js'),
    get folk() { return F; }, /** All of it goes; the paint the town wears too stays. */ dispose() { F.dispose(); for (const m of release(root)) if (m.name !== 'people') m.dispose(); } };
}
