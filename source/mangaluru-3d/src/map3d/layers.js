// What the 3D map can show. Each layer is a question somebody may ask of the city: where are potholes, where do street lights stand, what is already built?
// Only things that were seen or reported. Nothing invented for the race, nothing proposed.
// load() gives points {e, n, y?, t: heading, more: [lines], link?, old?: repaired since} and, for stretches, `to`. A new layer is one more entry here.
import { toMetres } from '../geo.js';
const day = (s) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(s || ''); return m ? `${m[3] ? +m[3] + ' ' : ''}${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m[2] - 1]} ${m[1]}` : s || ''; };
const points = (raw) => JSON.parse(raw).features.filter((f) => f.properties.status !== 'removed').map((f) => { const [e, n] = toMetres(...f.geometry.coordinates); return { e, n, p: f.properties }; });
const sure = (b) => (b === 'measured' ? 'measured from pictures' : 'estimated from pictures');
const KIND = { pothole: 'Pothole', 'broken-surface': 'Broken road surface', 'broken-footpath': 'Broken footpath', 'open-drain': 'Open drain', 'no-footpath': 'Footpath ends', 'broken-speed-breaker': 'Broken speed breaker' };
const FEET = ['broken-footpath', 'open-drain', 'no-footpath'];
const damage = async (keep) => (await import('../data/damage/index.js')).DAMAGE.filter(keep).map((d) => { const old = d.state === 'gone' || d.state === 'reported-patched', told = d.found_by === 'mangalore-potholes', size = [d.length_m, d.width_m].filter(Boolean).join(' by ');
  return { e: d.e, n: d.n, to: d.to, old, t: told ? d.what : KIND[d.kind], more: [told ? KIND[d.kind] : d.what, [told ? `Reported ${/^\d{4}-/.test(d.seen_on) ? '' : 'in '}${day(d.seen_on)}` : `Seen in a picture of ${day(d.seen_on)}`, size && `about ${size} m`, d.state === 'gone' && 'repaired in a newer picture', d.state === 'reported-patched' && `reported as repaired ${day(d.patched_on)}`].filter(Boolean).join(', ')], link: d.source, says: told ? 'Open the report' : 'Open the picture' }; });
export const LAYERS = [
  { id: 'built', name: 'Streets built in 3D', hue: '42 90% 72%', load: async () => [] }, // the streets themselves glow: see index.js
  { id: 'holes', name: 'Potholes in pictures', hue: '8 95% 62%', load: () => damage((d) => d.found_by !== 'mangalore-potholes' && !FEET.includes(d.kind)) },
  { id: 'reported', name: 'Potholes reported by people', hue: '328 85% 68%', load: () => damage((d) => d.found_by === 'mangalore-potholes') },
  { id: 'feet', name: 'Broken footpaths', hue: '268 85% 74%', load: () => damage((d) => d.found_by !== 'mangalore-potholes' && FEET.includes(d.kind)) },
  { id: 'zebra', name: 'Zebra crossings', hue: '172 75% 62%', load: async () => (await import('../data/crossings/index.js')).CROSSINGS.map((d) => ({ e: (d.e + d.to[0]) / 2, n: (d.n + d.to[1]) / 2, from: [d.e, d.n], to: d.to, old: d.state === 'gone', t: `${d.kind === 'raised-crossing' ? 'Raised crossing' : 'Zebra crossing'}, ${{ clear: 'clear to see', worn: 'worn', faded: 'faded', traces: 'almost gone' }[d.condition]}`, more: [d.what, [`Seen in a picture of ${day(d.seen_on)}`, d.state === 'gone' && 'gone in a newer picture', { both: 'kerb lowered on both sides', one: 'kerb lowered on one side', none: 'kerb not lowered' }[d.dropped_kerb]].filter(Boolean).join(', ')], link: d.source, says: 'Open the picture' })) },
  { id: 'lamps', name: 'Street lights', hue: '198 95% 72%', load: async () => points((await import('../../../../data/mangaluru-3d/layers/street-lights.geojson?raw')).default).map(({ e, n, p }) => ({ e, n, y: p.height_m, w: p.heads || 1, t: p.heads > 1 ? `Street light with ${p.heads} lamps` : 'Street light', more: [[p.road, p.side].filter(Boolean).join(', '), `${p.height_m} m high, ${sure(p.basis_height)}`] })) },
  { id: 'trees', name: 'Trees', hue: '128 55% 60%', load: async () => points((await import('../../../../data/mangaluru-3d/layers/trees.geojson?raw')).default).map(({ e, n, p }) => ({ e, n, t: p.species ? p.species : p.kind === 'palm' ? 'Palm' : 'Tree', more: ['Placed one by one from pictures'] })) },
];
/** What one looks at, one thing at a time. says(count, D): the one line above the map; [layer, words] is written in the colour of that layer and switches it on and off. */
const num = (n, one, more = one + 's') => `${n.toLocaleString('en')} ${n === 1 ? one : more}`;
export const VIEWS = [
  { id: 'contributions', name: 'Contributions', icon: 'heatcity', layers: ['built'], says: (c, D) => [['built', `${D.share_percent}% of Mangaluru\u2019s streets`], ' stand in 3D so far. Yours could be next.'] },
  { id: 'damage', name: 'Potholes', icon: 'hole', layers: ['reported', 'holes'], says: (c) => [['reported', `${num(c.reported, 'spot')} reported by people`], ' in 2025 and ', ['holes', `${num(c.holes, 'more', 'more')}`], ' seen in street pictures.'] },
  { id: 'walking', name: 'On foot', icon: 'walk', layers: ['zebra', 'feet'], says: (c) => [['zebra', c.zebra ? num(c.zebra, 'zebra crossing') : 'No zebra crossing marked yet'], c.zebra ? ' and ' : ', ', ['feet', num(c.feet, 'broken footpath')], ' seen in street pictures.'] },
  { id: 'lamps', name: 'Street lights', icon: 'heatlight', layers: ['lamps'], says: (c) => [['lamps', num(c.lamps, 'street light')], ' along the streets built so far. Dark gaps have none that we could see.'] },
  { id: 'trees', name: 'Trees', icon: 'leaves', layers: ['trees'], says: (c) => [['trees', num(c.trees, 'tree')], ' placed one by one from pictures.'] },
];
export const houses = async () => JSON.parse((await import('../../../../data/mangaluru-3d/layers/buildings.geojson?raw')).default).features.filter((f) => f.properties.status !== 'removed').map((f) => ({ p: f.geometry.coordinates[0].slice(0, -1).map((c) => toMetres(...c)), H: f.properties.height_m || 6 }));
