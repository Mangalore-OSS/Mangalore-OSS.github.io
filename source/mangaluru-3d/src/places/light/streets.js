// The light versions of the street squares: street/<i>_<j>.bin, one for every square of src/route/build.js. Made by `node scripts/bake-light.mjs streets`, never by hand. Run it again after changing what a street looks like.
import * as X from '../../light.js';
const FILES = import.meta.glob('./street/*.bin', { query: '?url', import: 'default', eager: true });
/** Fetches all of them side by side: [[name, data, the builder] ...]. One that cannot be had is left out. */
export const streets = async () => (await Promise.all(Object.entries(FILES).map(async ([f, url]) => { try { return [f.match(/([-\d]+_[-\d]+)\.bin$/)[1], await X.read(url), X]; } catch (e) { console.warn(e.message); return null; } }))).filter(Boolean);
