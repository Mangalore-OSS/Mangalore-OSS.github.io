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
import { ADDED } from './added.js'; // places written as map files

export const PLACES = [junction, bunts, krrwest, court, bishop, ksr, pvs, ornate, jyoti, mgroad].map((m) => m.default).concat(ADDED); // hampan and clocktower stand last, so that nothing before them moves
const all = (k) => PLACES.flatMap((p) => (p[k] || []).map((x) => ({ ...x, place: p.id })));
export const ROADS = all('roads'), LAMPS_ALL = all('lamps'), BUILDINGS = all('buildings'), PADS = all('pads'), DIPS = all('dips'), REPLACES = PLACES.flatMap((p) => p.replaces || []);
