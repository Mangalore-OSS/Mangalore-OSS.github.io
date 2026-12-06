// One clock for the whole story, in seconds. Scrolling plays it; each act is a scene, and each scene carries
// two or three lines of type (see film.js). Everything happens over the real map of the city.
export const ACTS = [
  { id: 'swarm', from: 0, to: 6, world: 'map' },
  { id: 'years', from: 6, to: 12, world: 'map' },
  { id: 'subjects', from: 12, to: 17, world: 'map' },
  { id: 'roads', from: 17, to: 23, world: 'map' },
  { id: 'months', from: 23, to: 27.5, world: 'map' },
  { id: 'weekdays', from: 27.5, to: 31, world: 'map' },
  { id: 'roadmap', from: 31, to: 37, world: 'map' },
  { id: 'vehicles', from: 37, to: 41.5, world: 'map' },
  { id: 'lanterns', from: 41.5, to: 45.5, world: 'map' },
  { id: 'rain', from: 45.5, to: 52, world: 'map' },
  { id: 'sources', from: 52, to: 57, world: 'map' },
  // The crash-site tour, south to north along the highway.
  { id: 'jeppinamogaru', from: 57, to: 61.6, world: 'map' },
  { id: 'nanthoor', from: 61.6, to: 66.2, world: 'map' },
  { id: 'padil', from: 66.2, to: 70.8, world: 'map' },
  { id: 'baikampady', from: 70.8, to: 75.4, world: 'map' },
  { id: 'surathkal', from: 75.4, to: 80, world: 'map' },
  { id: 'end', from: 80, to: 83, world: 'map' },
];
export const DURATION = 83;


export const act = (id) => ACTS.find((a) => a.id === id);

/** Which act a time falls in, and how far through it (0 to 1). */
export function actAt(time) {
  let k = ACTS.findIndex((a) => time < a.to);
  if (k < 0) k = ACTS.length - 1;
  const a = ACTS[k];
  return { index: k, act: a, u: Math.min(1, Math.max(0, (time - a.from) / (a.to - a.from))) };
}
