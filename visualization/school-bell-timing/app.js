// The school bell page. Every number shown comes from bell.js, live, so words and curves cannot disagree.
import { ASSUMED, FROM, TO, morning, mornings } from './bell.js';

window.MangaloreDataUI.bindThemeToggle(document.getElementById('theme-toggle'));
const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, DAYS = 60;
const clock = (m) => `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const about = (n) => (n >= 12.5 ? Math.round(n / 5) * 5 : Math.max(1, Math.round(n))); // a guess is never shown to the last vehicle
const NS = 'http://www.w3.org/2000/svg', el = (tag, at, up, text) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); if (text !== undefined) n.textContent = text; up?.append(n); return n; };
const colour = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('var(--hue-primary)', getComputedStyle(document.documentElement).getPropertyValue('--hue-primary').trim());
let C = {}; const paint = () => { for (const k of ['ink', 'muted', 'faint', 'grid', 'bell', 'jam', 'other', 'road', 'road-line', 'path', 'yard', 'leaf', 'tile']) C[k] = colour(`--${k}`); };
paint();
const redraw = []; new MutationObserver(() => { paint(); redraw.forEach((f) => f()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A canvas that keeps its size and sharpness; returns its context and its size in CSS pixels. */
const fit = (cv) => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
const seen = (node, enter, leave) => new IntersectionObserver(([e]) => (e.isIntersecting ? enter() : leave?.()), { threshold: 0.25 }).observe(node);
const round = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

// ---- 1. The pile of arrivals: the model's own guess of when they come, on this side of the road.
{
  const cv = $('heap'), A = ASSUMED, M0 = 445, M1 = 482, r = random(11), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185 * r());
  const dots = [], at = () => 480 - Math.max(0.5, A.early + A.spread * gauss());
  for (let i = Math.round(A.school * A.same_side); i--;) dots.push({ m: at(), own: true }); for (let i = Math.round(A.others / 2); i--;) dots.push({ m: at(), own: false });
  dots.sort((a, b) => a.m - b.m); const pile = {}; for (const d of dots) { d.b = Math.max(M0, Math.floor(d.m)); d.k = pile[d.b] = (pile[d.b] || 0) + 1; }
  const top = Math.max(...Object.values(pile)); let best = 0, from = 0; for (let m = M0; m < 480; m++) { let n = 0; for (let j = 0; j < 10; j++) n += pile[m + j] || 0; if (n > best) { best = n; from = m; } }
  const draw = (now) => {
    const [x, w, h] = fit(cv), B = h - 26, X = (m) => 12 + ((m - M0) / (M1 - M0)) * (w - 24), col = X(1) - X(0), step = Math.min((B - 14) / top, col), R = Math.max(1.6, Math.min(col, step) * 0.42);
    x.font = '700 13px Nunito, sans-serif'; x.textAlign = 'center'; x.fillStyle = C.muted; for (const m of [450, 460, 470, 480]) x.fillText(clock(m), X(m), h - 5);
    x.strokeStyle = C.grid; x.lineWidth = 1; x.beginPath(); x.moveTo(4, B + 0.5); x.lineTo(w - 4, B + 0.5); x.stroke();
    x.strokeStyle = x.fillStyle = C.bell; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(480), 16); x.lineTo(X(480), B); x.stroke(); x.beginPath(); x.arc(X(480), 10, 5.5, 0, 7); x.fill();
    for (const d of dots) { if (d.m > now) break; const y1 = B - (d.k - 0.5) * step, u = Math.min(1, (now - d.m) / 1.6), y = u < 1 ? 8 + (y1 - 8) * u * u : y1; x.fillStyle = d.own ? C.bell : C.other; x.beginPath(); x.arc(X(d.b + 0.5), y, R, 0, 7); x.fill(); }
    $('heap-clock').textContent = clock(Math.min(480, Math.max(M0, Math.floor(now))));
  };
  $('heap-say').textContent = `${dots.length} vehicles in our guess, and ${best} of them, ${Math.round((best / dots.length) * 10)} in every 10, come in the ten minutes from ${clock(from)}.`;
  let now = still ? 490 : M0, raf = 0, last = 0, on = false;
  const loop = (t) => { if (!on) return; now += Math.min(80, t - (last || t)) / 1000 * 6; last = t; draw(now); if (now < 483) raf = requestAnimationFrame(loop); else on = false; };
  const play = () => { cancelAnimationFrame(raf); if (still) return draw(490); if (now >= 483) now = M0; last = 0; on = true; raf = requestAnimationFrame(loop); };
  $('heap-again').onclick = () => { now = M0; play(); }; if (still) $('heap-again').hidden = true;
  let begun = false; seen(cv, () => { if (!begun || now < 483) { begun = true; play(); } }, () => { on = false; }); new ResizeObserver(() => draw(now)).observe(cv); redraw.push(() => draw(now)); draw(now);
}

// ---- 2. The road from above. Vehicles keep their distance, stop at a free place, or stand in the lane when there is none.
{
  const cv = $('road'), A = ASSUMED, KIND = { car: [4, 1.75], auto: [2.7, 1.4], bike: [1.9, 0.75], van: [5.6, 2] }, SPEED = 4;
  const YARD = 4.6, PATH = 2.4, BAY = 2.4, LANE = 3.3, H = YARD + PATH + BAY + 2 * LANE + 1.5, yBay = YARD + PATH + BAY / 2 + 0.1, yLane = [YARD + PATH + BAY + LANE / 2, YARD + PATH + BAY + LANE * 1.5];
  const V0 = 7.5, GAP = 1.4, HEAD = 2.1; let S = 8, L = 130, gate = 90, bays = [], cars = [], t = 0, mode = 'bell', r = random(5), queue = [0, 0], id = 0, paused = false, on = false;
  // what comes in a minute: the guesses at five to eight and on a road without schools at seven
  const flow = () => { const peak = 0.0798 * (5 / A.spread); return mode === 'bell' ? { pass: (A.traffic * morning(470)) / 60 + (A.others / 2) * peak, stop: A.school * A.same_side * peak } : { pass: (A.traffic * morning(430)) / 60, stop: 1.5 }; };
  const size = () => { const w = cv.clientWidth; S = Math.max(5.6, Math.min(9, w / 118)); cv.style.height = `${Math.round(H * S)}px`; L = w / S; gate = L * (L > 90 ? 0.74 : 0.8); const n = A.kerb; bays = Array.from({ length: n }, (_, i) => gate - i * 5.9); };
  const pick = (list) => { let q = r(); for (const [k, p] of list) { if ((q -= p) < 0) return k; } return list[0][0]; };
  const spawn = (stop) => { const kind = stop ? pick([['car', 0.45], ['auto', 0.3], ['bike', 0.17], ['van', 0.08]]) : pick([['bike', 0.38], ['car', 0.34], ['auto', 0.2], ['van', 0.08]]), lane = stop || r() < 0.4 ? 0 : 1; cars.push({ id: id++, kind, len: KIND[kind][0], wid: KIND[kind][1], x: -6, y: yLane[lane], lane, v: V0 * 0.8, stop, state: 'go', bay: null, left: A.stand[0] + r() * (A.stand[1] - A.stand[0]), kind_heart: r() < 0.5 }); };
  const room = (lane) => { let m = 1e9; for (const c of cars) if (c.lane === lane && c.state !== 'bay') m = Math.min(m, c.x - c.len / 2); return m; };
  const step = (dt) => {
    t += dt; const f = flow(); for (const [k, n] of [[0, f.stop], [1, f.pass]]) if (r() < (n * dt) / 60) queue[k]++;
    if (queue[0] && room(0) > 2) { spawn(true); queue[0]--; } if (queue[1] && (room(0) > 3 && room(1) > 3)) { spawn(false); queue[1]--; } else if (queue[1] && room(1) > 2) { spawn(false); cars[cars.length - 1].lane = 1; cars[cars.length - 1].y = yLane[1]; queue[1]--; }
    const road = cars.filter((c) => c.state !== 'bay').sort((a, b) => b.x - a.x), taken = new Set(cars.map((c) => c.bay).filter((b) => b !== null));
    for (const c of cars) {
      if (c.state === 'bay') { c.v = 0; c.left -= dt; if (c.left <= 0 && !road.some((o) => o.lane === 0 && o.x > c.x - 8 - o.v && o.x < c.x + 8)) { c.state = 'out'; c.lane = 0; c.bay = null; c.stop = false; } continue; }
      if (c.state === 'stand') { c.v = 0; c.left -= dt; if (c.left <= 0) { c.state = 'go'; c.stop = false; } continue; }
      let lead = null; for (const o of road) { if (o === c || o.x <= c.x) continue; const cuts = o.want && o.lane !== c.lane && c.lane === 1 && c.kind_heart && o.x - c.x < 9 && o.x - c.x > 1; if ((o.lane === c.lane || cuts) && (!lead || o.x < lead.x)) lead = o; }
      let goal = 1e9;
      if (c.stop) { // look for the free place furthest ahead; without one, stand in the lane near the gate
        const free = bays.map((b, i) => [b, i]).filter(([b, i]) => !taken.has(i) && b > c.x + 3 && b - c.x < 45); if (c.bay === null && free.length) { c.bay = free[0][1]; taken.add(c.bay); }
        goal = c.bay !== null ? bays[c.bay] : gate; if (c.bay !== null && lead && lead.x > goal + 2) lead = null;
        if (c.bay !== null && lead && lead.state === 'stand' && goal - c.x < 9) lead = null; // slips in behind the one that stands
      }
      let a = 1.8 * (1 - (c.v / V0) ** 4); const brake = (gap, dv) => { const want = GAP + Math.max(0, c.v * HEAD * 0.75 + (c.v * dv) / 4); a = Math.min(a, 1.8 * (1 - (c.v / V0) ** 4 - (want / Math.max(0.15, gap)) ** 2)); };
      if (lead) brake(lead.x - lead.len / 2 - c.x - c.len / 2, c.v - lead.v); if (goal < 1e8) brake(goal - c.x + GAP, c.v);
      c.v = Math.max(0, c.v + Math.max(-7, a) * dt); c.x += c.v * dt;
      if (c.stop && c.bay !== null && goal - c.x < 1.1 && c.v < 1.6) { c.state = 'bay'; c.x += (goal - c.x) * 0.5; c.v = 0; }
      else if (c.stop && c.bay === null && c.x > gate - bays.length * 5.9 - 2 && c.v < 0.4 && lead && lead.state === 'stand' || c.stop && c.bay === null && gate - c.x < 1.2) { c.state = 'stand'; c.v = 0; }
      // a lane that does not move: go round it when the other lane has room
      c.want = !c.stop && c.lane === 0 && c.x < gate + 4 && lead && lead.lane === 0 && lead.v < 2.5 && lead.x - c.x < 24;
      if (c.want && !road.some((o) => o !== c && o.lane === 1 && o.x + o.len / 2 > c.x - c.len / 2 - 1.2 - o.v * 0.9 && o.x - o.len / 2 < c.x + c.len / 2 + 1.2)) { c.lane = 1; c.want = false; }
      if (c.state === 'out' && Math.abs(c.y - yLane[0]) < 0.3) c.state = 'go';
    }
    for (const c of cars) { const goal = c.state === 'bay' || (c.bay !== null && bays[c.bay] - c.x < 8) ? yBay - (BAY - c.wid) * 0.1 : yLane[c.lane], d = goal - c.y, most = Math.max(c.state === 'bay' ? 1 : 0, c.v * 0.42) * dt; const was = c.y; c.y += Math.max(-most, Math.min(most, d)); c.turn = (c.turn || 0) * 0.85 + 0.15 * Math.atan2((c.y - was) / dt, Math.max(2.4, c.v)); }
    cars = cars.filter((c) => c.x < L + 8);
  };
  const tell = () => { const n = (f) => cars.filter(f).length, kerb = n((c) => c.state === 'bay'), out = n((c) => c.state === 'stand'), wait = n((c) => c.state !== 'bay' && c.state !== 'stand' && c.v < 1.2 && c.x < gate + 2) + queue[0] + queue[1]; $('r-kerb').textContent = kerb; $('r-road').textContent = out; $('r-wait').textContent = wait; $('r-lanes').textContent = out ? 1 : 2; };
  const draw = () => {
    const [x, w] = fit(cv), k = S, y0 = YARD * k, y1 = (YARD + PATH) * k, y2 = (YARD + PATH + BAY) * k, y3 = y2 + 2 * LANE * k;
    x.fillStyle = C.yard; x.fillRect(0, 0, w, y0); x.fillStyle = C.path; x.fillRect(0, y0, w, PATH * k); x.fillStyle = C.road; x.fillRect(0, y1, w, y3 - y1 + 0.5);
    x.fillStyle = C.path; x.fillRect(0, y3, w, 1.5 * k); x.fillStyle = C.faint; for (let i = 0; i * 1.6 < L; i += 2) x.fillRect(i * 1.6 * k, y3 + 0.45 * k, 1.6 * k, 0.45 * k); // the kerb blocks in the middle of the road
    // the wall with its gate, trees on the footpath
    x.fillStyle = C.faint; x.fillRect(0, y0 - 0.35 * k, (gate - 3.4) * k, 0.35 * k); x.fillRect((gate + 3.4) * k, y0 - 0.35 * k, w, 0.35 * k); x.fillStyle = C.path; x.fillRect((gate - 3.4) * k, 0, 6.8 * k, y0 + 1);
    x.fillStyle = C.ink; x.font = `800 ${Math.max(12.5, 1.6 * k)}px Nunito, sans-serif`; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('School gate', gate * k, (YARD / 2) * k);
    for (let i = 0; i < L / 17; i++) { const X = 7 + i * 17; if (Math.abs(X - gate) < 7) continue; x.fillStyle = C.leaf; for (const [a, b, q] of [[0, 0, 1.7], [1, 0.6, 1.25], [-0.9, 0.7, 1.2]]) { x.beginPath(); x.arc((X + a) * k, (YARD - 0.9 + b) * k, q * k, 0, 7); x.fill(); } }
    x.strokeStyle = C['road-line']; x.lineWidth = 0.16 * k; x.setLineDash([2.4 * k, 2.6 * k]); x.beginPath(); x.moveTo(0, y2 + LANE * k); x.lineTo(w, y2 + LANE * k); x.stroke(); x.setLineDash([]);
    for (const b of bays) { round(x, (b - 2.75) * k, y1 + 0.25 * k, 5.5 * k, (BAY - 0.35) * k, 0.4 * k); x.stroke(); }
    for (const c of cars) { x.save(); x.translate(c.x * k, c.y * k); x.rotate(Math.max(-0.5, Math.min(0.5, c.turn || 0))); const l = c.len * k, b = c.wid * k; x.fillStyle = c.state === 'stand' ? C.jam : c.stop || c.state === 'bay' ? C.bell : C.other; round(x, -l / 2, -b / 2, l, b, c.kind === 'bike' ? b / 2 : Math.min(b * 0.32, 5)); x.fill(); if (c.kind !== 'bike') { x.fillStyle = C.tile; x.globalAlpha = 0.55; round(x, l * (c.kind === 'van' ? 0.24 : 0.08), -b * 0.36, l * 0.16, b * 0.72, 1.5); x.fill(); } x.restore(); }
  };
  const warm = (sec) => { for (let i = 0; i < sec * 20; i++) step(0.05); };
  const start = (m) => { mode = m; r = random(m === 'bell' ? 7 : 3); cars = []; queue = [0, 0]; warm(m === 'bell' ? 45 : 40); for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === m); if (still) warm(35); draw(); tell(); };
  let last = 0, slow = 0; const loop = (now) => { if (!on || paused) return; const dt = Math.min(60, now - (last || now)) / 1000 * SPEED; last = now; for (let u = dt; u > 1e-4; u -= 0.05) step(Math.min(0.05, u)); if (mode === 'bell' && queue[0] + queue[1] > 60) queue = queue.map((q) => Math.round(q / 2)); draw(); if (now - slow > 260) { slow = now; tell(); } requestAnimationFrame(loop); };
  const go = () => { last = 0; if (!still && !paused) requestAnimationFrame(loop); };
  for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => start(b.dataset.mode);
  const btn = $('road-pause'); if (still) btn.hidden = true; btn.onclick = () => { paused = !paused; btn.querySelector('i').className = `fa-solid fa-${paused ? 'play' : 'pause'}`; btn.querySelector('span').textContent = paused ? 'Play' : 'Pause'; go(); };
  size(); start('bell'); let was = cv.clientWidth; new ResizeObserver(() => { if (cv.clientWidth === was) return; was = cv.clientWidth; size(); start(mode); }).observe(cv); redraw.push(draw);
  seen(cv, () => { if (!on) { on = true; go(); } }, () => { on = false; });
}

// ---- 3. Try it.
{
  const state = { bell: 450, halves: false, school: ASSUMED.school, traffic: ASSUMED.traffic, kerb: ASSUMED.kerb }, T0 = 405, T1 = TO, svg = $('curve'), slider = $('bell'); let R = null, shown = null, raf = 0;
  const name = () => (state.halves ? `Two halves, ${clock(state.bell - 20)} and ${clock(state.bell + 20)}` : `This school at ${clock(state.bell)}`);
  const X = (m) => 34 + ((m - T0) / (T1 - T0)) * (svg.clientWidth - 40);
  const work = () => { const g = { school: state.school, traffic: state.traffic, kerb: state.kerb }, bells = state.halves ? [[state.bell - 20, 0.5], [state.bell + 20, 0.5]] : [[state.bell, 1]]; const base = mornings([[480, 1]], g, DAYS); R = { base, mine: state.bell === 480 && !state.halves ? base : mornings(bells, g, DAYS), max: 0 }; R.max = Math.max(50, ...base.waiting, ...R.mine.waiting) * 1.12; };
  const curve = () => {
    const W = svg.clientWidth, H = svg.clientHeight, B = H - 22, Y = (v) => B - (v / shown.max) * (B - 26); svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!W) return;
    const step = [10, 20, 50, 100, 200, 500].find((s) => shown.max / s <= 4.5) || 1000; const F = { 'font-family': 'Nunito', 'font-size': 13, 'font-weight': 700 };
    for (let v = 0; v < shown.max; v += step) { el('line', { x1: 34, x2: W - 4, y1: Y(v), y2: Y(v), stroke: C.grid }, svg); el('text', { ...F, x: 26, y: Y(v) + 4, fill: C.muted, 'text-anchor': 'end' }, svg, v); }
    for (const m of W < 520 ? [420, 480, 540] : [420, 450, 480, 510, 540]) el('text', { ...F, x: X(m), y: H - 4, fill: C.muted, 'text-anchor': 'middle' }, svg, clock(m));
    const d = (w) => w.slice(T0 - FROM).map((v, i) => `${i ? 'L' : 'M'}${X(T0 + i + 0.5).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    el('path', { d: `${d(shown.base)}L${X(T1 - 0.5)} ${B}L${X(T0 + 0.5)} ${B}Z`, fill: C.other, opacity: 0.16 }, svg); el('path', { d: d(shown.base), fill: 'none', stroke: C.other, 'stroke-width': 2, 'stroke-dasharray': '4 5' }, svg);
    const bells = state.halves ? [state.bell - 20, state.bell + 20] : [state.bell]; for (const b of bells) { el('line', { x1: X(b), x2: X(b), y1: 14, y2: B, stroke: C.bell, 'stroke-width': 1.5 }, svg); el('circle', { cx: X(b), cy: 8, r: 5.5, fill: C.bell }, svg); }
    el('path', { d: d(shown.mine), fill: 'none', stroke: C.jam, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const big = shown.base.indexOf(Math.max(...shown.base)), bx = X(FROM + big), same = !state.halves && state.bell === 480; if (!same) el('text', { ...F, x: bx + 14, y: Math.max(14, Y(shown.base[big]) - 8), fill: C.muted, 'text-anchor': bx > W * 0.6 ? 'end' : 'start' }, svg, 'everyone at 8:00');
  };
  /** One mark for each vehicle, side by side as in two lanes; on a phone four abreast, or they would be too small to see. */
  const marks = (cv, n, most, col) => { const box = cv.parentElement.clientWidth, w = box > 520 ? box - 188 : box, rows = w < 480 ? 4 : 2, s = Math.min(9, (w - 4) / Math.ceil(most / rows)); cv.style.height = `${Math.max(12, rows * (s * 0.75 + 1) + 2)}px`; const [x] = fit(cv); x.fillStyle = col; for (let i = 0; i < n; i++) { round(x, Math.floor(i / rows) * s, (i % rows) * (s * 0.75 + 1), s * 0.74, s * 0.52, 1); x.fill(); } };
  const lines = () => { const a = Math.round(R.base.line), b = Math.round(R.mine.line), most = Math.max(a, b, 40); $('l-mine-name').textContent = name(); marks($('l-base'), a, most, C.other); marks($('l-mine'), b, most, C.jam); };
  const words = () => {
    const a = R.base.line, b = R.mine.line, same = R.base === R.mine, q = b / Math.max(1, a), T = (t) => `<span class="time">${t}</span>`; let s;
    const when = state.halves ? `Two halves, at ${T(clock(state.bell - 20))} and ${T(clock(state.bell + 20))}` : `With this school at ${T(clock(state.bell))}`;
    if (same) s = `With everyone at ${T('8:00')}, the longest line is <span class="mine">about ${about(a)} vehicles</span>.`;
    else s = `${when}, the longest line is <span class="mine">about ${about(b)}</span> instead of about ${about(a)}${a < 12 ? ': hardly a queue either way' : q < 0.9 ? '' : q > 1.1 ? ': longer, not shorter' : ': about the same'}.`;
    $('try-say').innerHTML = s;
  };
  const place = () => { const a = X(+slider.min), b = X(+slider.max); slider.style.left = `${a - 11}px`; slider.style.width = `${b - a + 22}px`; };
  const update = (glide = true) => {
    slider.min = state.halves ? 440 : 420; slider.max = state.halves ? 520 : 540; state.bell = Math.max(+slider.min, Math.min(+slider.max, state.bell)); slider.value = state.bell; slider.setAttribute('aria-valuetext', state.halves ? `${clock(state.bell - 20)} and ${clock(state.bell + 20)}` : clock(state.bell));
    for (const k of ['school', 'traffic', 'kerb']) { const i = $(`g-${k}`); i.value = state[k]; $(`o-${k}`).textContent = state[k].toLocaleString('en-IN') + (state[k] === ASSUMED[k] ? '' : ' (yours)'); }
    for (const b of document.querySelectorAll('#presets button')) b.setAttribute('aria-pressed', b.dataset.halves ? state.halves : !state.halves && +b.dataset.bell === state.bell);
    work(); place(); words(); lines(); const to = { base: R.base.waiting, mine: R.mine.waiting, max: R.max }; cancelAnimationFrame(raf);
    if (!shown || !glide || still || document.hidden) { shown = to; return curve(); }
    const a = shown, t0 = performance.now(), mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u); const run = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / 260)), e = 1 - (1 - u) ** 3; shown = { base: mix(a.base, to.base, e), mine: mix(a.mine, to.mine, e), max: a.max + (to.max - a.max) * e }; curve(); if (u < 1) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run);
  };
  slider.oninput = () => { state.bell = +slider.value; update(); };
  for (const k of ['school', 'traffic', 'kerb']) $(`g-${k}`).oninput = (e) => { state[k] = +e.target.value; update(); };
  for (const b of document.querySelectorAll('#presets button')) b.onclick = () => { state.halves = !!b.dataset.halves; state.bell = b.dataset.halves ? 480 : +b.dataset.bell; update(); };
  $('reset').onclick = () => { Object.assign(state, { bell: 450, halves: false, school: ASSUMED.school, traffic: ASSUMED.traffic, kerb: ASSUMED.kerb }); update(); };
  update(false); new ResizeObserver(() => { place(); curve(); lines(); }).observe(svg); redraw.push(() => { curve(); lines(); });
}

// ---- 4. How sure: the same comparison under ten other sets of guesses, the ones of the project's own check.
const later = (f) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200));
later(() => {
  const A = ASSUMED, TRIES = [{}, { school: A.school / 2 }, { school: A.school * 1.5 }, { traffic: 900 }, { traffic: 1350 }, { kerb: 2 }, { kerb: 10 }, { lane: 900 }, { stand: [10, 25] }, { others: 0 }, { others: A.others * 2 }];
  const ROWS = [['Two halves, 7:40 and 8:20', [[460, 0.5], [500, 0.5]]], ['At 7:30', [[450, 1]]], ['At 7:45', [[465, 1]]], ['At 8:30', [[510, 1]]]].map(([label, bells]) => ({ label, bells, part: [], line: 0 })); let base = null, k = 0;
  const next = () => { const ch = TRIES[k], b = mornings([[480, 1]], ch, DAYS); if (!k) base = b; for (const q of ROWS) { const r = mornings(q.bells, ch, DAYS); q.part.push(r.line / b.line); if (!k) { q.line = r.line; q.blocked = r.blocked; } } if (++k < TRIES.length) setTimeout(next, 0); else done(); };
  const done = () => {
    const [half, early, near, late] = ROWS, n = TRIES.length, less = (q) => q.part.filter((p) => p < 0.95).length, more = late.part.filter((p) => p > 1.05).length, all = (q) => less(q) === n, x = (v) => v.toFixed(1);
    $('find-1').innerHTML = all(early) && all(near) ? `<b>Earlier helps, each time we tried.</b> At 7:30 the longest line was shorter with all ${n} sets of guesses, from ${x(Math.min(...early.part))} to ${x(Math.max(...early.part))} times as long as with everyone at 8:00. How much shorter, we cannot say.` : `<b>Earlier often helps.</b> At 7:30 the longest line was shorter in ${less(early)} of ${n} sets of guesses.`;
    $('find-2').innerHTML = more ? `<b>Later helps less, and not always.</b> At 8:30 the line was shorter with ${less(late)} of the ${n} sets, mostly by less, and longer with ${more}. The road is filling up by then anyway.` : `<b>Later helps less.</b> At 8:30 the line was shorter in ${less(late)} of ${n} sets of guesses.`;
    $('find-3').innerHTML = `<b>Why?</b> The gate is about as busy at any hour: a lane is shut for about ${Math.round(base.blocked)} minutes at 8:00 and about ${Math.round(early.blocked)} at 7:30. What changes is the road around it. At 7:30 the children bound for other schools have mostly not come yet, and in our guess the road carries about ${Math.round(morning(450) * 10) * 10}% of its nine o’clock traffic. At 8:30 it carries about ${Math.round(morning(510) * 10) * 10}%.`;
    const alone = mornings([[480, 0]], {}, DAYS).line; $('find-4').innerHTML = `<b>It takes both crowds.</b> The vehicles for the other schools alone would make a line of about ${about(alone)}. This school alone, at 7:30, makes one of about ${about(early.line)}. Together at 8:00 they make one of about ${about(base.line)}.`;
    const svg = $('ranges'), draw = () => {
      const W = svg.clientWidth; if (!W) return; const slim = W < 520, L = slim ? 0 : 190, rowH = slim ? 62 : 54, top = 26, H = top + ROWS.length * rowH + 24, max = Math.max(1.6, ...ROWS.flatMap((q) => q.part)) * 1.02, X = (v) => L + 8 + (v / max) * (W - L - 20), F = { 'font-family': 'Nunito', 'font-weight': 700, 'font-size': 14 }; svg.style.height = `${H}px`; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = '';
      for (const v of [0, 0.5, 1, 1.5]) { el('line', { x1: X(v), x2: X(v), y1: top, y2: H - 22, stroke: v === 1 ? C.ink : C.grid, 'stroke-width': v === 1 ? 1.5 : 1 }, svg); el('text', { ...F, 'font-size': 13, x: X(v), y: H - 5, fill: C.muted, 'text-anchor': v ? 'middle' : 'start' }, svg, v === 1 ? 'the same' : v ? `${v} times` : 'no line'); }
      el('text', { ...F, 'font-size': 13, x: X(1) - 8, y: 14, fill: C.bell, 'text-anchor': 'end' }, svg, 'shorter'); el('text', { ...F, 'font-size': 13, x: X(1) + 8, y: 14, fill: C.jam }, svg, 'longer');
      ROWS.forEach((q, i) => { const y = top + i * rowH + (slim ? 42 : rowH / 2), lo = Math.min(...q.part), hi = Math.max(...q.part), cut = Math.min(hi, 1); el('text', { ...F, 'font-weight': 800, x: 0, y: slim ? y - 17 : y + 5, fill: C.ink, stroke: C.tile, 'stroke-width': 5, 'paint-order': 'stroke' }, svg, q.label); el('line', { x1: X(lo), x2: X(cut), y1: y, y2: y, stroke: C.bell, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.35 }, svg); if (hi > 1) el('line', { x1: X(1), x2: X(hi), y1: y, y2: y, stroke: C.jam, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.4 }, svg); el('circle', { cx: X(q.part[0]), cy: y, r: 7.5, fill: C.bell, stroke: C.tile, 'stroke-width': 2 }, svg); });
      svg.setAttribute('aria-label', ROWS.map((q) => `${q.label}: ${x(q.part[0])} times as long, between ${x(Math.min(...q.part))} and ${x(Math.max(...q.part))}`).join('. '));
    }; draw(); new ResizeObserver(draw).observe(svg); redraw.push(draw);
    levers(base.line, early.line);
  };
  next();
});

// ---- 5. Other ways, with the bell left at 8:00.
function levers(now, early) {
  const A = ASSUMED, at8 = (ch) => mornings([[480, 1]], ch, DAYS).line, half = A.stand.map((s) => s / 2);
  const rows = [['As it is now, everyone at 8:00', now, 'jam'], [`Twice as many places at the kerb, ${A.kerb * 2}`, at8({ kerb: A.kerb * 2 }), 'other'], ['Each one stops half as long', at8({ stand: half }), 'other'], [`One in three children comes by school bus`, at8({ school: Math.round(A.school * 2 / 3) + 10 }), 'other'], ['Half of them stop further away, and the children walk the last bit', at8({ school: A.school / 2 }), 'other'], ['For comparison: the bell at 7:30', early, 'bell']];
  const max = Math.max(...rows.map((r) => r[1])), box = $('levers'); box.innerHTML = rows.map(([t, v, c]) => `<div class="bar" style="--c: var(--${c}); --v: ${(v / max).toFixed(3)}">${t}<span><i></i>${about(v)}</span></div>`).join('');
  if (!still) { box.classList.add('wait'); seen(box, () => box.classList.remove('wait')); }
}

// ---- 7. The guesses, straight from the model.
{
  const A = ASSUMED, n = (v) => v.toLocaleString('en-IN'); $('src-cap').textContent = n(A.lane * 2);
  $('guess-table').innerHTML = [
    ['Vehicles that stop at the gate before the bell', n(A.school), 'Count them for one morning. Ask the school how many children it has; we found no number.'],
    ['Share of them on this side of the road', `${Math.round(A.same_side * 100)}%`, 'Count each direction by itself.'],
    ['Vehicles on their way to other schools for 8:00', n(A.others), 'Ask the schools near by when they start, and how many children come by road.'],
    ['When they come', `${A.early} minutes before`, `Write down the minute each one stops. We let most come within ${A.spread} minutes of that, before or after.`],
    ['How long one stands', `${A.stand[0]} to ${A.stand[1]} seconds`, 'Time fifty of them.'],
    ['Places at the kerb', n(A.kerb), 'Look how many can stop before the lane is shut.'],
    ['Other traffic at the busiest time, one direction', `${n(A.traffic)} an hour`, 'Count for five minutes, a few times between 7:00 and 9:15.'],
    ['What one lane lets through', `${n(A.lane)} an hour`, 'Count the vehicles that pass while a line is waiting.'],
  ].map((q) => `<tr>${q.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
}
