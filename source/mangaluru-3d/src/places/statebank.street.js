// Which house of the State Bank square brings which part of the street with it: the finished parts stand in statebank.stand.*, 4th Cross Road in statebank.fourth.js.
// No bus company is named anywhere here.
import { STAND } from './statebank.stand.js';
import { fourth } from './statebank.fourth.js';
import { cross3 } from './statebank.bunder.fronts.js';

export const GROUPS = { ...STAND, sbtile4: fourth, sb3e2: cross3 };
