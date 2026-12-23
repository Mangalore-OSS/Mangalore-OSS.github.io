// The rough town: open building outlines and roads (around.json), with what is known better from pictures (rough.js) put over them. Everybody who asks for the rough town asks here.
import DATA from './around.json' with { type: 'json' };
import { LOOKS, GONE, MORE, OPEN } from './rough.js';
import { NORTH, OVER } from './north.js';

/** Metres by which the open outlines lie off our own measurements. */
export const SHIFT = [4.5, 7];
export const TOWN = { roads: DATA.roads, open: OPEN, buildings: [...DATA.buildings.map((b, i) => (LOOKS[i] ? { ...b, ...LOOKS[i] } : b)).filter((_, i) => !GONE.includes(i) && !OVER.includes(i)), ...MORE, ...NORTH] };
