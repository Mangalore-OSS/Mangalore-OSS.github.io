// Where each of the 21,615 record lights stands in each scene of the city map world. A layout is a set of
// positions (x, y, z per record), a colour per record and a size per record. The map world moves every light
// from one layout to the next, so the same light is followed from the swarm to the last beacon.
import { toMap, rng } from './geo.js';
import { FAMILY_HSL, rgb, yearHsl } from './palette.js';

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lin = (hslTriple, gain = 1) => rgb(hslTriple).map((c) => toLinear(c) * gain);

function layout(n) {
  return { pos: new Float32Array(n * 3), col: new Float32Array(n * 3), size: new Float32Array(n), flicker: new Float32Array(n) };
}

/** Place `count` points in rows filling one slice of a ring: radius grows as the slice fills. */
function ringSlice(out, ids, start, cx, y, cz, slices, slice, inner, step) {
  const a0 = (slice / slices) * Math.PI * 2 - Math.PI / 2;
  const span = ((Math.PI * 2) / slices) * 0.84;
  let k = 0, r = inner;
  for (let row = 0; k < ids.length; row++) {
    r = inner + row * step;
    const cap = Math.max(1, Math.floor((span * r) / step));
    for (let c = 0; c < cap && k < ids.length; c++, k++) {
      const a = a0 + ((c + 0.5) / cap) * span;
      const i = ids[k];
      out.pos.set([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], i * 3);
    }
  }
  return { r, a: a0 + span / 2 };
}

export function buildLayouts(story, terrainY, roadSampler, places) {
  const R = story.records;
  const n = R.year.length;
  const rand = rng(11);
  const famLin = FAMILY_HSL.map((c) => lin(c));
  const famDim = FAMILY_HSL.map((c) => lin(c, 0.18));
  const warmWhite = lin([40, 60, 88]);
  const dust = lin([215, 20, 40], 0.5);

  // Per-record randomness reused everywhere, so lights keep their character.
  const seed = new Float32Array(n * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = rand();
  const gauss = (i, j) => {
    const u = Math.max(1e-6, seed[i * 4 + j]), v = seed[i * 4 + ((j + 1) % 4)];
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // Ground dust: where lights rest when they are not the subject. Spread over the land near the centre.
  const ground = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = seed[i * 4] * Math.PI * 2, r = 20 + Math.sqrt(seed[i * 4 + 1]) * 70;
    const x = Math.cos(a) * r * 0.8 + 6, z = Math.sin(a) * r * 1.1;
    ground.set([x, terrainY(x, z) + 0.3, z], i * 3);
  }
  // Every record keeps one colour for when it was published, cool for 2007 and warm for 2026.
  const yearLin = Array.from({ length: n }, (_, i) => (R.year[i] ? lin(yearHsl(R.year[i] + (R.month[i] - 6) / 12)) : lin([215, 10, 60])));
  const rest = (L, i, gain = 1) => {
    L.pos.set(ground.subarray(i * 3, i * 3 + 3), i * 3);
    L.col.set(dust.map((c) => c * gain), i * 3);
    L.size[i] = 0.35;
  };

  const out = {};

  // 1. Swarm: a slow galaxy over the city, two loose arms, warm white with a hint of each subject.
  {
    const L = layout(n);
    for (let i = 0; i < n; i++) {
      const arm = i % 2;
      const r = 6 + Math.pow(seed[i * 4 + 1], 0.7) * 78;
      const a = arm * Math.PI + r * 0.075 + gauss(i, 2) * 0.32;
      L.pos.set([Math.cos(a) * r, 34 + gauss(i, 0) * (2 + r * 0.03), Math.sin(a) * r * 0.9], i * 3);
      const f = yearLin[i];
      L.col.set([0, 1, 2].map((c) => warmWhite[c] * 0.35 + f[c] * 0.75), i * 3);
      L.size[i] = 0.55 + seed[i * 4 + 3] * 0.45;
    }
    out.swarm = L;
  }

  // 2. Years: a plain bar chart made of the dots, standing up and facing the reader. One column per year,
  // 2007 on the left, and each column fills from January at the bottom to December at the top, so a taller
  // column simply means more stories that year. Undated records rest on the ground.
  const STEP = 0.45;
  {
    const L = layout(n);
    const COLS = 14, BASE = 12, PITCH = COLS * STEP + 0.9, X0 = -((2026 - 2007 + 1) * PITCH) / 2;
    const byYear = new Map();
    for (let i = 0; i < n; i++) {
      const y = R.year[i];
      if (!y) { rest(L, i, 0.6); continue; }
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y).push(i);
    }
    const bars = {};
    for (const [y, ids] of byYear) {
      ids.sort((a, b) => R.month[a] - R.month[b] || seed[a * 4] - seed[b * 4]);
      const x0 = X0 + (y + 2000 - 2007) * PITCH;
      ids.forEach((i, k) => {
        L.pos.set([x0 + (k % COLS) * STEP, BASE + Math.floor(k / COLS) * STEP, (seed[i * 4 + 1] - 0.5) * 0.25], i * 3);
        L.col.set(yearLin[i].map((v) => v * 1.1), i * 3);
        L.size[i] = 0.62;
      });
      bars[y + 2000] = { x: x0 + (COLS * STEP) / 2, bottom: BASE, top: BASE + Math.ceil(ids.length / COLS) * STEP, count: ids.length };
    }
    out.years = L;
    out.yearBars = bars;
  }

  // Horizontal bar chart made of the dots, square to the reader: one bar per group, longest at the top.
  const barChart = (groupOf, groups, colourOf, TALL = 20) => {
    const L = layout(n);
    const counts = new Array(groups).fill(0);
    for (let i = 0; i < n; i++) counts[groupOf(i)]++;
    const order = counts.map((c, g) => g).sort((a, b) => counts[b] - counts[a]);
    const ROW = TALL * STEP + 6.4, X0 = -40, TOP = 12 + order.length * ROW;
    const filled = new Array(groups).fill(0), bars = [];
    order.forEach((g, k) => {
      const yTop = TOP - k * ROW;
      bars[g] = { x0: X0, x1: X0 + Math.ceil(counts[g] / TALL) * STEP, y: yTop - (TALL * STEP) / 2, top: yTop, count: counts[g], rank: k };
    });
    const ids = Array.from({ length: n }, (_, i) => i).sort((a, b) => R.family[a] - R.family[b] || R.year[a] - R.year[b]);
    for (const i of ids) {
      const g = groupOf(i), b = bars[g], k = filled[g]++;
      L.pos.set([X0 + Math.floor(k / TALL) * STEP, b.top - (k % TALL) * STEP, (seed[i * 4 + 1] - 0.5) * 0.25], i * 3);
      L.col.set(colourOf(i), i * 3);
      L.size[i] = 0.6;
    }
    return { layout: L, bars, counts };
  };

  // 3. Subjects: the dots re-sort into one bar per subject. Records with two subjects twinkle.
  {
    const { layout: L, bars, counts } = barChart((i) => R.family[i], 9, (i) => famLin[R.family[i]].map((v) => v * (R.multi[i] ? 1.2 : 0.85)));
    for (let i = 0; i < n; i++) L.flicker[i] = R.multi[i] ? 1 : 0;
    out.subjects = L;
    out.subjectBars = bars;
    out.subjectCounts = counts;
  }

  // 4. Share: every record in one square, road-safety records first (oldest at the top left), the rest dim.
  // The lit part of the square is simply the share of all stories that are about road safety. The records
  // carry no exact location, so they are not put on the map here.
  {
    const L = layout(n);
    const COLS = 160, rows = Math.ceil(n / COLS), X0 = -(COLS * STEP) / 2, TOP = 12 + rows * STEP;
    const ids = Array.from({ length: n }, (_, i) => i).sort((a, b) => (R.family[a] === 0 ? 0 : 1) - (R.family[b] === 0 ? 0 : 1) || (R.year[a] - R.year[b]) || (R.month[a] - R.month[b]));
    ids.forEach((i, k) => {
      L.pos.set([X0 + (k % COLS) * STEP, TOP - Math.floor(k / COLS) * STEP, (seed[i * 4 + 1] - 0.5) * 0.25], i * 3);
      if (R.family[i] === 0) { L.col.set(famLin[0].map((v) => v * 1.15), i * 3); L.size[i] = 0.62; }
      else { L.col.set(famDim[R.family[i]].map((v) => v * 1.4), i * 3); L.size[i] = 0.5; }
    });
    out.roads = L;
    out.share = { x0: X0, x1: X0 + COLS * STEP, top: TOP, bottom: 12, split: TOP - Math.floor(R.family.filter((f) => f === 0).length / COLS) * STEP };
  }

  // 5 and 6. A clock over Hampankatta: crash reports by month, then by weekday.
  const acc = story.accidents;
  const accIds = [], accMonth = [], accDay = [];
  for (let k = 0; k < acc.length; k += 3) { accIds.push(acc[k]); accMonth.push(acc[k + 1]); accDay.push(acc[k + 2]); }
  const isAcc = new Uint8Array(n);
  accIds.forEach((i) => (isAcc[i] = 1));
  const [hx, hz] = places.Hampankatta;
  const clockY = 24;
  out.clock = { x: hx, y: clockY, z: hz };
  // Crash stories as plain columns, one per month or weekday, standing up and facing the reader. Taller is
  // more; every column starts from the same baseline, so the eye compares heights directly.
  const columnChart = (groups, keyOf, COLS) => {
    const L = layout(n);
    for (let i = 0; i < n; i++) if (!isAcc[i]) { rest(L, i, 0.4); L.size[i] = 0.2; }
    const byGroup = Array.from({ length: groups }, () => []);
    accIds.forEach((i, k) => byGroup[keyOf(k)].push(i));
    const PITCH = COLS * STEP + 1.6, X0 = -(groups * PITCH) / 2, BASE = 12;
    const max = Math.max(...byGroup.map((g) => g.length));
    const bars = byGroup.map((ids, g) => {
      const x0 = X0 + g * PITCH, top = ids.length === max;
      ids.sort((a, b) => R.year[a] - R.year[b] || seed[a * 4] - seed[b * 4]);
      ids.forEach((i, k) => {
        L.pos.set([x0 + (k % COLS) * STEP, BASE + Math.floor(k / COLS) * STEP, (seed[i * 4 + 1] - 0.5) * 0.25], i * 3);
        L.col.set(lin(top ? [8, 92, 62] : [24, 80, 58], top ? 1.4 : 0.9), i * 3);
        L.size[i] = 0.62;
      });
      return { x: x0 + ((COLS - 1) * STEP) / 2, bottom: BASE, top: BASE + Math.ceil(ids.length / COLS) * STEP, count: ids.length, max: top };
    });
    return { L, bars };
  };
  { const { L, bars } = columnChart(12, (k) => accMonth[k] - 1, 4); out.months = L; out.monthBars = bars; }
  { const { L, bars } = columnChart(7, (k) => accDay[k], 6); out.weekdays = L; out.weekdayBars = bars; }
  out.accidentCount = accIds.length;

  // 7. Where road stories are named: road-safety records whose headline names a mapped place stand as a column
  // at that place, oldest at the bottom. Everything else settles as faint dust.
  const placeColumns = (keep, gain = 1.5) => {
    const L = layout(n);
    for (let i = 0; i < n; i++) { rest(L, i, 0.5); L.size[i] = 0.2; }
    const columns = [];
    for (const pl of story.places) {
      const [x, z] = toMap(pl.lon, pl.lat);
      const base = terrainY(x, z) + 0.6;
      const ids = pl.ids.filter(keep).sort((a, b) => (R.year[a] || 99) - (R.year[b] || 99) || R.month[a] - R.month[b]);
      const per = 4, step = 0.9, r = 0.95;
      ids.forEach((i, k) => {
        const layer = Math.floor(k / per), a = ((k % per) / per) * Math.PI * 2 + layer * 0.5;
        L.pos.set([x + Math.cos(a) * r, base + layer * step, z + Math.sin(a) * r], i * 3);
        L.col.set(famLin[0].map((v) => v * gain), i * 3);
        L.size[i] = 1.05;
      });
      columns.push({ name: pl.name, x, z, base, top: base + Math.ceil(ids.length / per) * step, count: ids.length });
    }
    return { layout: L, columns };
  };
  {
    const { layout: L, columns } = placeColumns((i) => R.family[i] === 0);
    out.roadPlaces = L;
    out.roadColumns = columns;
  }

  // 8. Rain stories by month: a plain front-facing chart, one column per calendar month.
  {
    const L = layout(n);
    const COLS = 12, PITCH = COLS * STEP + 1.4, X0 = -(12 * PITCH) / 2, BASE = 12;
    const byMonth = Array.from({ length: 12 }, () => []);
    for (let i = 0; i < n; i++) {
      if (R.rain[i] && R.month[i]) byMonth[R.month[i] - 1].push(i);
      else { rest(L, i, 0.4); L.size[i] = 0.2; }
    }
    const bars = byMonth.map((ids, mo) => {
      const x0 = X0 + mo * PITCH;
      ids.sort((a, b) => R.year[a] - R.year[b]);
      ids.forEach((i, k) => {
        L.pos.set([x0 + (k % COLS) * STEP, BASE + Math.floor(k / COLS) * STEP, (seed[i * 4 + 1] - 0.5) * 0.25], i * 3);
        L.col.set(famLin[3].map((v) => v * 1.2), i * 3);
        L.size[i] = 0.62;
      });
      return { x: x0 + (COLS * STEP) / 2, bottom: BASE, top: BASE + Math.ceil(ids.length / COLS) * STEP, count: ids.length };
    });
    out.rainMonths = L;
    out.rainBars = bars;
  }

  // Everything at rest as faint dust on the land, for scenes where other marks speak.
  {
    const L = layout(n);
    for (let i = 0; i < n; i++) { rest(L, i, 0.45); L.size[i] = 0.2; }
    out.dust = L;
  }

  // 9. Sources: one bar per publisher, each bar coloured by the subjects it covers.
  {
    const { layout: L, bars } = barChart((i) => R.source[i], 5, (i) => famLin[R.family[i]].map((v) => v * 0.95), 36);
    out.sources = L;
    out.sourceBars = bars;
  }

  // 10. Towers: every headline that names a mapped place stands at that place, stacked by subject (road
  // safety at the bottom), so each tower says how often a place is named and what for.
  {
    const L = layout(n);
    // Records that name no place step out of the way, so the close shots show only the towers.
    for (let i = 0; i < n; i++) { rest(L, i, 0.45); L.size[i] = 0; }
    const towers = {};
    const towerOf = new Int16Array(n).fill(-1);
    story.places.forEach((pl, index) => {
      const [x, z] = toMap(pl.lon, pl.lat);
      const base = terrainY(x, z) + 0.6;
      const ids = pl.ids.slice().sort((a, b) => R.family[a] - R.family[b] || (R.year[a] || 99) - (R.year[b] || 99));
      const per = 6, step = 0.62, r = 1.15;
      const byFamily = new Array(9).fill(0);
      ids.forEach((i, k) => {
        const layer = Math.floor(k / per), a = ((k % per) / per) * Math.PI * 2 + layer * 0.4;
        L.pos.set([x + Math.cos(a) * r, base + layer * step, z + Math.sin(a) * r], i * 3);
        L.col.set(famLin[R.family[i]].map((v) => v * 1.4), i * 3);
        L.size[i] = 0.9;
        towerOf[i] = index;
        byFamily[R.family[i]]++;
      });
      towers[pl.name] = { index, name: pl.name, x, z, base, top: base + Math.ceil(ids.length / per) * step, count: ids.length, byFamily, byPeriod: pl.byPeriod };
    });
    out.towers = L;
    out.towerAt = towers;
    out.towerOf = towerOf;
  }

  // 10. Pulse: records whose headline names a mapped place rise as a column of light at that place, oldest
  // at the bottom, coloured by when they were published. The rest sink to the ground as dust.
  {
    const L = layout(n);
    for (let i = 0; i < n; i++) { rest(L, i, 0.55); L.size[i] = 0.22; }
    const columns = [];
    for (const pl of story.places) {
      const [x, z] = toMap(pl.lon, pl.lat);
      const base = terrainY(x, z) + 0.6;
      const ids = pl.ids.slice().sort((a, b) => (R.year[a] || 99) - (R.year[b] || 99) || R.month[a] - R.month[b]);
      const per = 5, step = 0.78, r = 1.05;
      ids.forEach((i, k) => {
        const layer = Math.floor(k / per), a = ((k % per) / per) * Math.PI * 2 + layer * 0.45;
        L.pos.set([x + Math.cos(a) * r, base + layer * step, z + Math.sin(a) * r], i * 3);
        L.col.set(yearLin[i].map((v) => v * 1.5), i * 3);
        L.size[i] = 0.95;
        L.flicker[i] = 0.25;
      });
      columns.push({ name: pl.name, x, z, base, top: base + Math.ceil(ids.length / per) * step, count: ids.length, byPeriod: pl.byPeriod });
    }
    out.pulse = L;
    out.columns = columns;
    const G = layout(n);
    for (let i = 0; i < n; i++) { G.pos.set([L.pos[i * 3], L.pos[i * 3 + 1] - 2, L.pos[i * 3 + 2]], i * 3); G.col.set(L.col.subarray(i * 3, i * 3 + 3).map((v) => v * 0.4), i * 3); }
    out.gone = G;
  }

  // Numerals made of the records they count. `ids` form the text in an upright plane facing the camera
  // (+z); the rest keep `others`' place. Targets and records are both sorted left to right before pairing,
  // so lights do not cross on the way in.
  out.numeral = (text, ids, { x, y, z, width, from, others, colour }) => {
    const L = layout(n);
    if (others) { L.pos.set(others.pos); L.col.set(others.col); L.size.set(others.size); }
    for (let i = 0; i < n; i++) if (others) { L.col[i * 3] *= 0.35; L.col[i * 3 + 1] *= 0.35; L.col[i * 3 + 2] *= 0.35; L.size[i] *= 0.7; }
    const g = glyphTargets(text, ids.length, width, rand);
    // Left to right is earliest to latest: reading the numeral runs through the archive's years.
    const when = (i) => (R.year[i] ? R.year[i] * 12 + R.month[i] : 9999) + seed[i * 4] * 0.5;
    const order = ids.slice().sort((a, b) => when(a) - when(b));
    void from;
    order.forEach((i, k) => {
      const t = g.points[k];
      L.pos.set([x + t[0], y + t[1], z + t[2]], i * 3);
      L.col.set(colour ? colour(i) : yearLin[i].map((v) => v * 1.2), i * 3);
      L.size[i] = g.size;
      L.flicker[i] = 0;
    });
    return { layout: L, anchors: g.anchors.map((a) => [x + a[0], y + a[1], z]), height: g.height };
  };
  out.yearLin = yearLin;

  out.seed = seed;
  return out;
}

export { lin };

/**
 * Points that fill the shape of `text`, `width` map units wide, centred on the origin in an upright plane.
 * Returns {points: [[x, y, z]] sorted left to right, anchors: centre of each character, size, height}.
 */
function glyphTargets(text, count, width, rand) {
  const font = '800 320px Raleway, Nunito, sans-serif';
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.font = font;
  const W = Math.ceil(ctx.measureText(text).width) + 40, H = 380;
  c.width = W; c.height = H;
  ctx.font = font; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, 20, H * 0.78);
  const px = ctx.getImageData(0, 0, W, H).data;
  const filled = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 140) filled.push(x, y);
  const total = filled.length / 2;
  const scale = width / W;
  const points = [];
  // Evenly spread picks over the filled pixels: a stratified sample, with a little jitter inside each stride.
  const stride = total / count;
  for (let k = 0; k < count; k++) {
    const j = Math.min(total - 1, Math.floor((k + rand()) * stride));
    const fx = filled[j * 2] + rand() - 0.5, fy = filled[j * 2 + 1] + rand() - 0.5;
    points.push([(fx - W / 2) * scale, (H * 0.55 - fy) * scale, (rand() - 0.5) * width * 0.012]);
  }
  points.sort((a, b) => a[0] - b[0]);
  const anchors = [...text].map((ch, i) => {
    const x0 = ctx.measureText(text.slice(0, i)).width, w = ctx.measureText(ch).width;
    return [(20 + x0 + w / 2 - W / 2) * scale, (H * 0.55 - H * 0.78 + 120) * scale];
  });
  // Dot size: so the dots just touch at this density.
  const area = total * scale * scale;
  const size = Math.min(1.6, Math.max(0.14, Math.sqrt(area / count) * 1.45));
  return { points, anchors, size, height: 230 * scale };
}
