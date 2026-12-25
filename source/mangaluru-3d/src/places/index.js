// Every place that has been built. Pure data: no drawing, so it can also be read by the checks and the counts.
// Format of a place: docs/PLACE-FORMAT.md. Drawing of the parts that need their own model: <id>.build.js, same folder.
import * as junction from './junction.data.js';
import * as bunts from './bunts.data.js';
import * as krrwest from './krrwest.data.js';
import * as court from './court.data.js';
import * as bishop from './bishop.data.js';
import * as ksr from './ksr.data.js';
import * as pvs from './pvs.data.js';
import * as ornate from './ornate.data.js';
import * as jyoti from './jyoti.data.js';
import * as mgroad from './mgroad.data.js';
import * as hampan from './hampan.data.js';
import './ksr.row.data.js'; // new outline of one house on KS Rao Road
import * as clocktower from './clocktower.data.js';
import * as statebank from './statebank.data.js';
import * as balmatta from './balmatta.data.js';
import { LEAN } from '../lean.js';
import { ADDED } from './added.js'; // places written as map files

if (!LEAN.on) { ksr.default.buildings = ksr.default.buildings.filter((b) => !b.phones); delete ksr.default.roads.find((r) => r.id === 'ksr-2').median.to; } // where the phones' part of KS Rao Road ends, by City Centre, computers have the street going on: no painted row of houses across it, and the divider without a break
export const PLACES = [junction, bunts, krrwest, court, bishop, ksr, pvs, ornate, jyoti, mgroad].map((m) => m.default).concat(ADDED, hampan.default, clocktower.default, statebank.default, balmatta.default); // hampan and clocktower stand last, so that nothing before them moves
const all = (k) => PLACES.flatMap((p) => (p[k] || []).map((x) => ({ ...x, place: p.id })));
export const ROADS = all('roads'), LAMPS_ALL = all('lamps'), BUILDINGS = all('buildings'), PADS = all('pads'), DIPS = all('dips'), PAVES = all('paves'), MOUNDS = all('mounds'), REPLACES = PLACES.flatMap((p) => p.replaces || []);
