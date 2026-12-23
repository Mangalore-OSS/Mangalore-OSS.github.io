// The big places that come and go while you move (src/nearby.js): fetched in full when somebody is close, seen in their light version from further off. Only on computers.
// A new place is one more entry here, and one run of `node scripts/bake-light.mjs <id>` for its light version. Do that again after changing what a place looks like from outside.
//   view    name in the list of views and the first look at it          on, r   line it lies along, and metres from it at which the full version is fetched
//   after   a part that has to stand before it, light or full           inside  the part it is the inside of (it has no light version: from outside nobody sees it)
//   join    puts it into the scene and takes it out: buildPart, ground, forget, lift       load   its drawing       light   file of its light version
const aloysius = () => import('./aloysius.join.js');
export const PARTS = [
  { id: 'school', view: { label: 'St Aloysius High School', e: -38.6, n: -143.6, heading: 95 }, on: [[-25, -108], [38, -208]], r: 70, join: aloysius, load: () => import('./aloysius.main.js'), light: new URL('./light/school.bin', import.meta.url).href },
  { id: 'chapel', view: { label: 'St Aloysius Chapel', e: 20, n: -232, heading: 50 }, on: [[36, -212], [70, -205]], r: 60, after: 'xavier', join: aloysius, load: () => import('./aloysius.chapel.js'), light: new URL('./light/chapel.bin', import.meta.url).href }, // the ground before the chapel belongs to the Xavier part
  { id: 'xavier', view: { label: 'Xavier Block', e: 55, n: -221, heading: 64 }, on: [[60, -140], [115, -205], [100, -300]], r: 60, join: aloysius, load: () => import('./aloysius.xavier.js'), light: new URL('./light/xavier.bin', import.meta.url).href },
  { id: 'hill', view: { label: 'Light House Hill', e: -20, n: -410, heading: 60 }, on: [[-40, -430], [48, -388], [90, -430]], r: 80, join: aloysius, load: () => import('./aloysius.hill.js'), light: new URL('./light/hill.bin', import.meta.url).href },
  { id: 'lobo', view: { label: 'Lobo Prabhu Court', e: -122.1, n: -544.4, heading: 250 }, on: [[-176, -538], [-130, -524], [-126, -566]], r: 70, after: 'hill', join: () => import('./lobo.join.js'), load: () => import('./lobo.js'), light: new URL('./light/lobo.bin', import.meta.url).href }, // its ground lies against that of the hill
  { id: 'citycentrein', area: 'ksr', street: true, view: { label: 'Inside City Centre mall', e: -288, n: -480.1, h: 6.1, heading: 101 }, on: [[-298, -478], [-226, -492]], r: 25, join: () => import('./citycentre.join.js'), load: () => import('./citycentre.in.js') }, // the outside is a street building (ksr.build.js) and always there; the inside comes at the entrance and has no light version
];
