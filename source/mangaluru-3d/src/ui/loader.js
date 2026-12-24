// The first screen: the place's name, how much is loaded (22.6% loaded) and a few words. Works before anything else is loaded.
// loader({root, place, kind}) -> {step(note) -> 0..1, set(progress 0..1, note), done(), fail(text)}
// step(): the page says what it does next. How far that is comes from how long every step took last time (kept in this browser for each kind of start) or, the first time, from PLAN. Until the next step the number walks on
// at the pace of this machine and slows down before the end of the step, so it never waits for long, never jumps back and never says more than is planned.
// The digits are reels moved by the browser's own animations: they go on turning while the page is busy building and could not write a number.
// It takes over markup that is already in the page (index.html), so there is something to see before any script has run.
const PLAN = { full: [['Laying the ground', 700], ['Stacking laterite', 520], ['Raising the buildings', 140], ['Growing the banyan', 350], ['Stringing the wires', 60], ['Filling in the town', 380], ['Letting the traffic in', 4400], ['Scattering leaves', 160], ['Separating touching surfaces', 380], ...Array(17).fill(['Laying the roads', 260]), ...Array(5).fill(['Building along the road', 670]), ['Drawing the distance', 400], ['Mixing the last textures', 500], ['Compiling light', 900]] };
PLAN.race = [...PLAN.full.slice(5, 8), ...Array(5).fill(['Laying the roads', 260]), ...PLAN.full.slice(26)];
const REELS = [['', '1'], ['', ...'123456789'], [...'0123456789'], ['.'], [...'0123456789']], shown = (v) => { const t = Math.floor(v * 10 + 1e-6), n = Math.floor(t / 10); return [n > 99 ? 1 : 0, n > 99 ? 10 : Math.floor(n / 10), n % 10, 0, t % 10]; };
export function loader({ root = document.body, place = '', kind = 'full' } = {}) {
  let el = root.querySelector('.u-load'); if (!el) { el = document.createElement('div'); el.className = 'u-load'; el.innerHTML = '<h1></h1><div class="u-pct"></div><p role="status"></p>'; root.append(el); }
  const h = el.querySelector('h1'), p = el.querySelector('p'), box = el.querySelector('.u-pct'), KEY = `load-${kind}`; if (place) h.textContent = place;
  box.setAttribute('role', 'progressbar'); box.setAttribute('aria-label', 'Loading'); box.setAttribute('aria-valuemin', 0); box.setAttribute('aria-valuemax', 100);
  REELS[1][10] = '0'; box.innerHTML = REELS.map((L, i) => `<b${i === 0 ? ' class="big"' : i === 3 ? ' class="dot"' : ''}><i>${L.map((c) => `<s>${c}</s>`).join('')}</i></b>`).join('') + '<span>% loaded</span>'; const reels = [...box.querySelectorAll('i')];
  let plan = PLAN[kind] || PLAN.full; try { const L = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(L) && L.length > 5 && L.every((q) => typeof q[0] === 'string' && q[1] >= 0)) plan = L; } catch { /* no memory in this browser */ }
  const from = window.__load?.() || 0 /* index.html has counted this far while the files came */, sum = plan.reduce((s, q) => s + q[1], 0) || 1, ends = []; plan.reduce((s, q) => (ends.push(from + (s + q[1]) / sum * (100 - from)), s + q[1]), 0);
  let i = -1, pace = 1, run = null, over = false; const took = [], t0 = performance.now();
  /** Where the number is now. */ const now = () => { if (!run) return from; const t = performance.now() - run.t; let k = 1; while (k < run.P.length - 1 && run.P[k][0] < t) k++; const [a, x] = run.P[k - 1], [b, y] = run.P[k]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a || 1))); };
  /** P: [[ms from now, value], ...], rising. Every tenth of a percent on the way becomes one stop of the reels. */
  const go = (P) => { const last = P[P.length - 1][0] || 1; run = { t: performance.now(), P }; const stops = [[0, shown(P[0][1])]]; for (let k = 1; k < P.length; k++) { const [a, x] = P[k - 1], [b, y] = P[k]; for (let v = Math.floor(x * 10) + 1; v <= y * 10 + 1e-6; v++) stops.push([a + (b - a) * (v / 10 - x) / (y - x || 1), shown(v / 10)]); }
    reels.forEach((r, c) => { const K = []; let was = null; for (const [t, d] of stops) if (d[c] !== was) { was = d[c]; K.push({ transform: `translateY(${-was * 100 / REELS[c].length}%)`, offset: Math.min(1, t / last), easing: 'steps(1, end)' }); } K.push({ transform: K[K.length - 1].transform, offset: 1 }); const old = r.anim; r.anim = r.animate(K, { duration: last, fill: 'forwards' }); old?.cancel(); }); };
  const say = (note) => { if (note !== undefined && p.textContent !== note) p.textContent = note; }, told = (v) => box.setAttribute('aria-valuenow', Math.round(v)); told(from); go([[0, from], [1, from]]);
  const toward = (end, ms) => { const v = now(), gap = Math.max(0, end - v); go([[0, v], [ms, v + gap * 0.88], [ms * 2.5, v + gap * 0.96], [ms * 8 + 4000, v + gap * 0.995]]); };
  return {
    el,
    step(note) { const t = performance.now(); if (took.length) { took[took.length - 1][1] = t - took[took.length - 1][2]; const real = t - took[0][2], thought = i >= 0 ? (ends[i] - (ends[i - took.length] ?? from)) / (100 - from) * sum : 0; if (thought > 250) pace = Math.min(6, Math.max(0.25, real / thought)); } took.push([note, 0, t]);
      let k = i + 1; while (k < plan.length && plan[k][0] !== note) k++; if (k < plan.length) i = k; /* a step more than planned stays where it is */ const end = Math.min(99.4, ends[Math.max(0, i)]); toward(end, Math.max(120, plan[Math.max(0, i)][1] * pace)); say(note); told(i > 0 ? ends[i - 1] : from); return end / 100; },
    /** For whoever knows the share: goes there at once. */ set(v, note) { go([[0, now()], [400, Math.max(now(), Math.min(1, v || 0) * 100)]]); told(v * 100); say(note); },
    done() { if (over) return; over = true; const t = performance.now(); if (took.length) { took[took.length - 1][1] = t - took[took.length - 1][2]; if (t - t0 < 240000 && !document.hidden) try { localStorage.setItem(KEY, JSON.stringify(took.map(([n, ms]) => [n, Math.round(ms)]))); } catch { /* full or shut */ } } el.classList.add('full'); go([[0, now()], [450, 100]]); told(100); el.classList.add('gone'); setTimeout(() => el.remove(), 1500); },
    fail(t) { for (const r of reels) r.anim?.pause(); el.classList.add('bad'); p.textContent = t; },
  };
}
