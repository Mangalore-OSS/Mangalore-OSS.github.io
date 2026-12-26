// Places written as map files: src/places/<id>/place.json. One line for each here, and its models in added.models.js. Guide: docs/FILE-GUIDE.md.
//   import corner from './corner/place.json' with { type: 'json' };
//   export const ADDED = [corner].map(fromMap);
import { fromMap } from './frommap.js';
import { withStreet } from './milagres/street.js';
import balmattacross from './balmattacross/place.json' with { type: 'json' };
import milagres from './milagres/place.json' with { type: 'json' };
import bejaikapikad from './bejaikapikad/place.json' with { type: 'json' };
import kapikadroad from './kapikadroad/place.json' with { type: 'json' };
import lalbaghbejai from './lalbaghbejai/place.json' with { type: 'json' };
import bejaikavoor from './bejaikavoor/place.json' with { type: 'json' };
import bejaijunction from './bejaijunction/place.json' with { type: 'json' };
import stationroad from './stationroad/place.json' with { type: 'json' };
import kapikadnorth from './kapikadnorth/place.json' with { type: 'json' };

export const ADDED = [fromMap(balmattacross), withStreet(fromMap(milagres)), ...[bejaikapikad, kapikadroad, lalbaghbejai, bejaikavoor, bejaijunction, stationroad, kapikadnorth].map(fromMap)];
