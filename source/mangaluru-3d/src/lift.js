// A lift that runs. What it does (floors, doors, speed) comes from its record (src/ways.js), what it looks like from the place that draws it; this file only moves the two.
// It is a moving part for src/storeys.js: floor() says where its floor is, hit() whether its walls and doors stand in the way, step() lets time pass.
import * as THREE from 'three';

const near = (x, z, [x0, z0, x1, z1], r) => { const u = x1 - x0, v = z1 - z0, k = Math.max(0, Math.min(1, ((x - x0) * u + (z - z0) * v) / (u * u + v * v || 1))); return Math.hypot(x0 + u * k - x, z0 + v * k - z) < r; };
export class Lift {
  /** way: record of kind 'lift'. frame: Matrix4 of its own axes (x along the doors, y up, -z behind them, y 0 at height 0 of the stops). cabin: Object3D built at stop `rest`. leaves: { floor: [left, right] } Object3Ds of the landing doors, inner: the same two in the cabin. show(): draws figures and lights again. */
  constructor(way, { frame, cabin, leaves, inner, show = () => {} }) {
    Object.assign(this, { way, cabin, leaves, inner, show }); this.back = frame.clone().invert(); this.rest = way.stops.find((s) => s.floor === way.rest); this.y = this.rest.y; this.v = 0; this.at = this.rest; this.dir = 0; this.k = 0; this.state = 'shut'; this.wait = 0; this.calls = new Set(); this.side = new THREE.Vector3(1, 0, 0).transformDirection(frame); this.p = new THREE.Vector3(); this.rider = null; this.leafWide = (way.door.x[1] - way.door.x[0]) / 2; this.apply();
  }
  local(e, n, y) { return this.p.set(e, y, -n).applyMatrix4(this.back); }
  /** Is somebody with feet at y in the cabin? */
  holds(e, n, y) { const p = this.local(e, n, y), { x, d, h } = this.way.cabin; return p.x > x[0] && p.x < x[1] && -p.z > d[0] && -p.z < d[1] && p.y > this.y - 0.6 && p.y < this.y + h; }
  /** The stop somebody stands before, or null. */
  before(e, n, y) { const p = this.local(e, n, y), { x, d } = this.way.door; return Math.abs(p.x - (x[0] + x[1]) / 2) < 1.3 && -p.z < d && -p.z > d - 2.6 ? this.way.stops.find((s) => Math.abs(s.y - p.y) < 0.6) || null : null; }
  /** Height of its floor under a point, or null. */
  floor(e, n) { const p = this.local(e, n, 0), { x, sill, d } = this.way.cabin; return p.x > x[0] - 0.05 && p.x < x[1] + 0.05 && -p.z >= sill && -p.z < d[1] + 0.05 ? this.y - this.back.elements[13] : null; }
  hit(e, n, y, r) {
    const p = this.local(e, n, y), { x, d, h, sill } = this.way.cabin, D = this.way.door, w = this.leafWide, go = this.k * w * 0.98, X = p.x, Z = -p.z, pair = (z) => [[D.x[0] - go, z, D.x[0] + w - go, z], [D.x[0] + w + go, z, D.x[1] + go, z]]; if (X < x[0] - 1 || X > x[1] + 1 || Z < D.d - 1 || Z > d[1] + 1) return false;
    if (p.y > this.y && p.y < this.y + h) { if ([[x[0], sill, x[0], d[1]], [x[1], sill, x[1], d[1]], [x[0], d[1], x[1], d[1]], [x[0], d[0], D.x[0], d[0]], [D.x[1], d[0], x[1], d[0]]].some((s) => near(X, Z, s, r))) return true; if (this.k < 1 && pair(sill + 0.02).some((s) => near(X, Z, s, r))) return true; }
    for (const s of this.way.stops) if (p.y > s.y && p.y < s.y + D.h && (s !== this.at || this.k < 1)) { const g = s === this.at ? pair(D.d) : [[D.x[0], D.d, D.x[1], D.d]]; if (g.some((q) => near(X, Z, q, r))) return true; } return false;
  }
  /** Somebody presses a button: a floor ('f2'), or 'open' and 'close' inside. */
  press(floor) {
    if (floor === 'open') { if (this.state !== 'runs') this.state = 'opens'; return true; } if (floor === 'close') { if (this.state === 'open') this.wait = 0; return true; }
    const s = this.way.stops.find((q) => q.floor === floor); if (!s) return false; if (s === this.at && this.state !== 'runs') this.state = 'opens'; else { this.calls.add(s); if (this.state === 'open') this.wait = Math.min(this.wait, 0.8); } this.show(this); return true;
  }
  next() { const L = [...this.calls]; if (!L.length) return null; const by = (q) => q.sort((a, b) => Math.abs(a.y - this.y) - Math.abs(b.y - this.y))[0], on = this.dir ? L.filter((s) => (s.y - this.y) * this.dir > 0) : []; return by(on.length ? on : L); }
  /** who: { e, n, y } of the walker, so that the doors do not close on somebody. */
  step(dt, who = null) {
    dt = Math.min(dt, 0.1); const D = this.way.door, was = this.state, floor = this.at; let moved = false;
    if (this.state === 'opens') { this.k = Math.min(1, this.k + dt / D.seconds); moved = true; if (this.k >= 1) { this.state = 'open'; this.wait = this.way.hold; } }
    else if (this.state === 'open') { const p = who && this.local(who.e, who.n, who.y), way = p && Math.abs(p.y - this.y) < 0.8 && p.x > D.x[0] - 0.3 && p.x < D.x[1] + 0.3 && -p.z > D.d - 0.45 && -p.z < D.d + 0.5; if (way) this.wait = Math.max(this.wait, 1.2); if ((this.wait -= dt) <= 0) this.state = 'shuts'; }
    else if (this.state === 'shuts') { this.k = Math.max(0, this.k - dt / D.seconds); moved = true; if (this.k <= 0) this.state = 'shut'; }
    else if (this.state === 'shut') { const s = this.next(); if (s) { this.goal = s; this.dir = Math.sign(s.y - this.y); this.state = 'runs'; } else this.dir = 0; }
    if (this.state === 'runs') { const a = this.way.gain, s = this.next() || this.goal; if ((s.y - this.y) * this.dir > this.v * this.v / (2 * a) + 0.05) this.goal = s; /* a call on the way, if there is room to stop */ const left = (this.goal.y - this.y) * this.dir; this.v = Math.max(0.04, Math.min(this.way.speed, this.v + a * dt, Math.sqrt(2 * a * Math.max(0, left)))); const go = Math.min(left, this.v * dt); this.y += go * this.dir; moved = true; for (const q of this.way.stops) if (Math.abs(q.y - this.y) < 1.8) this.at = q; if (left - go < 0.002) { this.y = this.goal.y; this.v = 0; this.at = this.goal; this.calls.delete(this.goal); this.state = 'opens'; } }
    if (moved) this.apply(); if (was !== this.state || floor !== this.at) this.show(this);
  }
  apply() { const up = this.y - this.rest.y, go = this.k * this.leafWide * 0.98, put = (L, k, y) => L.forEach((o, i) => { o.position.copy(this.side).multiplyScalar((i ? 1 : -1) * k); o.position.y += y; o.updateMatrixWorld(true); }); this.cabin.position.y = up; this.cabin.updateMatrixWorld(true); put(this.inner, go, up); for (const f in this.leaves) put(this.leaves[f], f === this.at.floor && this.state !== 'runs' ? go : 0, 0); }
}
/** Buttons at the foot of the page while somebody stands before the lift or in it, and the keys that go with them. me(): { e, n, y } or null. */
export function liftButtons(lift, me) {
  const el = document.createElement('div'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Lift'); el.id = 'lift-ask'; el.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);display:none;gap:22px;align-items:center;z-index:5;font:500 17px Poppins,sans-serif;color:hsla(40,30%,97%,1);text-shadow:0 1px 4px hsla(0,0%,0%,.9)'; document.body.append(el); let shown = '';
  const word = { open: 'Open', close: 'Close' }, rows = () => [...lift.way.stops.map((s) => [s.button, s.floor]), ['open', 'open'], ['close', 'close']]; const draw = () => {
    const p = me(), inside = p && lift.holds(p.e, p.n, p.y), stop = p && !inside && lift.before(p.e, p.n, p.y), key = inside ? `in ${[...lift.calls].map((s) => s.floor)} ${lift.at.floor}` : stop ? `at ${stop.floor} ${lift.calls.has(stop)} ${lift.at === stop && lift.state}` : ''; if (key === shown) return; shown = key; const had = el.contains(document.activeElement) && document.activeElement.dataset.f; el.style.display = key ? 'flex' : 'none'; if (!key) return;
    const B = inside ? rows() : [[lift.at === stop && lift.state !== 'runs' ? (lift.state === 'open' ? 'The lift is here' : 'Open the lift (E)') : lift.calls.has(stop) ? 'The lift is coming' : 'Call the lift (E)', stop.floor]]; el.replaceChildren(...B.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.f = f; b.textContent = word[t] || t; const s = lift.way.stops.find((q) => q.floor === f), on = inside && s && lift.calls.has(s); if (inside && s) { b.setAttribute('aria-label', `Go to ${t === 'G' ? 'the ground floor' : t === 'B' ? 'the basement' : `floor ${t}`}`); b.setAttribute('aria-pressed', !!on); } b.style.cssText = `border:0;background:none;padding:10px 8px;min-width:32px;min-height:44px;cursor:pointer;font:inherit;text-shadow:inherit;color:${on ? 'hsla(6,95%,66%,1)' : s === lift.at && inside ? 'hsla(38,92%,66%,1)' : 'inherit'}`; b.onclick = () => { lift.press(f); b.blur(); draw(); }; return b; })); if (had) el.querySelector(`[data-f="${had}"]`)?.focus();
  };
  setInterval(draw, 120);
  addEventListener('keydown', (ev) => { if (ev.metaKey || ev.ctrlKey || /INPUT|TEXTAREA/.test(ev.target.tagName)) return; const p = me(); if (!p) return; const inside = lift.holds(p.e, p.n, p.y), stop = !inside && lift.before(p.e, p.n, p.y), k = ev.key.toUpperCase(), s = inside && lift.way.stops.find((q) => q.button === k); if (s) lift.press(s.floor); else if (k === 'E' && (inside || stop)) lift.press(inside ? 'open' : stop.floor); else if (!inside || !/^\d$/.test(k)) return; ev.stopImmediatePropagation(); draw(); }, true);
}
