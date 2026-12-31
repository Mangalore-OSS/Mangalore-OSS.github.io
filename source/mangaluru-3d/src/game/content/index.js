// Everything creative that is plain data: routes, vehicles, looks, things in the way. No code to know: copy a file, change it, add one line here.
// The form of each file is in schemas/game-*.schema.json. `node scripts/check-files.mjs` says what is wrong with a file.
// Nothing here is a claim about the real city, and nothing here ever goes into the dataset.
import { toMetres } from '../../geo.js';
import vehicles from './vehicles.json' with { type: 'json' };
import court from './routes/court.json' with { type: 'json' };
import pvs from './routes/pvs.json' with { type: 'json' };
import upper from './routes/upper.json' with { type: 'json' };
import race from './looks/race.json' with { type: 'json' };
import stalls from './things/street-stalls.json' with { type: 'json' };
import laneLamps from './things/lane-lamps.json' with { type: 'json' };
import kadriKambala from './memories/play-kadri-kambala.json' with { type: 'json' };

/** In the order of the menu. The first one is the usual one. */
export const ROUTE_FILES = [court, pvs, upper];
export const LOOKS = [race];
export const THING_SETS = [stalls, laneLamps];
/** Things of long ago that are seen again for a minute, when somebody asks for them (src/game/kambala). For the checks: the page itself reads the file only on computers, so that phones do not carry it. */
export const MEMORIES = [kadriKambala];

const at = (p) => toMetres(p.lon, p.lat), byId = (L, f) => Object.fromEntries(L.map((x) => [x.id, f(x)]));
/** For src/game/race/course.js. */
export const ROUTES_ALL = byId(ROUTE_FILES, (r) => ({ name: r.name, path: r.follows, phones: r.phones, keep: r.saved_as, modes: r.modes, marks: r.checkpoints.map((c) => [c.name, at(c), { facing: (c.facing_deg || 0) * Math.PI / 180, reach: c.reach_m, y: c.height_m, foot: c.on_foot }]), vehicles: (r.vehicles || []).map((v) => { const [e, n] = at(v); return { type: v.type, e, n, h: v.heading_deg * Math.PI / 180 }; }), wrong: r.wrong_turns.map((w) => [w.road, w.at_m, w.closed_side === 'back' ? -1 : 1, w.sign, !w.barricades]) }));
/** For src/game/things.js. */
export const THINGS = byId(THING_SETS, (s) => ({ ...s, things: s.things.map((t) => { const [e, n] = at(t); return { ...t, e, n }; }) }));
export const LOOK = byId(LOOKS, (l) => l);
const SHORT = { L: 'length_m', W: 'width_m', wb: 'wheelbase_m', ax: 'axles_ahead_m', kg: 'mass_kg', watts: 'power_w', gears: 'gear_top_speeds_mps', shift: 'gear_change_s', max: 'top_speed_mps', lock: 'steering_lock_rad', side: 'side_pull_mps2', quick: 'steering_turns_per_s', brake: 'braking_mps2', area: 'front_area_m2', grip: 'grip_mps2', back: 'camera_behind_m', top: 'camera_above_m', two: 'two_wheels', smooth: 'no_steps', kick: 'kick_down', eye: 'eye_height_m' }, short = (v) => Object.fromEntries(Object.entries(SHORT).filter(([, long]) => v[long] !== undefined).map(([s, long]) => [s, v[long]]));
/** For src/game/handling.js, with its short names. race: the whole set again as it is during a race. */
export const VEHICLE_NUMBERS = Object.fromEntries(Object.entries(vehicles.vehicles).map(([k, v]) => [k, { ...short(v), ...(v.race && { race: { ...short(v), ...short(v.race) } }) }]));
