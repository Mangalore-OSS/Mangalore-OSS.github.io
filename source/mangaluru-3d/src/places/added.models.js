// Models of the buildings in places written as map files. One line for each place: import * as corner from './corner/build.js'; then ...corner below. Guide: docs/FILE-GUIDE.md.
import * as bejaikapikad from './bejaikapikad/build.js';
import * as kapikadroad from './kapikadroad/build.js';
export const ADDED_MODELS = { ...bejaikapikad, ...kapikadroad };
