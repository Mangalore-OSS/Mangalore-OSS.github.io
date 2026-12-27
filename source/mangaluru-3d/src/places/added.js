// Places written as map files: src/places/<id>/place.json. One line for each here, and its models in added.models.js. Guide: docs/FILE-GUIDE.md.
//   import corner from './corner/place.json' with { type: 'json' };
//   export const ADDED = [corner].map(fromMap);
import { fromMap } from './frommap.js';
import { withStreet } from './milagres/street.js';
import { withRoad } from './theresa/street.js';
import { draw as jail } from './jailroad/draw.js';
import { withStreet as honnakatteStreet } from './honnakatte/street.js';
import balmattacross from './balmattacross/place.json' with { type: 'json' };
import milagres from './milagres/place.json' with { type: 'json' };
import bejaikapikad from './bejaikapikad/place.json' with { type: 'json' };
import kapikadroad from './kapikadroad/place.json' with { type: 'json' };
import lalbaghbejai from './lalbaghbejai/place.json' with { type: 'json' };
import bejaikavoor from './bejaikavoor/place.json' with { type: 'json' };
import bejaijunction from './bejaijunction/place.json' with { type: 'json' };
import theresa from './theresa/place.json' with { type: 'json' };
import jailroad from './jailroad/place.json' with { type: 'json' };
import honnakatte from './honnakatte/place.json' with { type: 'json' };
import stationroad from './stationroad/place.json' with { type: 'json' };
import kapikadnorth from './kapikadnorth/place.json' with { type: 'json' };
import honnakattenorth from './honnakattenorth/place.json' with { type: 'json' };
import hosabettu from './hosabettu/place.json' with { type: 'json' };
import { withStreet as honnakattenorthStreet } from './honnakattenorth/street.js';
import { withStreet as hosabettuStreet } from './hosabettu/street.js';
import regentpark from './regentpark/place.json' with { type: 'json' };
import { withStreet as regentparkStreet } from './regentpark/street.js';
import iddya from './iddya/place.json' with { type: 'json' };
import { withStreet as iddyaStreet } from './iddya/street.js';
import surathkal from './surathkal/place.json' with { type: 'json' };
import { withStreet as surathkalStreet } from './surathkal/street.js';
import surathkalnorth from './surathkalnorth/place.json' with { type: 'json' };
import { withStreet as surathkalnorthStreet } from './surathkalnorth/street.js';
import { goesOn } from './goeson.js';

/** Kapikad north draws the walks of its first 6 m itself, where the street gets wider (kapikadnorth/build.js). */
const joined = (p) => (p.id === 'kapikadnorth' ? { ...p, roads: p.roads.map((R) => (R.id === 'kapikadnorth-1' ? { ...R, foot: { l: { ...R.foot.l, own: true }, r: { ...R.foot.r, own: true } } } : R)) } : p);
export const ADDED = [fromMap(balmattacross), withStreet(fromMap(milagres)), ...[bejaikapikad, kapikadroad, lalbaghbejai, bejaikavoor, bejaijunction, stationroad, kapikadnorth].map((p) => joined(goesOn(fromMap(p)))), withRoad(fromMap(theresa)), jail(fromMap(jailroad)), honnakatteStreet(fromMap(honnakatte)), honnakattenorthStreet(fromMap(honnakattenorth)), hosabettuStreet(fromMap(hosabettu)), regentparkStreet(fromMap(regentpark)), iddyaStreet(fromMap(iddya)), surathkalStreet(fromMap(surathkal)), surathkalnorthStreet(fromMap(surathkalnorth))];
