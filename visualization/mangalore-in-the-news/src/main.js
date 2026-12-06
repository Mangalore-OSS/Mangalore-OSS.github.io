// Mangalore in the news: a type film over the city. 21,615 news records are lights; numbers are built from
// the very records they count; names stand on the things they name; one large line at a time says what the
// scene shows. ExplainerKit owns the clock (a scroll story driving a projection player), the camera shots,
// and the finish. Everything stays over the real map of the city. The reader can drag to look around and point at
// any light to read its headline.
import * as THREE from 'three';
import { scene as createScene, configureHints } from 'explainerkit/core';
import { createProjectionPlayer } from 'explainerkit/player';
import { attachStory } from 'explainerkit/story';
import { cinematicPost } from 'explainerkit/renderers/three/cinematic';
import { createMapWorld, TOUR } from './map-world.js';
import { createLabels, during } from './labels.js';
import { createFilm } from './film.js';
import { createDrag } from './drag.js';
import { createBeatBar, keyMoments } from './beat-bar.js';
import { ACTS, DURATION, act } from './timeline.js';
import { FAMILY_HSL, MAP_TOPIC_HSL, VEHICLE_HSL, PERIOD_HSL, PERIOD_NAMES, hsl, yearHsl } from './palette.js';

const $ = (id) => document.getElementById(id);
const stageEl = $('stage');
const storyEl = $('story');
const loading = $('loading');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)').matches;
const fmt = (n) => n.toLocaleString('en-IN');
// The film sets its own type on purpose (positioned beats rather than step cards), so the kit's caption hint is off.
configureHints({ enabled: false });
const HOLD_VH = 32; // how far the story rests at each key moment
// Short names for the bar under the film.
const CHAPTERS = { swarm: 'All the stories', years: 'By year', subjects: 'Topics', roads: 'Road safety', months: 'Crashes by month', weekdays: 'By weekday', roadmap: 'Places on the map', vehicles: 'Vehicles', lanterns: 'Deaths', rain: 'Rain', sources: 'Sources', jeppinamogaru: 'Jeppinamogaru', nanthoor: 'Nanthoor', padil: 'Padil', baikampady: 'Baikampady', surathkal: 'Surathkal', end: 'The end' };
const VH_PER_SECOND = 62; // scroll length per second of story: slow enough to read every line

const loadingText = loading.querySelector('.loading-text');
const loadingBar = loading.querySelector('.loading-bar span');

/** Fetch JSON and report how much has arrived, so the loader shows real progress. */
async function fetchWithProgress(url, onProgress) {
  const r = await fetch(url);
  const total = Number(r.headers.get('content-length')) || 0;
  if (!r.body || !total) return r.json();
  const reader = r.body.getReader(), parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const all = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  return JSON.parse(new TextDecoder().decode(all));
}

function fail(message) {
  loading.classList.add('failed');
  loading.querySelector('.loading-text').textContent = message;
}

async function start() {
  const [story, geo] = await Promise.all([
    fetchWithProgress('./data/story.json', (f) => { loadingText.textContent = `Gathering 21,615 headlines · ${Math.round(f * 100)}%`; loadingBar.style.width = `${Math.round(f * 100)}%`; }),
    fetch('./data/geo.json').then((r) => r.json()),
    // The numerals are drawn from the display face, so it must be ready before the lights take its shape.
    document.fonts.load('800 320px Raleway').catch(() => null),
  ]);
  const data = { story, geo };
  const R = story.records;
  const n = R.year.length;

  // ---- Facts, counted from the data so the type never drifts from it.
  const famCount = new Array(9).fill(0);
  const yearCount = {};
  let multi = 0;
  for (let i = 0; i < n; i++) {
    famCount[R.family[i]]++;
    if (R.year[i]) yearCount[R.year[i] + 2000] = (yearCount[R.year[i] + 2000] || 0) + 1;
    multi += R.multi[i];
  }
  const loudest = Object.entries(yearCount).filter(([y]) => y < 2026).sort((a, b) => b[1] - a[1])[0];
  const after2018 = Object.entries(yearCount).filter(([y]) => y >= 2018).reduce((a, [, c]) => a + c, 0);
  const crashes = story.accidents.length / 3;
  const dayCount = new Array(7).fill(0);
  for (let k = 2; k < story.accidents.length; k += 3) dayCount[story.accidents[k]]++;
  const men = story.mentions, mentions = men.length / 3;
  const vehCount = new Array(6).fill(0), vehDeaths = new Array(6).fill(0);
  for (let k = 0; k < men.length; k += 3) { vehCount[men[k + 1]]++; if (men[k + 2] === 1) vehDeaths[men[k + 1]]++; }
  const deaths = vehDeaths.reduce((a, b) => a + b, 0);
  const rainByMonth = new Array(12).fill(0);
  for (let i = 0; i < n; i++) if (R.rain[i] && R.month[i]) rainByMonth[R.month[i] - 1]++;
  const srcCount = new Array(5).fill(0);
  for (let i = 0; i < n; i++) srcCount[R.source[i]]++;
  const named = story.places.reduce((a, p) => a + p.count, 0);
  const placeBy = Object.fromEntries(story.places.map((p) => [p.name, p]));
  const MONTHS = 'January February March April May June July August September October November December'.split(' ');
  const peak = rainByMonth.indexOf(Math.max(...rainByMonth));
  const mCount = new Array(12).fill(0);
  for (let k = 1; k < story.accidents.length; k += 3) mCount[story.accidents[k] - 1]++;
  const mHi = mCount.indexOf(Math.max(...mCount)), mLo = mCount.indexOf(Math.min(...mCount));
  const dHi = dayCount.indexOf(Math.max(...dayCount)), dLo = dayCount.indexOf(Math.min(...dayCount));
  const DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ');
  const roadTop = [];

  // ---- Renderer and finish. The city kit writes linear light and the finishing pass encodes it.
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    fail('This story needs WebGL 2. The notes below the story still tell it.');
    return;
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.25 : 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stageEl.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const lens = { interactive: { kind: 'band', center: 0.5, halfWidth: 0.5, falloff: 0.3, maxBlur: 0 }, bloom: { threshold: 0.72, strength: 0.85 } };
  const posts = {
    dark: cinematicPost(THREE, renderer, {
      lens, mode: 'interactive',
      grade: {
        splitTone: { shadows: 'hsla(222, 50%, 18%, 1)', shadowAmount: 0.14, highlights: 'hsla(34, 85%, 70%, 1)', highlightAmount: 0.1, balance: 0 },
        saturation: 1.06, contrast: 1.05, vignette: { amount: 0.38, softness: 0.55, roundness: 0.8 }, grain: { amount: 0.01 },
      },
    }),
    light: cinematicPost(THREE, renderer, {
      lens: { ...lens, bloom: { threshold: 0.97, strength: 0.25 } }, mode: 'interactive',
      grade: { splitTone: { shadows: 'hsla(222, 30%, 30%, 1)', shadowAmount: 0.05, highlights: 'hsla(40, 60%, 90%, 1)', highlightAmount: 0.04, balance: 0 }, saturation: 1.08, contrast: 1.02, vignette: { amount: 0.12, softness: 0.7, roundness: 0.8 }, grain: { amount: 0.006 } },
    }),
  };
  let post = posts.dark;

  let width = 1, height = 1;
  const resize = () => {
    width = stageEl.clientWidth;
    height = stageEl.clientHeight;
    renderer.setSize(width, height, false);
    for (const p of Object.values(posts)) p.setSize(width * renderer.getPixelRatio(), height * renderer.getPixelRatio());
  };
  resize();
  new ResizeObserver(resize).observe(stageEl);

  // ---- Worlds.
  let themeName = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const map = createMapWorld(THREE, data, { reducedMotion, lite: narrow });
  // ---- Theme.
  const toggle = $('theme-toggle');
  let player = null;
  function setTheme(name) {
    themeName = name;
    document.documentElement.dataset.theme = name;
    localStorage.setItem('news2-theme', name);
    post = posts[name];
    map.setTheme(name);
    toggle.setAttribute('aria-label', name === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    toggle.querySelector('i').className = name === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    if (player) draw(player.time);
  }
  toggle.addEventListener('click', () => setTheme(themeName === 'light' ? 'dark' : 'light'));

  // ---- Pinned type: names standing on what they name, sized by their count.
  const labels = createLabels(THREE, $('labels'));
  const L = map.layouts;
  roadTop.push(...L.roadColumns.slice().sort((a, b) => b.count - a.count));
  const c = (h) => `--c: ${hsl(h)}`;
  // The crash tour's words: how many crash reports are pinned at the junction, and how often road safety
  // fills its headlines.
  // Where a junction is, in plain words, measured from the map: distance and bearing from Hampankatta (the
  // old city centre) and whether a main road runs through it.
  const metres = (lon1, lat1, lon2, lat2) => {
    const k = Math.PI / 180, x = (lon2 - lon1) * k * Math.cos(((lat1 + lat2) / 2) * k), y = (lat2 - lat1) * k;
    return Math.hypot(x, y) * 6371000;
  };
  const HAMP = [74.8419, 12.8679];
  const whereIs = (place) => {
    const p = story.places.find((q) => q.name === place);
    if (!p) return '';
    const d = metres(HAMP[0], HAMP[1], p.lon, p.lat);
    const ang = (Math.atan2(p.lon - HAMP[0], p.lat - HAMP[1]) * 180) / Math.PI;
    const dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((ang + 360) % 360) / 45) % 8];
    let road = Infinity;
    for (const ring of story.roads.major) for (let i = 0; i < ring.length; i += 2) road = Math.min(road, metres(p.lon, p.lat, ring[i], ring[i + 1]));
    return `${(d / 1000).toFixed(1)} km ${dir} of Hampankatta${road < 250 ? ', on a main road' : ''}.`;
  };
  const pinCount = (place) => (map.crashBy[place] || []).length;
  const crashLine = (place) => `<em style="${c([6, 90, 60])}">${place}</em>: ${pinCount(place)} road-safety ${pinCount(place) === 1 ? 'story' : 'stories'} pinned here.`;
  const roadShare = (place) => {
    const t = L.towerAt[place];
    return t ? `The tower behind is every headline naming ${place}: ${fmt(t.byFamily[0])} of ${fmt(t.count)} are about road safety (orange).` : '';
  };
  // The pinned headlines themselves, newest first, in English, as published (shortened only if very long).
  const crashHeadlines = (place) => (map.crashBy[place] || []).map(({ pt }) => pt)
    .filter((pt) => pt.title && /^[\x20-\x7E\u2013\u2019]+$/.test(pt.title))
    .sort((a, b) => b.year - a.year).slice(0, 3)
    .map((pt) => { const t = pt.title.replace(/^Mangaluru:\s*/, '').replace(/\s+-\s+Mangalorean.*$/, ''); return `<span class="y">${pt.year}</span> ${t.length > 74 ? `${t.slice(0, 72)}…` : t}`; });
  const A = (id) => act(id);
  // Years chart: the year under its column, and the count on top of a few columns so the growth reads at once.
  const showYears = during(A('years').from + 2.0, A('years').to + 0.2);
  for (const y of [2007, 2011, 2015, 2019, 2023, 2026]) {
    const bar = L.yearBars[y];
    if (bar) labels.add({ world: 'map', at: [bar.x, bar.bottom - 1.2, 0], anchor: 'top', html: `${y}`, size: 13, color: hsl(yearHsl(y - 2000)), show: showYears });
  }
  for (const y of [2007, 2012, 2018, 2023, 2026]) {
    const bar = L.yearBars[y];
    if (!bar) continue;
    labels.add({
      world: 'map', at: [bar.x, bar.top + 1.2, 0], className: 'num', color: hsl(yearHsl(y - 2000)),
      html: y === 2026 ? `<b>${fmt(bar.count)}</b><small>so far</small>` : `<b>${fmt(bar.count)}</b>`,
      size: y === +loudest[0] ? 16 : 12, show: y === 2007 || y === +loudest[0] ? showYears : during(A('years').from + 3.4, A('years').to + 0.2),
    });
  }
  // Subjects chart: name and count sitting on the start of each bar, so no label can run off the stage.
  story.families.forEach((name, f) => {
    const bar = L.subjectBars[f];
    labels.add({
      world: 'map', at: [bar.x0 - 1.2, bar.y, 0], anchor: 'right', color: hsl(FAMILY_HSL[f]),
      html: `${name} <b>${fmt(famCount[f])}</b>`, size: bar.rank === 0 ? 20 : 15,
      show: during(A('subjects').from + 1.8, A('subjects').to - 0.1),
    });
  });
  // Crash columns: the name under each column and its count on top; the highest is set larger.
  const columnLabels = (bars, names, show) => bars.forEach((bar, k) => {
    labels.add({ world: 'map', at: [bar.x, bar.bottom - 1, 0], anchor: 'top', html: names[k], size: 13, show });
    labels.add({ world: 'map', at: [bar.x, bar.top + 0.8, 0], className: 'num', color: bar.max ? 'hsla(8, 92%, 64%, 1)' : undefined, html: `<b>${fmt(bar.count)}</b>`, size: bar.max ? 15 : 10, show });
  });
  columnLabels(L.monthBars, MONTHS.map((m) => m.slice(0, 3)), during(A('months').from + 2.6, A('months').to + 0.1));
  columnLabels(L.weekdayBars, story.weekdays, during(A('weekdays').from + 1.2, A('weekdays').to + 0.1));
  // Road stories at real places: the name and how many headlines name it.
  L.roadColumns.filter((col) => col.count >= 10).forEach((col) => {
    labels.add({
      world: 'map', at: [col.x, col.top + 1.4, col.z], color: hsl(FAMILY_HSL[0]), className: 'num',
      html: `${col.name}<b>${fmt(col.count)}</b>`, size: Math.round(11 + Math.sqrt(col.count) * 1.1),
      show: during(A('roadmap').from + 2.2, A('vehicles').from + 0.2),
    });
  });
  // Vehicle chart: name and count on the start of each bar; with the lanterns, how many report a death.
  map.vehicles.rows.forEach((row) => {
    const at = [row.x0 - 1.2, row.y, 0], color = hsl(VEHICLE_HSL[row.v]), name = story.vehicles[row.v];
    labels.add({ world: 'map', at, anchor: 'right', color, html: `${name} <b>${fmt(row.count)}</b>`, size: row.rank === 0 ? 18 : 14, show: during(A('vehicles').from + 1.6, A('lanterns').from + 0.4) });
    labels.add({ world: 'map', at, anchor: 'right', color, html: `${name} <b>${fmt(row.deaths)}</b> <small>with a death</small>`, size: row.rank === 0 ? 18 : 14, show: during(A('lanterns').from + 1.2, A('rain').from + 0.2) });
  });
  // Rain chart: each month under its column, and the count on top of the tallest.
  'J F M A M J J A S O N D'.split(' ').forEach((ch, k) => {
    const bar = L.rainBars[k];
    labels.add({ world: 'map', at: [bar.x, bar.bottom - 1, 0], anchor: 'top', html: MONTHS[k].slice(0, 3), size: 13, color: hsl(FAMILY_HSL[3]), show: during(A('rain').from + 2.4, A('sources').from) });
    if (k === peak || k === 0) labels.add({ world: 'map', at: [bar.x, bar.top + 1, 0], className: 'num', html: `<b>${fmt(bar.count)}</b>`, size: k === peak ? 16 : 12, color: hsl(FAMILY_HSL[3]), show: during(A('rain').from + 2.8, A('sources').from) });
  });
  // Publisher bars: name and count on the start of each bar.
  story.sources.forEach((name, k) => {
    const bar = L.sourceBars[k];
    labels.add({ world: 'map', at: [bar.x0 - 1.2, bar.y, 0], anchor: 'right', html: `${name} <b>${fmt(bar.count)}</b>`, size: bar.rank === 0 ? 20 : 15, show: during(A('sources').from + 2.0, A('sources').to - 0.1) });
  });
  // Crash tour: the pinned headlines, as a short list beside the pins of the visited junction.
  for (const [id, place] of Object.entries(TOUR)) {
    const t = L.towerAt[place], list = crashHeadlines(place);
    if (!t || !list.length) continue;
    labels.add({ world: 'map', at: [t.x - 5, t.base + 2.6, t.z + 2.4], anchor: 'right', className: 'quotes', html: list.map((h) => `<p>${h}</p>`).join(''), show: during(A(id).from + 1.8, A(id).to - 0.1) });
  }
  // The place tour: the visited place's name on its tower, with what its headlines are mostly about.
  for (const [id, place] of Object.entries(TOUR)) {
    const t = L.towerAt[place];
    if (!t) continue;
    // Road safety (crashes and traffic) first, then the place's biggest other subject.
    const other = t.byFamily.map((cnt, f) => [cnt, f]).filter(([, f]) => f !== 0).sort((a, b) => b[0] - a[0])[0];
    const parts = [[t.byFamily[0], 0], other].filter((p) => p && p[0] > 0).map(([cnt, f]) => `<span style="color:${hsl(FAMILY_HSL[f])}">${fmt(cnt)} ${story.families[f].toLowerCase()}</span>`).join(' · ');
    labels.add({ world: 'map', at: [t.x, t.top + 1.4, t.z], className: 'num', html: `${place}<b>${fmt(t.count)}</b><small>${parts}</small>`, size: 18, show: during(A(id).from + 1.6, A(id).to) });
  }

  // ---- The film's lines.
  const key = (k) => `<span class="key" style="${c(PERIOD_HSL[k])}">${PERIOD_NAMES[k]}</span>`;
  const legend = PERIOD_NAMES.map((_, k) => key(k)).join('');
  const T = (id, d = 0) => A(id).from + d;
  // The tour's words, counted from the towers: how many headlines name the place, and what most are about.
  const beats = [
    // Plain words: each line says what is on screen and what it means, and the small line says what it does not mean.
    { from: -1, to: 2.4, at: 'bc', size: 'xl', line: 'news stories.', sub: 'That is how many stories about Mangaluru we collected, from 2007 to 2026. Each one becomes a dot of light.' },
    { from: 3.9, to: T('years'), at: 'bl', line: `Every dot is <em style="${c([12, 88, 62])}">one news story</em>.`, sub: `Its colour tells you when it was written: ${legend}` },
    { from: T('years', 0.8), to: T('years', 3.4), at: 'tl', line: `The dots wind into a spiral: <em style="${c(PERIOD_HSL[3])}">one ring per year</em>.`, sub: `Old stories sit in the middle, new ones on the outside. The outer rings are much fuller: ${fmt(after2018)} of the ${fmt(n)} stories are from 2018 or later. That may mean more news, or just that newer stories are easier to find online.` },
    { from: T('years', 3.4), to: T('years', 6), at: 'tl', line: `<em style="${c(yearHsl(+loudest[0] - 2000))}">${loudest[0]}</em> has the most stories: ${fmt(loudest[1])}.`, sub: '2026 is not over yet, so it looks small. More stories means more was written, not that more happened.' },
    { from: T('subjects', 0.6), to: T('subjects', 5), at: 'bl', line: `Most stories are about <em style="${c(FAMILY_HSL[0])}">roads</em>.`, sub: `Now the same dots sort into one bar per topic. Twinkling dots fit two topics at once, like a crash in heavy rain (${fmt(multi)} stories).` },
    { from: T('roads', 0.4), to: T('roads', 3.1), at: 'bc', size: 'xl', line: 'road-safety stories.', sub: `About ${Math.round((famCount[0] / n) * 100)}% of all stories. This number is drawn with exactly those ${fmt(famCount[0])} dots.` },
    { from: T('roads', 3.6), to: T('roads', 6), at: 'bl', line: `That is about <em style="${c(FAMILY_HSL[0])}">${Math.round((famCount[0] / n) * 100)} of every 100</em> stories.`, sub: 'This square holds every story. The bright part is road safety; the dim part is everything else.' },
    { from: T('months', 0.3), to: T('months', 2.0), at: 'bc', size: 'xl', line: 'crash stories.', sub: 'Collisions, hit-and-runs and vehicles falling off the road. The number is drawn with those dots.' },
    { from: T('months', 2.3), to: A('months').to, at: 'tl', line: `<em style="${c([8, 92, 62])}">${MONTHS[mHi]}</em> has the most crash stories: ${fmt(mCount[mHi])}.`, sub: `The fewest are in ${MONTHS[mLo]} (${fmt(mCount[mLo])}). Each column is one month, added up over all the years. Most months sit close together.` },
    { from: T('weekdays', 0.4), to: A('weekdays').to, at: 'tl', line: `By day of the week, <em style="${c([8, 92, 62])}">${DAYS[dHi]}</em> is highest: ${fmt(dayCount[dHi])}.`, sub: `${DAYS[dLo]} is lowest (${fmt(dayCount[dLo])}). The days are the date on each story, which can be a day after the crash.` },
    { from: T('roadmap', 0.5), to: T('roadmap', 3.4), at: 'tl', line: `Which places come up in <em style="${c(FAMILY_HSL[0])}">road stories</em>?`, sub: 'Some road-safety headlines name a place. Each tower stands on that place: taller means it is named more often.' },
    { from: T('roadmap', 3.4), to: A('roadmap').to, at: 'tl', line: `<em style="${c(FAMILY_HSL[0])}">${roadTop[0].name}</em> and ${roadTop[1].name} lead: ${roadTop[0].count} and ${roadTop[1].count}.`, sub: 'Both sit on the busy highway through the city. A headline naming a place is not always about a crash there.' },
    { from: T('vehicles', 1.0), to: T('vehicles', 2.8), at: 'tl', line: `Crash stories name <em style="${c([38, 92, 64])}">${fmt(mentions)}</em> vehicles.`, sub: 'Each small square is one vehicle named in a story. The longer the bar, the more often that kind of vehicle shows up.' },
    { from: T('vehicles', 2.8), to: A('vehicles').to, at: 'tl', line: `Most are <em style="${c(VEHICLE_HSL[0])}">two-wheelers</em>: ${fmt(vehCount[0])}.`, sub: 'One crash can involve more than one vehicle.' },
    { from: T('lanterns', 0.4), to: T('lanterns', 2.2), at: 'tl', line: `Each lantern is a vehicle from a crash where <em style="${c([32, 100, 64])}">someone died</em>.` },
    { from: T('lanterns', 2.2), to: A('lanterns').to, at: 'tl', line: `${fmt(deaths)} lanterns. ${fmt(vehDeaths[0])} are two-wheelers.`, sub: 'This counts what the news reported. It does not tell you how dangerous each vehicle is.' },
    { from: T('rain', 0.6), to: T('rain', 3.6), at: 'tl', line: `Now, the <em style="${c(FAMILY_HSL[3])}">rain</em>.`, sub: 'The rain stories, sorted by month. Each column is one month of the year, added up over all the years.' },
    { from: T('rain', 3.6), to: A('rain').to, at: 'tl', line: `<em style="${c(FAMILY_HSL[3])}">${MONTHS[peak]}</em> has the most rain stories: ${fmt(rainByMonth[peak])}.`, sub: 'The monsoon months tower over the rest. That is how much was written about rain, not how much rain fell.' },
    { from: T('sources', 0.6), to: A('sources').to, at: 'bl', line: 'More than half the stories come from <em>one newspaper</em>.', sub: `${story.sources[0]} alone gave ${fmt(srcCount[0])}. Each bar is one news source, coloured by what it writes about. So this collection mostly sees the city through one paper's eyes.` },
    ...Object.entries(TOUR).map(([id, place], k) => ({
      from: T(id, 0.4), to: A(id).to, at: 'tl', line: crashLine(place),
      sub: `${whereIs(place)} ${k === 0 ? 'Each red pin is one road-safety story, mostly crashes, that someone checked and pinned to this spot by hand. ' : ''}${place === 'Baikampady' ? 'Both pinned stories, from 2023, blame a pothole on the highway for a death. ' : ''}${roadShare(place)}`,
    })),
    { from: T('end', 0.6), to: DURATION + 1, at: 'c', size: 'l', line: `${fmt(n)} stories. Point at any dot to read its headline.` },
  ];
  const film = createFilm($('type'), beats);
  const keys = keyMoments(beats, ACTS, DURATION);
  let beatBar = null;

  // The steps pace the scroll and carry the same words for screen readers.
  const stepsEl = $('steps');
  for (const a of ACTS) {
    const step = document.createElement('div');
    step.className = 'step';
    step.dataset.act = a.id;
    const words = beats.filter((b) => b.to > a.from && b.from < a.to).map((b) => {
      const tmp = document.createElement('div');
      tmp.innerHTML = `${b.line} ${b.sub || ''}`;
      return tmp.textContent;
    });
    if (a.id === 'swarm') words.unshift(fmt(n));
    if (a.id === 'roads') words.unshift(fmt(famCount[0]));
    if (a.id === 'months') words.unshift(fmt(crashes));
    step.textContent = words.join(' ');
    stepsEl.append(step);
  }

  // ---- North arrow: shown while the camera looks at the map itself, turning with the camera.
  const compass = document.createElement('div');
  compass.className = 'compass';
  compass.setAttribute('aria-hidden', 'true');
  compass.innerHTML = '<i class="fa-solid fa-location-arrow"></i><span>N</span>';
  stageEl.append(compass);
  const camFwd = new THREE.Vector3();
  const mapScenes = [['roadmap', 'vehicles'], [Object.keys(TOUR)[0], 'end']];
  function poseCompass(time) {
    const on = mapScenes.some(([a, b]) => time > A(a).from + 0.8 && time < A(b).from);
    compass.classList.toggle('on', on);
    if (!on) return;
    map.camera.getWorldDirection(camFwd);
    const yaw = Math.atan2(camFwd.x, -camFwd.z); // 0 when the camera faces north
    compass.style.setProperty('--turn', `${(-yaw * 180) / Math.PI}deg`);
  }

  // ---- Frames. A view draws one world through the finishing pass; the transition stage blends two views.
  const drag = createDrag(THREE, stageEl, { reducedMotion });
  const ambientStart = performance.now();
  let ambient = 0, lastFrame = performance.now(), frameDt = 1 / 60;
  const mapView = (time) => { map.update(time, ambient, width / height, height); drag.apply(map.camera, time, frameDt); post.render(map.scene, map.camera); };
  const hint = $('hint');
  let pointer = null, pendingPick = false, pinned = false, shownId = null;

  function draw(time) {
    const now = performance.now();
    frameDt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    ambient = reducedMotion ? time : (now - ambientStart) / 1000;
    mapView(time);
    labels.update('map', map.camera, time, width, height);
    film.update(time);
    poseCompass(time);
    beatBar?.update(time);
    if (time > 1.2 || drag.moved > 40) hint.classList.add('off');
    if (pendingPick) pick();
  }

  // ---- Clock: a scene with an ambient input keeps the player drawing, so traffic, rain and the lights keep
  // moving while the reader rests between scrolls.
  const drawing = createScene({ width: 960, height: 540, duration: DURATION, label: 'Mangalore in the news, a type film over the city' });
  const breeze = drawing.ambient();
  drawing.circle({ r: 0.01, opacity: 0 }).bind('x', { inputs: [breeze], map: (s) => s % 1 });
  // The player sets the story time; one loop of our own draws every frame, so rain, traffic and drifting lights
  // keep moving and a drag answers at once even while the story stands still. It rests when the stage is off
  // screen or the tab is hidden.
  let storyTime = 0, onScreen = true;
  player = createProjectionPlayer(drawing, { project: (frame, { time }) => { storyTime = time; }, size: stageEl, reducedMotion });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stageEl);
  // Smooth before sharp: the render scale follows the frame time. Slow frames lower the resolution a step;
  // a long run of fast frames raises it again, up to the screen's own (capped) pixel ratio.
  const maxRatio = Math.min(devicePixelRatio, narrow ? 1.25 : 1.5);
  let ratio = maxRatio, slow = 0, fast = 0, lastTick = performance.now();
  const tick = () => {
    const now = performance.now(), dt = now - lastTick;
    lastTick = now;
    if (onScreen && !document.hidden) {
      draw(storyTime);
      if (dt < 100) { // ignore pauses (tab switches)
        if (dt > 24) { slow++; fast = 0; } else if (dt < 14) { fast++; slow = Math.max(0, slow - 1); }
        if (slow > 20 && ratio > 0.6) { ratio = Math.max(0.6, ratio - 0.15); slow = 0; renderer.setPixelRatio(ratio); resize(); }
        else if (fast > 240 && ratio < maxRatio) { ratio = Math.min(maxRatio, ratio + 0.1); fast = 0; renderer.setPixelRatio(ratio); resize(); }
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const scroll = attachStory(player, {
    element: storyEl, sticky: stageEl, steps: '.step', narrow: 0, smoothing: reducedMotion ? 0 : 0.1,
    acts: ACTS.map((a) => ({
      id: a.id, from: a.from, to: a.to, length: `${Math.round((a.to - a.from) * VH_PER_SECOND)}vh`,
      // The story rests a little at every key moment, so a reader can stop there and read.
      holds: keys.filter((k) => k.act === a.id).map((k) => ({ at: k.at, length: `${HOLD_VH}vh` })),
    })),
  });
  beatBar = createBeatBar({ stage: stageEl, scroll, keys, chapterOf: (id) => CHAPTERS[id] ?? id, reducedMotion, holdLength: HOLD_VH / 100 });

  // ---- Point at a light to read its headline; click to keep it open and follow the link.
  let titles = null, titlesLoading = null;
  const loadTitles = () => titlesLoading || (titlesLoading = fetch('./data/titles.json').then((r) => r.json()).then((t) => { titles = t; if (pointer && !tip.hidden) { shownId = null; pendingPick = true; pick(); } }).catch(() => null));
  const tip = document.createElement('div');
  tip.className = 'tooltip';
  tip.hidden = true;
  stageEl.append(tip);
  stageEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = stageEl.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    // Pick on the next frame whether or not the story is redrawing (a still story draws no frames).
    if (!pendingPick) { pendingPick = true; requestAnimationFrame(() => pendingPick && pick()); }
    loadTitles();
  });
  stageEl.addEventListener('pointerleave', () => { pointer = null; if (!pinned) hideTip(); });
  function hideTip() { tip.hidden = true; tip.classList.remove('pinned'); shownId = null; map.setHovered(-1); stageEl.classList.remove('pointing'); }
  function pick() {
    pendingPick = false;
    if (!pointer || drag.dragging || pinned || tip.matches(':hover')) return;
    let rec = -1, label = '';
    // A vehicle square first (when the vehicle chart is up), else the nearest light.
    const k = map.vehicles.pick(map.camera, pointer.x, pointer.y, width, height);
    if (k >= 0) { rec = men[k * 3]; label = story.vehicles[men[k * 3 + 1]]; map.setHovered(-1); }
    else { rec = map.pickLight(pointer.x, pointer.y, width, height); map.setHovered(rec); }
    if (rec < 0) { hideTip(); return; }
    stageEl.classList.add('pointing');
    showTip(rec, label);
  }
  function showTip(rec, label) {
    const idKey = `${rec}:${label}:${!!titles}`;
    tip.hidden = false;
    // Only on the opening number does the headline dock at the top of the stage, so it never covers the dots that draw
    // the number. Everywhere else it is the bubble beside the pointer.
    const docked = storyTime < beats[0].to; // only while the opening number stands, before the first zoom
    tip.classList.toggle('docked', docked);
    tip.classList.toggle('pinned', pinned);
    tip.classList.toggle('flip', !docked && pointer.x > width - 360);
    tip.style.left = docked ? '' : `${pointer.x}px`;
    tip.style.top = docked ? '' : `${pointer.y}px`;
    if (shownId === idKey) return;
    shownId = idKey;
    tip.innerHTML = '';
    // Fade each new headline in.
    tip.classList.remove('fresh'); void tip.offsetWidth; tip.classList.add('fresh');
    tip.style.setProperty('--c', hsl(R.year[rec] ? yearHsl(R.year[rec]) : [215, 10, 60]));
    const head = document.createElement('strong');
    head.textContent = titles ? titles.title[rec] : 'Loading the headline…';
    const meta = document.createElement('div');
    meta.className = 'meta';
    for (const text of [R.year[rec] ? `${R.year[rec] + 2000}` : 'Undated', label || story.families[R.family[rec]], story.sources[R.source[rec]]]) {
      const s = document.createElement('span');
      s.textContent = text;
      meta.append(s);
    }
    tip.append(head, meta);
    const keep = document.createElement('span');
    keep.className = 'keep';
    keep.textContent = 'Click the dot to keep this open';
    if (titles?.url[rec]) meta.append(keep);
    if (titles?.url[rec]) {
      const a = document.createElement('a');
      a.href = titles.url[rec]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Read the article';
      tip.append(a);
    }
  }
  stageEl.addEventListener('click', (e) => {
    if (e.target.closest('.tooltip')) return;
    if (drag.moved > 6) return;
    if (pinned) { pinned = false; hideTip(); pendingPick = true; return; }
    if (!tip.hidden) { pinned = true; tip.classList.add('pinned'); }
  });
  window.addEventListener('scroll', () => { if (pinned) { pinned = false; hideTip(); } }, { passive: true });

  loading.classList.add('done');
  // The lights pour in after the data lands: the first numeral fills from 2007 on the left to 2026 on the right.
  if (!reducedMotion) {
    const fillStart = performance.now();
    map.setReveal(0);
    const fill = () => {
      const f = (performance.now() - fillStart) / 2400;
      map.setReveal(f);
      if (f < 1) requestAnimationFrame(fill);
    };
    requestAnimationFrame(fill);
  }
  setTheme(themeName);
  // Tests and screenshots move the story by scrolling to a time.
  window.newsStory = { scroll, player, seek: (t) => scroll.seekTime(t), setTheme, map, size: () => [width, height] };
}

start().catch((error) => {
  console.error(error);
  fail('The 3D story could not start. The notes below the story still tell it.');
});
