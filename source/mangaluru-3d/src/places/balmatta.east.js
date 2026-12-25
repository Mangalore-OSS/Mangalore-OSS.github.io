// Everything that is only needed east of Jyoti Circle: how the houses of Balmatta Road and Collector's Gate Circle are drawn, and the land beyond them.
// src/main.js fetches it when somebody comes near (eastSoon in balmatta.open.js), never on phones. The plain data (roads, footprints, trees) is there from the start.
export { MODELS } from './balmatta.build.js';
import { buildEastLand } from './balmatta.far.js';
/** Called once when the file has come. Gives back what has to be done once a picture. */
export function eastLife({ scene }) { buildEastLand(scene); return () => {}; }
