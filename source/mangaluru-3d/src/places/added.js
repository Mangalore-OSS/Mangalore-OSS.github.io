// Places written as map files: src/places/<id>/place.json. One line for each here, and its models in added.models.js. Guide: docs/FILE-GUIDE.md.
//   import corner from './corner/place.json' with { type: 'json' };
//   export const ADDED = [corner].map(fromMap);
import { fromMap } from './frommap.js';
import jailroad from './jailroad/place.json' with { type: 'json' };
import { draw as jail } from './jailroad/draw.js';

export const ADDED = [jail(fromMap(jailroad))];
