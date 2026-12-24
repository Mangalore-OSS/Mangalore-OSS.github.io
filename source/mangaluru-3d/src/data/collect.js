// The collection list: what has to be looked for and recorded along every street that is built. It has versions, because it grows.
//   V1  until 23 December 2026: roads and widths, footpaths, crossings, dividers, damage, street lights, poles, trees, stops, signs, parked rows, buildings, walls
//   V2  from 24 December 2026: everything of V1, and the things below
// A new place has to be V2. The places from before are V1 until somebody goes through them again; dataset/passes.json says what each one still lacks.
// Shops are not on the list, on purpose: what helps the city is collected, commercial data is not.
// yes = looked for at every position on both sides, and recorded (also when there was none). part = begun. no = not looked for.
export const VERSION = 2;
export const V2 = { humps: 'speed humps, and whether each crossing is raised', parking: 'parking places', wires: 'overhead wires and transformers', footpath_widths: 'widths of the footpath and what blocks it', advertising: 'posters, banners and hoardings', road_markings: 'paint and studs on the road', building_ages: 'years that can be read on buildings', drains: 'drains, grates and manholes', ground: 'what the ground is laid with' };
/** Areas from before V2 where some of it is done by now. An area that is not here has none of it. */
export const BEGUN = { junction: { humps: 'part', parking: 'part', advertising: 'part', ground: 'part' }, road: { humps: 'part' } };
/** The list of one area, all nine things. own: what a place written as a map file says about itself. */
export const collected = (id, own) => Object.fromEntries(Object.keys(V2).map((k) => [k, (own || BEGUN[id] || {})[k] || 'no']));
/** What is still missing for V2. Nothing missing: the area is V2. */
export const missing = (c) => Object.keys(V2).filter((k) => c[k] !== 'yes');
