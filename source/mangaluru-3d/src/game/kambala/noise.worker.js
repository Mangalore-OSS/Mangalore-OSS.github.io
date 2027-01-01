// Makes the sounds of the Kambala away from the picture, so nothing stutters.
import { all } from './noise.js';
for (const [name, x, loop] of all()) postMessage({ name, x, loop: !!loop }, [x.buffer]);
postMessage({ end: true });
