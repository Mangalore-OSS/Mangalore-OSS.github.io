// How a vehicle that you drive speeds up, climbs, brakes, turns and rubs along things. Only numbers, no drawing: scripts/check-handling.mjs drives it.
//
// Pull comes from engine power, weight and gears, so a loaded auto labours up Court Road by itself and a small car hardly notices the hill.
// Looked up on 2026-12-22:
//   auto: Bajaj RE 4S CNG, 6.55 kW, 4 forward gears, 63 km/h: https://cdn.globalbajaj.com/Brands/RE/RE4S-CNG
//         398 kg empty: https://trucks.cardekho.com/en/trucks/bajaj/compact-4s/specifications (other pages say 348 to 403 kg)
//   car:  Maruti K10C engine, 49 kW: https://marutisuzuki.com/engage/technology/next-generation-powersystem/k10-series.html ; Alto K10 740 to 790 kg empty
//   bus:  Tata LPO 1512 city bus chassis, 135 hp, 16.2 t when full: https://www.trucksbuses.com/buses/chassis/inter-city/tata-lpo-1512-tc-bsiv/specifications (a listing, not Tata's own page)
//         Here about three quarters full, 13 t. No bus was seen on Court Road in Street View; you may still take one up there.
// Looked up on 2026-12-24 (read in search results, the pages themselves were not opened):
//   truck: small lorry, 74.5 kW, 4995 kg when full: https://trucks.tractorjunction.com/en/tata-truck/407-gold-sfc-rj-3305hdlb/specifications ; https://www.drivespark.com/trucks/tata/407-gold-sfc/ . Here nearly full
//   ape:   goods three-wheeler, 599 cc diesel of 9.4 hp, 5 gears, 60 km/h, 432 to 479 kg empty: https://www.timesdrive.in/piaggio/ape-xtra-ldx/specification . Here with 250 kg of goods
//   ace:   mini lorry, 30 hp, 5 gears, 865 kg empty, turning circle 8.6 m, 70 km/h: https://trucksbuses.com/scv/pickups-and-mini-trucks/tata-ace-gold-petrol-cab/specifications
//   bike:  motorbike of 100 cc, 5.9 kW, 4 gears, 112 kg, 87 km/h: https://www.autocarindia.com/bikes/hero-motocorp/splendor-plus/specifications
//   scooter: 110 cc, 5.7 kW, no gears to change, 106 kg, 85 km/h: https://www.zigwheels.com/honda-bikes/activa-6g/specifications
// ESTIMATED: how fast each gear goes, how long a change takes, losses, drag, grip in bends. No source found for the gear ratios.
import { VEHICLE_NUMBERS } from './content/index.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), damp = (k, dt) => 1 - Math.exp(-k * dt), G = 9.81;

/** L, W, wb: metres. kg: with the people in it. watts: at the wheels. gears: m/s at full revs in each gear. shift: seconds without pull. max: m/s in town.
 *  two: on two wheels, it leans. smooth: a scooter's belt instead of gears.
 *  side: sideways pull in a bend, m/s2 (an auto on three wheels tips early). ax: how far the middle between the axles lies ahead of the middle of the vehicle. quick: how fast the bars or the wheel come round, full turns a second. */
export const VEHICLES = VEHICLE_NUMBERS; // the numbers: src/game/content/vehicles.json
/** Newtons at the wheels at full gas in gear g. Weak at very low revs, strongest a little above the middle, fading at the top. */
export const pull = (S, g, v) => { const top = S.gears[g], x = Math.max(0.3, v / top); return x > 1.04 ? 0 : (S.watts / 0.865 / top) * (1 - 1.1 * (x - 0.65) ** 2); };
/** Newtons that hold it back: rolling, air and the hill (slope = rise over run). */
export const drag = (S, v, slope) => S.kg * G * (0.015 * Math.sign(v) + slope / Math.hypot(1, slope)) + 0.6 * S.area * v * Math.abs(v);

/** me: {e, n, h, v, steer, roll}; adds gear, revs, shifting, gas, turn, slope. i: {x, y, stop}, x right, y gas.
 *  w: height(e, n); hit(from, to, dir): would it touch something; box(e, n, h); steep(e0, n0, e1, n1); most(e, n, de, dn): fastest allowed there; guide(e, n): the way the road goes, or null. */
export function drive(me, i, dt, S, w) {
  const n = Math.max(1, Math.ceil(dt / 0.018)), v0 = me.v; let knock = 0; for (let k = 0; k < n; k++) knock = Math.max(knock, step(me, i, dt / n, S, w)); me.a = dt > 0 ? clamp((me.v - v0) / dt, -9, 6) : 0; /* a frame in which no time passed */ return knock;
}
function step(me, i, dt, S, w) {
  const f = [Math.sin(me.h), Math.cos(me.h)]; me.gear ??= 0; me.gas ??= 0; me.turn ??= 0; me.shifting ??= 0; me.slope ??= 0;
  const rise = (w.height(me.e + f[0] * 2, me.n + f[1] * 2) - w.height(me.e - f[0] * 2, me.n - f[1] * 2)) / 4; me.slope += (clamp(rise, -0.25, 0.25) - me.slope) * damp(5, dt);
  // ---- gas, gears, brakes
  let v = me.v; const go = i.y > 0 && v > -0.3, reverse = i.y < 0 && v < 0.3 && !i.stop, brake = i.stop ? 1 : i.y < 0 && v >= 0.3 ? -i.y : i.y > 0 && v <= -0.3 ? 1 : 0;
  me.gas += clamp((go && !brake ? i.y : 0) - me.gas, -6 * dt, 2.6 * dt); if (me.shifting > 0) me.shifting -= dt;
  const back = drag(S, Math.max(v, 0.1), me.slope), g = me.gear, up = S.gears[g + 1] && pull(S, g + 1, v) - back;
  if (S.kick && g && me.shifting <= 0 && me.gas > 0.85 && v < S.gears[g - 1] * 0.74 && pull(S, g - 1, v) > pull(S, g, v) * 1.2) { me.gear--; me.shifting = S.shift * 0.75; } // full gas in a race: down a gear for more pull
  else if (me.shifting <= 0 && v > 0) { if (up && v > S.gears[g] * 0.9 && (up > 0.12 * S.kg || v > S.gears[g] * 1.03)) { me.gear++; me.shifting = S.shift; } else if (g && v < S.gears[g] * (me.gas > 0.5 && pull(S, g, v) < back ? 0.6 : 0.4) && v < S.gears[g - 1] * 0.86) { me.gear--; me.shifting = S.shift * 0.75; } } if (v < 0.4) me.gear = 0;
  me.revs = clamp(Math.abs(v) / S.gears[me.gear], me.shifting > 0 ? 0.35 : 0.12, 1); if (S.smooth) me.revs = Math.abs(v) < 0.4 && me.gas < 0.1 ? 0.12 : clamp(0.38 + 0.34 * me.gas + 0.28 * Math.abs(v) / S.max, 0.12, 1); me.brake = brake;
  let a = 0; const held = !go && !reverse && Math.abs(v) < 0.25; // a foot on the brake: it never rolls back down the hill by itself
  if (held) v = 0; else {
    const push = me.shifting > 0 ? 0 : Math.min(pull(S, me.gear, v) * me.gas, S.grip * S.kg); if (go) a = (push * Math.max(0, 1 - Math.max(0, v / S.max - 0.93) / 0.07)) / S.kg; else if (reverse) a = v > -2.6 ? -1.7 * -i.y : 0; else if (!brake) a = -Math.sign(v) * (0.5 + 0.035 * Math.abs(v)); // engine braking
    if (!reverse) a -= drag(S, v, me.slope) / S.kg; if (brake) a -= Math.sign(v) * S.brake * brake;
    let q = v + a * dt; if ((brake || !go) && !reverse && Math.sign(q) !== Math.sign(v)) q = 0; if (go && v >= 0 && q < 0) q = 0; v = q;
  }
  if (v) { const d = Math.sign(v), c = w.most ? w.most(me.e, me.n, f[0] * d, f[1] * d) : 1e9; if (Math.abs(v) > c) v = d * c; }
  // ---- steering: the bars come round quickly but not at once, and the faster it goes the less they turn, so a bend never asks for more than the tyres or three wheels can give
  const rate = S.quick * (Math.abs(i.x) < 0.05 || Math.sign(i.x) !== Math.sign(me.turn) ? 1.7 : 1); me.turn += clamp(i.x - me.turn, -rate * dt, rate * dt); const lock = Math.min(S.lock, Math.atan((S.side * S.wb) / Math.max(1, v * v))); me.steer = me.turn * lock;
  const wb = S.wb / 2 - (S.ax || 0); let ds = ((me.v + v) / 2) * dt, h = me.h + (ds * Math.tan(me.steer)) / S.wb;
  if (w.guide && Math.abs(i.x) < 0.05 && Math.abs(me.turn) < 0.1 && v > 3) { const r = w.guide(me.e, me.n), d = r === null ? 1 : wrap(r - me.h); if (Math.abs(d) < 0.38) h += d * damp(0.9, dt); } // hands off the keys: it settles along the road
  const put = (h1, side = 0, k = 1) => { const re = me.e - f[0] * wb + f[0] * ds * k, rn = me.n - f[1] * wb + f[1] * ds * k; return { e: re + Math.sin(h1) * wb + f[1] * side, n: rn + Math.cos(h1) * wb - f[0] * side, h: h1 }; };
  const from = w.box(me.e, me.n, me.h), free = (p) => !w.hit(from, w.box(p.e, p.n, p.h), Math.sign(ds) || 1) && !w.steep(me.e, me.n, p.e, p.n), take = (p) => { me.e = p.e; me.n = p.n; me.h = p.h; me.roll = (me.roll || 0) + ds; };
  if (!ds) { me.v = v; return 0; } const p0 = put(h); if (free(p0)) { take(p0); me.v = v; return 0; }
  // ---- it touches something: rub along it instead of stopping dead. The smallest nudge that gets it past wins; the bigger the nudge, the more speed it costs
  const first = me.turn > 0.05 ? -1 : 1; for (const k of [1, 2, 3, 4]) for (const s of [first, -first]) { const p = put(me.h + s * 0.014 * k * Math.sign(ds), s * 0.018 * k, 0.85); if (free(p)) { take(p); const cost = (0.5 + k * 0.9) * dt * (1 + Math.abs(v) * 0.25); me.v = v * Math.max(0, 1 - cost); me.touch ||= { rub: true, v }; return Math.abs(v) > 3 && !me.rub ? ((me.rub = 1), 0.4 * k * Math.abs(v)) : 0; } }
  const was = Math.abs(v); me.touch = { v }; me.v = was > 2 ? -v * 0.1 : 0; me.gas *= 0.3; return was;
}
