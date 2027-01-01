// The Kadri Kambala, remembered, for whoever asks for it at the railing of Kadri Kambala Road (when.js, button.js):
// the picture swims and turns yellow, and for a minute the old ground lies there again and two pairs of the Hagga class race through the water. Then all of it is gone.
// INVENTED PLAY after films of 2007 to 2011 (docs/KAMBALA.md). Nothing of the real street is changed: what the memory covers comes back as it was.
//
//   away (asked for, being made ready: nothing is seen, heard or in the way) -> comes -> memory -> goes -> done (dispose() gives everything back; it may be asked for again, and is built anew)
import * as THREE from 'three';
import { groundSteps, height } from './ground.js';
import { hole } from './hole.js';
import { later } from './later.js';
import { holds } from './hold.js';
import { MIRROR, mirrored } from './water.js';
import { folkSteps, MOOD } from './folk.js';
import { hideMaterial, FALLS } from './buffalo.js';
import { team, strideOf } from './team.js';
import { race } from './race.js';
import { splash } from './splash.js';
import { Flash } from './flash.js';
import { kambalaSound } from './sound.js';
import { at, edge, uv, LANES, LINE, START, SOUTH, WATER } from './field.js';
import { metresAway } from './when.js';
import { release } from '../../lean.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, near = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));
/** Colours of the two teams. INVENTED; nobody's real colours. */
const LOOKS = [{ seed: 1, runner: 41, flowers: '#ee8c1a', band: '#c8452e', paint: '#c23b2a', shorts: '#a5252a', turban: '#e2637c' }, { seed: 4, runner: 58, flowers: '#f2c21f', band: '#e6e0cc', paint: '#2d5fa8', shorts: '#27488c', turban: '#ef8f2a' }];
const SIDE = [[-0.17, -0.52], [0.17, -0.52], [-0.18, 0.6], [0.18, 0.6]];

/** o: scene, renderer, camera, sky, mats, composer, env, sound, height(e, n) of the real ground, player(), folk() the people of the town, free() is somebody walking who could look on?, hint(text), admit(root), drop(root) forget it where shapes are looked after, job(steps, done), M: the file of the memory. */
export function kambala(o) {
  const { scene, renderer, camera, env, M } = o, T = M.seconds; let state = 'away', t = 0, G = null, F = null, S = null, H = null, teams = null, R = null, hide = null, flash = null, kept = null, town = null, lookU = START, left = false, whole = false, said = false, swim = 0, gold = 0, light = 0, again = null, cheer = 0;
  const root = new THREE.Group(); root.name = 'play-kambala'; const sound = kambalaSound(o.sound, camera, { voice: M.voice }) , X = { open: 0, cheer: 0, beat: 0.5, running: false, memory: false, teams: [{ e: 0, n: 0, v: 0, wet: true }, { e: 0, n: 0, v: 0, wet: true }], start: at(START, 14) }, GAZE = { h: 0, p: 0, k: 1, f: 68 };
  // ---- made ready a little at a time, once somebody has asked for it
  const only = holds(o.shut), N = later(scene, M.later.houses, M.later.shapes, M.later.with_ground);
  function* prepare() {
    sound.make(); hide = hideMaterial(); const g = groundSteps(o.mats); for (let r = g.next(); ; r = g.next()) { if (r.done) { G = r.value; break; } yield null; } G.root.visible = false;
    F = yield* folkSteps({ roads: o.height, mat: hide, enter: o.admit }); yield null; teams = LOOKS.map((l) => team(l, hide)); yield null; S = splash(); flash = new Flash();
    for (const q of teams) root.add(q.root); root.add(S.root, F.things, F.throng.root); mirrored(root); S.root.traverse((x) => x.layers.set(0)); mirrored(F.root); lay(); yield* o.admit(G.root); yield* o.admit(root); const h = hole(scene, renderer, { own: [G.root, root, F.root] }); yield* h.warm(camera); yield* N.look();
    root.visible = false; scene.add(G.root, root, F.root); whole = true;
  }
  const NONE = [], MOVERS = [], moves = () => { teams.forEach((q, i) => { const c = X.teams[i]; Object.assign(c, { h: SOUTH, L: 8, W: 2.4, kind: 'bus' }); MOVERS.push({ c, g: q.root }); }); };
  /** Is whoever asked still there, on foot? */
  const here = (me = o.player()) => !!me && o.free() && metresAway(me.e, me.n) < 60;
  /** Ready: it begins at once, or not at all if they have gone meanwhile. */
  o.job(prepare(), () => { if (!whole || left || !here()) { state = 'done'; return; } moves(); Object.assign(MOOD, { cheer: 0, e: X.start[0], n: X.start[1] }); state = 'comes'; t = 0; post(true); only.set(true); });

  /** Feet of a team in the water or on the ramp: height of the ground under a place on its lane, a little higher where mud gives way less than water. */
  const bed = (u, v) => height(u, v) + 0.12 * ss(15, 22, u);
  /** Out of the water each pair turns away from the other one, the near pair towards the road: how far round, and how far aside. */
  const TURN = 0.62, veer = (u) => TURN * ss(11.2, 4.2, u), ASIDE = (() => { const L = [0]; for (let k = 1; k <= 160; k++) L.push(L[k - 1] + Math.tan(veer(12 - k * 0.05)) * 0.05); return (u) => { const x = clamp((12 - u) / 0.05, 0, 159.99), i = Math.floor(x); return L[i] + (L[i + 1] - L[i]) * (x - i); }; })();
  const strides = [0, 0], hoofs = [0, 0].map(() => [0, 0].map(() => [0, 0, 0, 0])), feet = [0, 0];
  function lay() { strides[0] = strides[1] = 0; for (const q of teams) q.stride = q.go = 0; put(0, START, 0, 0, 0); put(1, START, 0, 0, 0); }
  function put(i, u, v, dt, now) {
    const q = teams[i], way = i ? 1 : -1, L = LANES[i].v + way * ASIDE(u), turn = SOUTH + way * veer(u), [e, n] = at(u, L), y = bed(u, L), wet = WATER - height(u, L) > 0.08, x = X.teams[i]; q.go = near(q.go || 0, ss(0.6, 7, v), dt, 6); q.stride += v / strideOf(v) * dt; q.root.position.set(e, y, -n); q.root.rotation.y = -turn; x.h = turn;
    q.pose(q.stride, q.go, now, { fret: R && R.t > 0 ? 0.25 : 1, cheer: R?.over && R.winner === i ? cheer : 0, low: y - bed(u + 2.7 * Math.cos(turn - SOUTH), L - way * 2.7 * Math.sin(veer(u))) }); x.e = e; x.n = n; x.v = v; x.wet = wet;
    if (v < 1) return; // where each hoof comes down, and the runner's feet
    const hard = clamp(v / 11), c = Math.cos(turn), s = Math.sin(turn);
    for (let b = 0; b < 2; b++) for (let k = 0; k < 4; k++) { const f = Math.floor(q.stride + (b ? 0.055 : 0) - FALLS[k]); if (f === hoofs[i][b][k]) continue; hoofs[i][b][k] = f; const r = (b ? 0.49 : -0.49) + SIDE[k][0], a = -SIDE[k][1] + (k < 2 ? 0.45 : 0.35), E = e + c * r + s * a, N = n - s * r + c * a; if (wet) S.strike(E, -N, s, -c, v, hard); sound.hoof(E, N, (wet ? 1 : 0.5) * hard); }
    const f = Math.floor((q.stride * 1.18 + 0.2) * 2); if (f !== feet[i]) { feet[i] = f; if (wet) S.strike(e - s * 2.7, -(n - c * 2.7), s, -c, v, hard * 0.45); } if (wet) for (let k = Math.random() < dt * v * 3.2 ? 1 : 0; k--;) { const a = -1.2 * Math.random() + 0.4; S.haze(e + s * a, -(n + c * a), s, -c, v); }
  }
  const post = (on) => { const L = o.composer.passes, i = L.indexOf(flash); if (on && i < 0) { flash.setSize(innerWidth, innerHeight); o.composer.addPass(flash); } else if (!on && i >= 0) o.composer.removePass(flash); };

  /** Where the race is, for whoever does not look round by themself; and the lens closes a little, as when one watches something far away. */
  function watch(dt, me, u, v, fov, k) { if (!me) { o.gaze(null); return; } const [e, n] = at(u, v), d = Math.hypot(e - me.e, n - me.n); GAZE.h = Math.atan2(e - me.e, n - me.n); GAZE.p = Math.atan2(WATER + 0.9 - (me.y + 1.6), d); GAZE.k = k; GAZE.f = near(GAZE.f, fov, dt, 1.3); o.gaze(GAZE); }

  /** The old ground comes, today's town goes; only behind a bright picture. */
  function enter() {
    const me = o.player(); kept = { hour: env.st.hour, sky: env.st.sky, drift: env.st.drift }; env.set({ hour: M.hour, sky: 0, drift: false }, true); H = hole(scene, renderer, { own: [G.root, root, F.root] }); N.open(); again = setInterval(() => { H.look(); N.again(); }, 700); G.root.visible = root.visible = true; F.stage('memory');
    scene.traverse((x) => { if (x.isLight) x.layers.enable(MIRROR); }); o.sky.layers.enable(MIRROR); town = o.folk()?.crowd?.root || null; R = race(); lay(); G.water.still(); Object.assign(MOOD, { cheer: 0, flag: 0, beat: 0.5, hold: 1, part: 0 }); cheer = 0; lookU = START; said = false;
    if (me) { const [u0, v] = uv(me.e, me.n), u = clamp(u0, LINE.u0 + 0.6, LINE.u1 - 0.6), w = edge(u), [e, n] = at(u, clamp(v, w + LINE.v0 + 0.45, w + LINE.v1 - 0.4)); me.e = e; me.n = n; me.v = 0; }
  }
  function leave() {
    if (!H) return; clearInterval(again); H.close(); N.close(); H = null; G.root.visible = root.visible = false; F.stage('off'); if (town) town.visible = true; town = null; o.sky.layers.disable(MIRROR); scene.traverse((x) => { if (x.isLight) x.layers.disable(MIRROR); }); env.set(kept, true); o.gaze(null); GAZE.f = 68; R = null;
  }
  /** Somebody went away in the middle of it, by the map or into a vehicle. */
  const stop = () => { only.set(false); leave(); post(false); sound.close(); X.open = 0; F.stage('off'); o.hint(''); state = 'done'; };

  function update(dt) {
    if (state === 'done') return; const me = o.player(), now = performance.now() / 1000; if (state === 'away') { left ||= !here(me); return; }
    if (!here(me)) { stop(); return; }
    t += dt; if (state === 'comes') {
      const u = t / T.comes; swim = ss(0, 0.75, u); gold = ss(0.1, 0.8, u) * 0.85; light = ss(0.62, 0.97, u); X.open = 0.35 * ss(0.3, 1, u); F.update(dt, camera); X.running = false; if (u >= 1.06) { enter(); state = 'memory'; t = 0; }
    } else if (state === 'memory') {
      light = 1 - ss(0.25, 2.6, t); swim = 0.05 + 0.95 * (1 - ss(0.6, 5, t)); gold = 0.85; X.open = near(X.open, 1, dt, 1.6); if (t > 3.4 && !said) { said = true; o.hint(M.says.opens, 9000); }
      MOOD.flag = near(MOOD.flag, t > T.waits - 3.4 && t < T.waits ? 1 : 0, dt, t < T.waits ? 5 : 11); MOOD.hold = near(MOOD.hold, t < T.waits + 0.05 ? 1 : 0, dt, 9);
      if (t >= T.waits) { if (!R.t) sound.whistle(); R.step(dt); if (R.over && !R.end) { R.end = t; o.hint(R.winner ? M.says.won_far : M.says.won_near, 6000); } }
      const run = R.t > 0 && !R.over, front = R.front; if (R.t > 0 && front < 58) MOOD.part = 1; const pass = run ? ss(105, 60, front) : 0; cheer = near(cheer, run ? 0.4 + 0.6 * pass : R.over ? 0.95 * (1 - ss(6, T.cheers, t - R.end)) : 0.16 * ss(T.waits - 6, T.waits - 1, t), dt, 1.8); MOOD.cheer = X.cheer = cheer; MOOD.beat = X.beat = near(X.beat, run ? 1 : R.over ? 0.75 : 0.4 + 0.35 * ss(8, T.waits, t), dt, 1); X.running = run;
      R.teams.forEach((q, i) => { put(i, q.u, q.v, dt, now); const out = Math.max(0, 15 - q.u); q.dry = out > 0 ? (q.dry || 0) + dt : 0; if (R.t > 0) G.water.run(i, q.dry ? 15 : q.u - 0.4, Math.max(q.v, 7), q.dry); });
      lookU = near(lookU, R.over ? 6 : front, dt, 5); [MOOD.e, MOOD.n] = at(lookU, 14.3); S.update(); F.update(dt, camera); if (town) town.visible = false;
      if (!run && !R.over) { if (t > 6) watch(dt, me, START - 3, 14.3, 46, 0.9); } else if (run) watch(dt, me, front - 1, 14.3, 44, 6); else if (t < R.end + 7) watch(dt, me, 6, 14.3, 48, 1.5); else { GAZE.k = 0; GAZE.f = near(GAZE.f, 68, dt, 0.8); }
      if (R.end && t > R.end + T.cheers) { state = 'goes'; t = 0; }
    } else if (state === 'goes') {
      const u = t / T.goes; if (H) { swim = 0.05 + 0.95 * ss(0, 0.8, u); light = ss(0.45, 0.97, u); X.open = 1 - 0.75 * ss(0, 1, u); cheer = near(cheer, 0.1, dt, 1); MOOD.cheer = X.cheer = cheer; R.teams.forEach((q, i) => put(i, q.u, 0, dt, now)); S.update(); F.update(dt, camera); if (town) town.visible = false; if (u >= 1.05) { leave(); t = 0; } }
      else { const w = t / 2.6; light = 1 - ss(0.1, 0.9, w); swim = 0.8 * (1 - ss(0.2, 1, w)); gold = 0.85 * (1 - ss(0.1, 1, w)); X.open = 0.25 * (1 - ss(0, 0.8, w)); if (w >= 1) { post(false); sound.close(); only.set(false); state = 'done'; return; } }
    }
    const q = flash.U; q.uT.value = now % 1000; q.uSwim.value = swim; q.uGold.value = gold; q.uLight.value = light; X.memory = state === 'memory'; sound.update(dt, X);
  }
  /** Everything that was made for this one memory. What the town wears too (paint, leaves, the skin of the people) stays. */
  function dispose() {
    for (const g of [G?.root, F?.root, root]) if (g) o.drop(g);
    sound.dispose(); flash?.dispose(); S?.dispose(); for (const q of teams || []) q.dispose(); hide?.dispose(); if (F) { F.dispose(); F.root.removeFromParent(); }
    if (G) { G.root.getObjectByName('kambala-matting')?.material.map.dispose(); G.dispose(); release(G.root); } release(root); MOVERS.length = 0;
  }
  return { update, dispose, stop: () => { if (state === 'away') left = true; else if (state !== 'done') stop(); }, /** For Obstacles.extra (src/game/play.js): what stands in the way here, in centimetres. */ wall: (e, n) => (F ? F.wall(e, n) : 0),
    /** Only walking and looking just now: no vehicle, no settings. */ get holds() { return only.on; }, get state() { return state; }, get t() { return t; }, get race() { return R; }, get parts() { return { G, F, S, H, teams, flash, sound, X, MOOD, N }; }, /** What moves here, for the picture that is smoothed over time (src/cinema.js). */ get movers() { return R ? MOVERS : NONE; }, /** For trying it out: jump to a second of the memory. */ skip(s = t) { if (state === 'memory') t = s; } };
}
