// The vehicles in the crash stories, as a plain bar chart standing in the sky over the map, square to the
// camera. One bar per vehicle type, longest at the top; each small square is one vehicle named in a story.
// Later a lantern lifts off for every vehicle from a story that reports a death.
import { clamp } from 'explainerkit/core';
import { rng } from './geo.js';
import { VEHICLE_HSL } from './palette.js';
import { lin } from './layouts.js';
import { act } from './timeline.js';

const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

export function createVehicleChart(THREE, scene, story, { reducedMotion = false } = {}) {
  const men = story.mentions;
  const m = men.length / 3;
  const byVehicle = Array.from({ length: 6 }, () => []);
  for (let k = 0; k < m; k++) byVehicle[men[k * 3 + 1]].push(k);
  const rand = rng(23);
  const tokenPos = new Float32Array(m * 3), lanternPos = new Float32Array(m * 3), jitter = new Float32Array(m * 2);
  const X0 = -62, STEP = 0.9, WIDE = 8, ROW_H = WIDE * STEP + 4.2, TOP = 86;
  const rows = [];
  const rank = byVehicle.map((ids, v) => v).sort((a, b) => byVehicle[b].length - byVehicle[a].length);
  rank.forEach((v, r) => {
    const ids = byVehicle[v];
    // Deaths first, so the lanterns leave from the start of each bar.
    ids.sort((a, b) => (men[a * 3 + 2] === 1 ? 0 : 1) - (men[b * 3 + 2] === 1 ? 0 : 1) || a - b);
    const yTop = TOP - r * ROW_H;
    ids.forEach((k, j) => {
      tokenPos.set([X0 + Math.floor(j / WIDE) * STEP, yTop - (j % WIDE) * STEP, 0], k * 3);
      lanternPos.set([X0 + rand() * 95, TOP + 8 + rand() * 34, (rand() - 0.5) * 20], k * 3);
      jitter.set([rand(), rand()], k * 2);
    });
    const deaths = ids.filter((k) => men[k * 3 + 2] === 1).length;
    rows.push({ v, rank: r, x0: X0, top: yTop, y: yTop - ((WIDE - 1) * STEP) / 2, count: ids.length, deaths, x1: X0 + Math.ceil(ids.length / WIDE) * STEP });
  });

  const tokens = new THREE.InstancedMesh(new THREE.BoxGeometry(0.76, 0.76, 0.25), new THREE.MeshBasicMaterial({ toneMapped: false }), m);
  tokens.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m * 3), 3);
  tokens.frustumCulled = false;
  scene.add(tokens);
  const lanterns = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), m);
  lanterns.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m * 3), 3);
  lanterns.frustumCulled = false;
  scene.add(lanterns);
  const vehLin = VEHICLE_HSL.map((h) => lin(h, 1.2));
  const lanternLin = lin([32, 100, 64], 2.2), quietLin = lin([215, 15, 55], 0.3);
  const tokenCol = tokens.instanceColor.array, lanternCol = lanterns.instanceColor.array;
  const mtx = tokens.instanceMatrix.array, lmtx = lanterns.instanceMatrix.array;
  let ink = 1;

  const A = (id) => act(id);
  function pose(time, ambient) {
    const appear = smooth((time - A('vehicles').from - 0.3) / 2.0);
    const rise = smooth((time - A('lanterns').from - 0.2) / 2.4);
    const leave = smooth((time - A('rain').from) / 1.2);
    const visible = appear > 0 && leave < 1;
    tokens.visible = lanterns.visible = visible;
    if (!visible) return;
    for (let k = 0; k < m; k++) {
      const out = men[k * 3 + 2], v = men[k * 3 + 1];
      const d = jitter[k * 2] * 0.5;
      const a = reducedMotion ? (appear > 0.5 ? 1 : 0) : smooth(appear * 1.5 - d);
      const tx = tokenPos[k * 3], ty = tokenPos[k * 3 + 1], tz = tokenPos[k * 3 + 2];
      const s = a * (out === 1 ? 1 - rise : 1) * (1 - leave);
      const o = k * 16;
      mtx[o] = s; mtx[o + 5] = s; mtx[o + 10] = s; mtx[o + 15] = 1;
      mtx[o + 12] = tx; mtx[o + 13] = ty - (1 - a) * 12; mtx[o + 14] = tz;
      // Once the lanterns rise, the other squares dim so the lanterns are what you see.
      const base = vehLin[v], q = out === 1 ? 0 : rise * 0.7;
      tokenCol[k * 3] = (base[0] * (1 - q) + quietLin[0] * q) * ink;
      tokenCol[k * 3 + 1] = (base[1] * (1 - q) + quietLin[1] * q) * ink;
      tokenCol[k * 3 + 2] = (base[2] * (1 - q) + quietLin[2] * q) * ink;
      let ls = 0, lx = tx, ly = ty, lz = tz;
      if (out === 1) {
        const r = reducedMotion ? (rise > 0.5 ? 1 : 0) : smooth(rise * 1.4 - d * 0.8);
        const sway = Math.sin(ambient * 0.7 + jitter[k * 2 + 1] * 20) * r;
        lx = tx + (lanternPos[k * 3] - tx) * r + sway;
        ly = ty + (lanternPos[k * 3 + 1] - ty) * r + leave * 40;
        lz = tz + (lanternPos[k * 3 + 2] - tz) * r;
        ls = r * (1 - leave) * (0.85 + 0.3 * jitter[k * 2 + 1]);
        const glow = (0.8 + 0.2 * Math.sin(ambient * 3 + jitter[k * 2] * 50)) * (ink < 1 ? 0.5 : 1);
        lanternCol[k * 3] = lanternLin[0] * glow; lanternCol[k * 3 + 1] = lanternLin[1] * glow; lanternCol[k * 3 + 2] = lanternLin[2] * glow;
      }
      lmtx[o] = ls; lmtx[o + 5] = ls * 1.25; lmtx[o + 10] = ls; lmtx[o + 15] = 1;
      lmtx[o + 12] = lx; lmtx[o + 13] = ly; lmtx[o + 14] = lz;
    }
    tokens.instanceMatrix.needsUpdate = tokens.instanceColor.needsUpdate = true;
    lanterns.instanceMatrix.needsUpdate = lanterns.instanceColor.needsUpdate = true;
  }

  /** The vehicle square nearest the pointer on screen; returns the mention index, or -1. */
  const pm = new THREE.Matrix4();
  function pick(camera, px, py, width, height, radius = 12) {
    if (!tokens.visible) return -1;
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const e = pm.elements;
    let best = -1, bestD = radius * radius;
    for (let k = 0; k < m; k++) {
      const o = k * 16;
      if (mtx[o] < 0.2) continue;
      const x = mtx[o + 12], y = mtx[o + 13], z = mtx[o + 14];
      const w = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (w <= 0.5) continue;
      const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / w * 0.5 + 0.5) * width;
      const sy = (0.5 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w * 0.5) * height;
      const d = (sx - px) ** 2 + (sy - py) ** 2;
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  }

  const bottom = TOP - (rows.length - 1) * ROW_H - (WIDE - 1) * STEP;
  const bounds = { x0: X0, x1: Math.max(...rows.map((r) => r.x1)), y0: bottom, y1: TOP + 3 };
  const lanternBounds = { x0: X0, x1: Math.max(bounds.x1, X0 + 95), y0: bottom, y1: TOP + 44 };
  return { rows, pose, pick, bounds, lanternBounds, setInk(v) { ink = v; } };
}
