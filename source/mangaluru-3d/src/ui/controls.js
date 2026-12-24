// Touch and mouse as a source of driving and walking input. Knows nothing about the place, the camera or the vehicles.
//
// createControls({dom, layer, scheme, onChange, onTouch, onNote}) -> controls
//   controls.set({kind, speed, fov})   createUI's update() does this: what play.js is doing. speed in m/s, minus when going back
//   controls.read(dt) -> the same object each time, filled anew:
//     { x, y,        -1..1. On wheels x steers and y is the pedal. On foot x is a side step and y is forward, like the keys
//       run,         walking only: go at running speed
//       stop,        true until the vehicle stands still after Stop was pressed. Same meaning as Space
//       brake,       true while a finger rests on the brake (thumb stick way of driving)
//       look: { dx, dy },   radians to add to yaw and pitch this frame (dy up). Includes the turning while walking
//       zoom }       wheel distance this frame, in the browser's own deltaY pixels
//   controls.press('go' | 'stop' | 'gas' | 'slow' | 'brake', down)   what the on-screen buttons call. gas and slow are held: let go and the speed reached is kept;
//                            slow goes on into going backwards after standing still for a moment
//   controls.cancel()        forget every finger and stop moving. Called by itself on blur, hidden page and mode change
//   controls.setScheme('tap' | 'stick')
//
// How touch works, and why. The whole picture is the control, so thumbs can rest anywhere, upright or sideways:
//   a short tap              go that way at a steady speed; tap ahead again to go faster; tap to a side while moving to turn a little
//   hold still on a side     turn, or steer. Further out is stronger, and the finger can slide to change it
//   move straight away       look around. Another finger can do this while the first one steers
//   the Stop button          always in the same corner while moving. Nothing else stops you by surprise
// A finger is undecided until it has moved SLOP px (look) or rested HOLD ms (steer). So a look never sets you off, and a stray drag never steers.
const SLOP = 10, HOLD = 170, TAP = 350, SIDE = 0.24, /* m/s: easy = a first tap, fast = a second tap, top = the most the button can ask for. The vehicle itself decides how quickly it gets there (DRIVE in src/play.js). */ KINDS = { walk: { go: 1, easy: 1.45, fast: 4.2, top: 4.2 }, car: { go: 1, wheels: 1, easy: 6, fast: 11, top: 25 }, bus: { go: 1, wheels: 1, easy: 5, fast: 9, top: 20 }, auto: { go: 1, wheels: 1, easy: 6, fast: 10, top: 14 }, truck: { go: 1, wheels: 1, easy: 5, fast: 9, top: 20 }, ace: { go: 1, wheels: 1, easy: 6, fast: 10, top: 16 }, ape: { go: 1, wheels: 1, easy: 5.5, fast: 9, top: 13 }, bike: { go: 1, wheels: 1, easy: 6, fast: 11, top: 17 }, scooter: { go: 1, wheels: 1, easy: 6, fast: 10, top: 16 }, ride: {} }, JOG = 1.45;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (k, dt) => 1 - Math.exp(-k * dt);

/** Keep following a finger that leaves the element. It may already be gone. */
export const grab = (el, ev) => { try { el.setPointerCapture(ev.pointerId); } catch { /* lifted already */ } };

export function createControls({ dom, layer, scheme = 'tap', onChange, onTouch, onNote, veto }) {
  const F = { x: 0, y: 0, run: false, stop: false, brake: false, look: { dx: 0, dy: 0 }, zoom: 0 }, P = new Map(); let K = null, kind = null, speed = 0, fov = 68, gear = 0, cruise = 0, pedal = 0, rest = 0, halt = 0, back = false, brake = false, steer = 0, pulse = null, turn = 0, dx = 0, dy = 0, wheel = 0, stuck = 0, sig = '';
  const cue = { l: layer.querySelector('.u-cue.l'), r: layer.querySelector('.u-cue.r') }, stickEl = layer.querySelector('.u-stick'), knob = stickEl.firstElementChild, tapEl = layer.querySelector('.u-tapdot');
  const go = (g) => { gear = g; cruise = g === 2 ? K.fast : g ? K.easy : 0; }, keep = () => { if (pedal && K) { const v = K.wheels ? Math.abs(speed) : cruise, was = back; pedal = 0; back = false; if (!was && (K.wheels ? speed > 1 : v > 0.4)) { gear = 1; cruise = clamp(v, K.wheels ? 1.6 : 0.8, K.top); } else { gear = 0; halt = K.wheels && v > 0.1 ? 2 : 0; } } }, nx = (px) => (px / innerWidth - 0.5) * 2, role = (r) => [...P.values()].find((p) => p.role === r), moving = () => !!gear || pedal > 0 || Math.abs(speed) > 0.35 || back;
  const tell = () => { const s = [kind, scheme, gear, moving(), halt > 0, back, Math.abs(speed) < 0.5].join(); if (s !== sig) { sig = s; onChange?.(api.state); } };
  function drop() { for (const p of P.values()) clearTimeout(p.timer); P.clear(); steer = 0; pulse = null; turn = 0; dx = dy = wheel = 0; pedal = 0; back = brake = false; stickEl.classList.remove('on'); }
  function tap(px) {
    if (!K?.go || scheme !== 'tap') return; const s = nx(px), side = Math.abs(s) > 0.3; halt = 0; stuck = 0; if (K.wheels) { if (side) pulse = { x: Math.sign(s) * 0.7, t: gear ? 0.45 : 0.3 }; if (!gear) go(1); else if (!side && cruise < K.fast) go(2); }
    else { const half = Math.atan(Math.tan(fov * Math.PI / 360) * innerWidth / innerHeight); if (gear ? side : Math.abs(s) > 0.12) turn += clamp(Math.atan(Math.tan(half) * s) * (innerWidth < innerHeight ? 1.7 : 1.1), -0.9, 0.9); if (!gear) go(1); else if (!side && cruise < K.fast) go(2); } tell();
  }
  const ripple = (px, py) => { tapEl.style.left = px + 'px'; tapEl.style.top = py + 'px'; tapEl.classList.remove('go'); void tapEl.offsetWidth; tapEl.classList.add('go'); };
  dom.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'mouse') onTouch?.(true); if (!K || ev.button > 0) return; grab(dom, ev); const p = { x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, t: performance.now(), k: ev.pointerType === 'mouse' ? 0.0034 : 0.005, role: 'wait' }; P.set(ev.pointerId, p);
    if (ev.pointerType === 'mouse' || !K.go || veto?.(ev)) p.role = 'look'; else if (scheme === 'stick') { if (ev.clientX < innerWidth * 0.46 && !role('stick')) { p.role = 'stick'; p.a = p.b = 0; stickEl.style.left = p.x0 + 'px'; stickEl.style.top = p.y0 + 'px'; knob.style.transform = ''; stickEl.classList.add('on'); } else p.role = 'look'; }
    else p.timer = setTimeout(() => { if (p.role === 'wait') p.role = Math.abs(nx(p.x)) > SIDE && !role('steer') ? 'steer' : 'rest'; }, HOLD);
  });
  dom.addEventListener('pointermove', (ev) => {
    const p = P.get(ev.pointerId); if (!p) return; const far = Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0); if ((p.role === 'wait' || p.role === 'rest') && far > SLOP) { p.role = 'look'; p.x = ev.clientX; p.y = ev.clientY; }
    if (p.role === 'look') { dx += (ev.clientX - p.x) * p.k; dy -= (ev.clientY - p.y) * p.k; } else if (p.role === 'stick') { let a = (ev.clientX - p.x0) / 54, b = (p.y0 - ev.clientY) / 54; const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } p.a = Math.abs(a) < 0.12 ? 0 : a; p.b = Math.abs(b) < 0.12 ? 0 : b; p.full = l > 1.25; knob.style.transform = `translate(${a * 40}px,${-b * 40}px)`; } if (far > SLOP) p.moved = true; p.x = ev.clientX; p.y = ev.clientY;
  });
  const end = (ev, ok) => { const p = P.get(ev.pointerId); if (!p) return; clearTimeout(p.timer); P.delete(ev.pointerId); if (p.role === 'stick') stickEl.classList.remove('on'); if (ok && !p.moved && /wait|rest|steer/.test(p.role) && performance.now() - p.t < TAP) { ripple(p.x, p.y); tap(p.x); } };
  dom.addEventListener('pointerup', (ev) => end(ev, true)); dom.addEventListener('pointercancel', (ev) => end(ev, false)); dom.addEventListener('contextmenu', (ev) => K && ev.preventDefault());
  dom.addEventListener('wheel', (ev) => { if (!K) return; ev.preventDefault(); wheel += ev.deltaY; }, { passive: false });
  addEventListener('blur', () => api.cancel()); document.addEventListener('visibilitychange', () => document.hidden && api.cancel());
  // a key takes over from the steady speed at once
  addEventListener('keydown', (ev) => { if (gear && /^(Key[WASD]|Arrow|Space)/.test(ev.code) && !/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) { gear = 0; tell(); } });

  const api = {
    get state() { return { kind, scheme, gear, pedal, cruise, moving: moving(), halting: halt > 0, back, canGo: !!K?.go, wheels: !!K?.wheels, still: Math.abs(speed) < 0.5 }; }, get scheme() { return scheme; },
    setScheme(s) { drop(); gear = 0; scheme = s; tell(); },
    set(s) { if (s.kind !== undefined && s.kind !== kind) { api.cancel(); kind = s.kind; K = KINDS[kind] || null; } if (s.speed !== undefined) speed = s.speed; if (s.fov) fov = s.fov; },
    press(b, down = true) { if (!K) return; if (b === 'go' && down) { halt = 0; stuck = 0; if (!gear) go(1); } if (b === 'gas' || b === 'slow') { if (down) { halt = 0; stuck = 0; rest = 0; pedal = b === 'gas' ? 1 : -1; } else keep(); } if (b === 'stop' && down) { gear = 0; pedal = 0; pulse = null; turn = 0; halt = K.wheels ? 5 : 0; } if (b === 'brake') brake = down; tell(); },
    cancel() { drop(); gear = 0; halt = 0; tell(); },
    read(dt) {
      const s = role('steer'), j = role('stick'); let want = 0; if (s) { const v = nx(s.x); want = Math.sign(v) * (Math.abs(v) < 0.08 ? 0 : clamp(0.3 + (Math.abs(v) - SIDE) / 0.5 * 0.7, 0.2, 1)); } else if (pulse) { want = pulse.x; if ((pulse.t -= dt) <= 0) pulse = null; }
      steer += (want - steer) * damp(want ? 9 : 14, dt); if (Math.abs(steer) < 0.004) steer = 0; F.x = F.y = 0; F.run = F.stop = false; F.brake = brake; F.look.dx = dx; F.look.dy = dy; F.zoom = wheel; dx = dy = wheel = 0;
      if (K?.go) {
        if (K.wheels) { F.x = steer; if (halt > 0) { F.stop = true; halt -= dt; if (Math.abs(speed) < 0.12) halt = 0; } else if (pedal > 0) F.y = 1; else if (pedal < 0) { if (speed > 0.3 && !back) F.y = -0.75; else if ((rest += dt) > 0.35) { back = true; F.y = -0.8; } else F.stop = true; } else if (gear) { const v = cruise * (1 - 0.42 * Math.abs(steer)); F.y = speed > v + 2.5 ? -0.35 : clamp((v - speed) * 0.7, 0, 1); if (Math.abs(speed) < 0.2) { stuck += dt; if (stuck > 4) { gear = 0; stuck = 0; onNote?.('Something is in the way. Go back a little, or turn.'); } } else stuck = 0; } }
        else { F.look.dx += steer * 1.55 * dt; const t = turn * damp(6, dt); turn -= t; F.look.dx += t; if (pedal > 0) cruise = clamp((cruise || K.easy) + 2.4 * dt, K.easy, K.top); else if (pedal < 0) { cruise = Math.max(0, cruise - 3.6 * dt); if (!cruise && (rest += dt) > 0.35) back = true; } if (back) F.y = -0.6; else if ((gear || pedal) && cruise > 0) { F.run = cruise > JOG; F.y = cruise / (F.run ? K.top : JOG); } }
        if (j) { F.x = j.a; F.y = j.b; F.run = !K.wheels && j.full && j.b > 0.5; } if (brake) F.stop = K.wheels || F.stop;
      }
      cue.l.style.opacity = Math.max(0, -steer) * 0.9; cue.r.style.opacity = Math.max(0, steer) * 0.9; tell(); return F;
    },
    help() { if (!K) return ''; if (!K.go) return 'Drag to look around'; if (scheme === 'stick') return K.wheels ? 'Left thumb drives, right thumb looks' : 'Left thumb walks, right thumb looks'; return K.wheels ? 'Tap the road to go. Hold a side to steer. Drag to look.' : 'Tap the road to walk. Hold a side to turn. Drag to look.'; },
  };
  return api;
}
