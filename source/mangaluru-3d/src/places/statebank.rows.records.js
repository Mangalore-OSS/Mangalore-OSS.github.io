// Trees along Bunder Road, Rao Circle, 4th Cross Road and Maidan 3rd Cross Road, one record each. The numbers for drawing them stand in statebank.data.js (trees) and statebank.street.js (mast trees).
// A species is named only where the lines of the survey name the tree; all others stay empty, and `open` says what a better picture has to show. Nobody has measured a height or a crown here: those numbers are the size at which the model draws the tree today, by eye.
const pano = (id, lat, lon, heading) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&viewpoint=${lat},${lon}&heading=${heading}`;
const SRC = {
  W12: pano('Rs8bmfwj1GU-AZcKK9iKaw', 12.8646773, 74.8388385, 325), W14: pano('WtKAmqr0OgfIdOqOzvRDgg', 12.8645747, 74.838684, 325),
  W20: pano('0qsGiOHHSKLaKyl4hZd3TA', 12.8643018, 74.8381961, 160), W22: pano('c5NsSTMbfiEEVielCZYX5Q', 12.8642182, 74.8380275, 175),
  S6: pano('Ri5zn6hW4RGFBJyyX0AY4w', 12.8626395, 74.8367113, 60), M12: pano('oMkzRSZb4xAKOSa1eJ9QOA', 12.8645763, 74.8373153, 350),
};
const from = (...at) => ({ src: at.map((a) => SRC[a]), imagery: '2025-05', looked: '2026-12-24' }), EST = { basis_position: 'estimated', basis_height: 'estimated' };
const RAIN = { species: 'Samanea saman', basis_species: 'seen', ...EST, seen: 'yes', ...from('W20', 'W22'), note: 'one of the large old rain trees over the closed stalls behind the south kerb; places from sight lines of W20 and W22, good to about 3 m' };
const WALL = { ...EST, seen: 'yes', ...from('S6'), note: 'big old tree behind the yellow wall', open: 'leaves and bark from the footpath at the wall; a film of 2025-08 shows tall trees that look like eucalyptus, which is not sure' };
const YARD = { ...EST, seen: 'unknown', note: 'in the yard of the hospital, set from the map', open: 'any picture into the yard: whether it stands there, then its leaves' };
const THIRD = { ...EST, seen: 'yes', ...from('M12'), note: 'one of the big trees behind the wall on the east side; number and places by eye', open: 'leaves and bark over the wall, from M12 heading 60 to 120' };
/** Records by place, 'e,n' as in the trees of statebank.data.js. */
export const TREES = Object.fromEntries([
  [RAIN, 20, 14.6, '-727.9,-1288.8', '-742.1,-1296.4', '-750.6,-1300.9', '-760.4,-1305.6', '-778.2,-1315'],
  [WALL, 16.5, 8.5, '-884.7,-1486'],
  [YARD, 14, 7, '-742,-1188', '-746,-1152'], [YARD, 17.5, 11.5, '-752,-1172'],
  [THIRD, 14, 7, '-812,-1232', '-818,-1262'], [THIRD, 17.5, 11.5, '-812,-1216', '-808,-1246'],
].flatMap(([o, height_m, crown_radius_m, ...at]) => at.map((q) => [q, { ...o, height_m, crown_radius_m }])));
/** Trees that stand in no list yet: drawn by the street file, or seen and not drawn. */
export const MORE = [
  { kind: 'mast', species: 'Monoon longifolium', basis_species: 'seen', count: 20, basis_count: 'seen', height_m: 9.5, ...EST, seen: 'yes', ...from('W14', 'W12'), drawn: 'statebank.street.js', note: 'row of pointed mast trees behind the north footpath of Bunder Road: about 12 counted from W12, about 20 from W14' },
];
/** The same with the fields that the dataset knows, for `map` of a tree. */
export const MAP = Object.fromEntries(Object.entries(TREES).map(([q, { src, imagery, looked, open, ...o }]) => [q, { ...o, note: open ? `${o.note}; open: ${open}` : o.note }]));
