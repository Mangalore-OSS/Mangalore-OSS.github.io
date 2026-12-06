// The city map world: Mangaluru at night as a table-top model (relief from the elevation grid, the sea,
// the rivers, glowing roads and ward lines), the 21,615 record lights moving between layouts, and the
// 102 checked beacons. Every pose is a function of the story time, so scrolling back replays it exactly.
import { spatialShots } from 'explainerkit/spatial';
import { clamp } from 'explainerkit/core';
import { toMap, toLonLat, makeTerrain, TABLE_BOX, rng } from './geo.js';
import { buildLayouts, lin } from './layouts.js';
import { MAP_TOPIC_HSL } from './palette.js';
import { act } from './timeline.js';
import { createVehicleChart } from './vehicle-chart.js';

const EXAGGERATE = 0.07; // map units per metre of height (7x vertical exaggeration)
const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

export const PLACE_LONLAT = {
  Hampankatta: [74.8419, 12.8679], Pumpwell: [74.85669, 12.85742], 'Kottara Chowki': [74.83624, 12.9103],
  Padil: [74.8739, 12.8796], Surathkal: [74.8039, 12.9797], Nanthoor: [74.8599, 12.8956],
};

export const TOUR = { jeppinamogaru: 'Jeppinamogaru', nanthoor: 'Nanthoor', padil: 'Padil', baikampady: 'Baikampady', surathkal: 'Surathkal' };
const FIRST_STOP = Object.keys(TOUR)[0];

export function createMapWorld(THREE, data, { reducedMotion = false, lite = false } = {}) {
  const { story, geo } = data;
  const terrain = makeTerrain(geo);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color().setStyle('hsl(222, 38%, 6%)');
  scene.fog = new THREE.FogExp2(scene.background.getHex(), 0.0021);
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.5, 2000);

  // ---- Soft edges: the table fades into the background towards its rim instead of ending in a hard cut.
  // Every map material shares these uniforms; opaque ones blend to the background colour, lines and points
  // lose their alpha. `dim` pulls the whole map back towards the background while a chart is in front.
  const edge = {
    color: { value: new THREE.Color().setStyle('hsl(222, 38%, 6%)') },
    center: { value: new THREE.Vector2(TABLE_BOX.x0 + TABLE_BOX.width / 2, TABLE_BOX.z0 + TABLE_BOX.depth / 2) },
    half: { value: new THREE.Vector2(TABLE_BOX.width / 2, TABLE_BOX.depth / 2) },
    dim: { value: 0 },
    focus: { value: new THREE.Vector3(0, 0, 0) }, // x, z, strength: streets around a visited place light up
  };
  const softEdge = (material, { opaque = false, inner = 0.62, street = false } = {}) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uEdgeColor: edge.color, uEdgeCenter: edge.center, uEdgeHalf: edge.half, uEdgeDim: edge.dim, uFocus: edge.focus });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vEdgeXZ;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvEdgeXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vEdgeXZ;\nuniform vec3 uEdgeColor; uniform vec2 uEdgeCenter; uniform vec2 uEdgeHalf; uniform float uEdgeDim; uniform vec3 uFocus;')
        .replace('#include <fog_fragment>', `#include <fog_fragment>
          float edgeK = smoothstep(${inner.toFixed(2)}, 1.0, length((vEdgeXZ - uEdgeCenter) / uEdgeHalf));
          // A spotlight on the visited place: around it the map is always clear, even near the table's rim;
          // away from it everything sinks back, so the place is what you see.
          float focusD = distance(vEdgeXZ, uFocus.xy);
          float spot = uFocus.z * (1.0 - smoothstep(16.0, 46.0, focusD));
          float away = uFocus.z * smoothstep(10.0, 40.0, focusD);
          edgeK *= 1.0 - spot;
          ${opaque
            ? 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdgeColor, max(max(edgeK, uEdgeDim), away * 0.6));'
            : 'gl_FragColor.a *= (1.0 - edgeK) * (1.0 - away * 0.75);'}
          ${street ? `float near = uFocus.z * (1.0 - smoothstep(3.0, 18.0, focusD));
          gl_FragColor.rgb *= 1.0 + near * 1.6; gl_FragColor.a = min(1.0, gl_FragColor.a * (1.0 + near * 2.5));` : ''}`);
    };
    material.customProgramCacheKey = () => `soft-edge-${opaque ? 1 : 0}-${inner}-${street ? 1 : 0}`;
    if (!opaque) material.transparent = true;
    return material;
  };

  // ---- Light: a low moon from the south-west and a cool sky.
  const hemi = new THREE.HemisphereLight(new THREE.Color().setStyle('hsl(215, 40%, 55%)'), new THREE.Color().setStyle('hsl(30, 30%, 14%)'), 1.5);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(new THREE.Color().setStyle('hsl(220, 50%, 82%)'), 2.2);
  moon.position.set(-120, 140, 160);
  scene.add(moon);

  // ---- Land: one relief mesh over the whole table. Sea vertices sink below the water plane.
  const box = TABLE_BOX;
  const segX = 260, segZ = Math.round(segX * (box.depth / box.width));
  const land = new THREE.PlaneGeometry(box.width, box.depth, segX, segZ);
  land.rotateX(-Math.PI / 2);
  land.translate(box.x0 + box.width / 2, 0, box.z0 + box.depth / 2);
  const lp = land.attributes.position;
  const colors = new Float32Array(lp.count * 3);
  const heightAt = new Float32Array(lp.count);
  const PALETTE = {
    dark: { lowland: 'hsl(210, 20%, 22%)', upland: 'hsl(150, 18%, 30%)', shore: 'hsl(40, 26%, 32%)' },
    light: { lowland: 'hsl(40, 24%, 88%)', upland: 'hsl(110, 16%, 76%)', shore: 'hsl(38, 40%, 80%)' },
  };
  const metresAt = new Float32Array(lp.count), seaAt = new Uint8Array(lp.count);
  const c = new THREE.Color();
  for (let v = 0; v < lp.count; v++) {
    const x = lp.getX(v), z = lp.getZ(v);
    const [lon, lat] = toLonLat(x, z);
    const sea = terrain.isSea(lon, lat);
    const m = sea ? 0 : terrain.metres(lon, lat);
    const y = sea ? -1.2 : 0.25 + m * EXAGGERATE;
    lp.setY(v, y);
    heightAt[v] = y;
    metresAt[v] = m;
    seaAt[v] = sea ? 1 : 0;
  }
  const paintLand = (name) => {
    const pal = PALETTE[name];
    const lo = new THREE.Color().setStyle(pal.lowland), up = new THREE.Color().setStyle(pal.upland), sh = new THREE.Color().setStyle(pal.shore);
    for (let v = 0; v < lp.count; v++) {
      c.copy(lo).lerp(up, clamp(metresAt[v] / 90, 0, 1));
      if (!seaAt[v] && metresAt[v] < 4) c.lerp(sh, 0.35);
      colors.set([c.r, c.g, c.b], v * 3);
    }
    if (land.attributes.color) land.attributes.color.needsUpdate = true;
  };
  paintLand('dark');
  land.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  land.computeVertexNormals();
  scene.add(new THREE.Mesh(land, softEdge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), { opaque: true })));

  const waterMat = softEdge(new THREE.MeshStandardMaterial({ color: new THREE.Color().setStyle('hsl(216, 60%, 7%)'), roughness: 0.22, metalness: 0.5 }), { opaque: true, inner: 0.45 });
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(box.width * 3, box.depth * 3).rotateX(-Math.PI / 2),
    waterMat,
  );
  water.position.set(box.x0 + box.width / 2, 0, box.z0 + box.depth / 2);
  scene.add(water);

  /** Ground height in map units at a map point. */
  const terrainY = (x, z) => {
    const [lon, lat] = toLonLat(x, z);
    return terrain.isSea(lon, lat) ? 0 : 0.25 + terrain.metres(lon, lat) * EXAGGERATE;
  };

  // ---- Lines: roads glow like sodium lamps, rivers are faint blue, wards are pencil lines.
  const lineSet = (rings, style, lift, opacity, closed = false, street = false) => {
    const pts = [];
    for (const ring of rings) {
      let prev = null;
      for (let i = 0; i < ring.length; i += 2) {
        const [x, z] = toMap(ring[i], ring[i + 1]);
        const p = [x, terrainY(x, z) + lift, z];
        if (prev) pts.push(...prev, ...p);
        prev = p;
      }
      if (closed && ring.length > 4) {
        const [x, z] = toMap(ring[0], ring[1]);
        pts.push(...prev, x, terrainY(x, z) + lift, z);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const mat = softEdge(new THREE.LineBasicMaterial({ color: new THREE.Color().setStyle(style), transparent: true, opacity, depthWrite: false, toneMapped: false }), { street });
    const lines = new THREE.LineSegments(g, mat);
    scene.add(lines);
    return lines;
  };
  const wardLines = lineSet(story.wards, 'hsl(210, 40%, 70%)', 0.18, 0.1, true);
  const minorRoads = lineSet(story.roads.minor, 'hsl(34, 70%, 55%)', 0.22, 0.32, false, true);
  const majorRoads = lineSet(story.roads.major, 'hsl(36, 95%, 62%)', 0.26, 0.75, false, true);
  const rivers = lineSet(geo.rivers, 'hsl(205, 70%, 55%)', 0.05, 0.5);

  // ---- City glow: small warm lights scattered along the roads, so the town reads at night.
  const segs = [];
  let total = 0;
  for (const [list, weight] of [[story.roads.major, 2.2], [story.roads.minor, 1]]) {
    for (const ring of list) {
      for (let i = 2; i < ring.length; i += 2) {
        const [x0, z0] = toMap(ring[i - 2], ring[i - 1]);
        const [x1, z1] = toMap(ring[i], ring[i + 1]);
        const len = Math.hypot(x1 - x0, z1 - z0) * weight;
        if (len <= 0) continue;
        total += len;
        segs.push({ x0, z0, x1, z1, end: total });
      }
    }
  }
  const roadSampler = (u, v) => {
    const target = u * total;
    let lo = 0, hi = segs.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (segs[mid].end < target) lo = mid + 1; else hi = mid; }
    const s = segs[lo];
    const off = (v - 0.5) * 0.5;
    const dx = s.x1 - s.x0, dz = s.z1 - s.z0, len = Math.hypot(dx, dz) || 1;
    return [s.x0 + dx * v - (dz / len) * off, s.z0 + dz * v + (dx / len) * off];
  };
  let glow;
  {
    const r = rng(5), n = 6000, pts = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, z] = roadSampler(r(), r());
      pts.set([x + (r() - 0.5) * 1.4, terrainY(x, z) + 0.3, z + (r() - 0.5) * 1.4], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    glow = new THREE.Points(g, softEdge(new THREE.PointsMaterial({ color: new THREE.Color().setStyle('hsl(38, 90%, 62%)'), size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })));
    scene.add(glow);
  }

  // ---- Traffic: small lights that travel along the real mapped roads (major roads carry more), so the city
  // is alive when the camera comes down to a place. Each light keeps its road and lane; only its distance
  // along the road network moves.
  const TRAFFIC = lite ? 900 : 2200;
  const trafficU = new Float32Array(TRAFFIC), trafficV = new Float32Array(TRAFFIC), trafficSpeed = new Float32Array(TRAFFIC);
  {
    const r = rng(41);
    for (let i = 0; i < TRAFFIC; i++) { trafficU[i] = r(); trafficV[i] = r() < 0.5 ? 0.15 : 0.85; trafficSpeed[i] = (0.6 + r() * 0.8) * (trafficV[i] < 0.5 ? 1 : -1); }
  }
  const trafficPos = new Float32Array(TRAFFIC * 3);
  const trafficGeo = new THREE.BufferGeometry();
  trafficGeo.setAttribute('position', new THREE.BufferAttribute(trafficPos, 3).setUsage(THREE.DynamicDrawUsage));
  const traffic = new THREE.Points(trafficGeo, softEdge(new THREE.PointsMaterial({ color: new THREE.Color().setStyle('hsl(44, 100%, 78%)'), size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })));
  traffic.frustumCulled = false;
  scene.add(traffic);
  function poseTraffic(ambient, show) {
    traffic.visible = show > 0.01;
    traffic.material.opacity = show;
    if (!traffic.visible) return;
    // Distance along the whole network in map units per second; total is the weighted network length.
    for (let i = 0; i < TRAFFIC; i++) {
      let u = (trafficU[i] + (ambient * trafficSpeed[i] * 0.9) / total) % 1;
      if (u < 0) u += 1;
      const [x, z] = roadSampler(u, trafficV[i]);
      trafficPos[i * 3] = x; trafficPos[i * 3 + 1] = terrainY(x, z) + 0.35; trafficPos[i * 3 + 2] = z;
    }
    trafficGeo.attributes.position.needsUpdate = true;
  }

  // ---- The record lights.
  const places = Object.fromEntries(Object.entries(PLACE_LONLAT).map(([k, [lon, lat]]) => [k, toMap(lon, lat)]));
  const L = buildLayouts(story, terrainY, roadSampler, places);
  const n = story.records.year.length;
  const vehicles = createVehicleChart(THREE, scene, story, { reducedMotion });
  const lights = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.26, lite ? 0 : 1), new THREE.MeshBasicMaterial({ toneMapped: false }), n);
  lights.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  lights.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  lights.instanceColor.setUsage(THREE.DynamicDrawUsage);
  lights.frustumCulled = false;
  scene.add(lights);

  // Numerals made of the records they count: all 21,615 at the open, the 8,025 road-safety records, the
  // 1,939 crash reports over Hampankatta.
  const R = story.records;
  const all = Array.from({ length: n }, (_, i) => i);
  const roadIds = all.filter((i) => R.family[i] === 0);
  const crashIds = [];
  for (let k = 0; k < story.accidents.length; k += 3) crashIds.push(story.accidents[k]);
  const H0 = places.Hampankatta;
  const N0 = L.numeral('21,615', all, { x: 0, y: 33, z: 0, width: 120 });
  const N8 = L.numeral('8,025', roadIds, { x: -6, y: 32, z: 0, width: 118, from: L.subjects, others: L.roads, colour: (i) => L.yearLin[i].map((v) => v * 1.2) });
  const N19 = L.numeral('1,939', crashIds, { x: H0[0], y: 31, z: H0[1], width: 56, from: L.roads, others: L.months });
  L.N0 = N0; L.N8 = N8; L.N19 = N19;
  const T = (id) => act(id);
  const moves = [
    { a: N0.layout, b: N0.layout, at: 0, end: 1 },
    { a: N0.layout, b: L.swarm, at: 2.5, end: 5.0, lift: 0.4 },
    { a: L.swarm, b: L.years, at: T('years').from, end: T('years').from + 2.6 },
    { a: L.years, b: L.subjects, at: T('subjects').from, end: T('subjects').from + 2.4 },
    { a: L.subjects, b: N8.layout, at: T('roads').from, end: T('roads').from + 2.0, lift: 0.3 },
    { a: N8.layout, b: L.roads, at: T('roads').from + 3.2, end: T('roads').from + 5.4 },
    { a: L.roads, b: N19.layout, at: T('months').from, end: T('months').from + 1.6, lift: 0.3 },
    { a: N19.layout, b: L.months, at: T('months').from + 2.0, end: T('months').from + 3.6, lift: 0.3 },
    { a: L.months, b: L.weekdays, at: T('weekdays').from, end: T('weekdays').from + 1.8 },
    { a: L.weekdays, b: L.roadPlaces, at: T('roadmap').from, end: T('roadmap').from + 2.4, lift: 0.5 },
    { a: L.roadPlaces, b: L.dust, at: T('vehicles').from - 0.3, end: T('vehicles').from + 1.2, lift: 0 },
    { a: L.dust, b: L.rainMonths, at: T('rain').from + 0.4, end: T('rain').from + 2.8, lift: 0.4 },
    { a: L.rainMonths, b: L.sources, at: T('sources').from - 0.2, end: T('sources').from + 2.4 },
    // The tour: every place-naming headline stands as a tower on its place, and the camera visits four.
    { a: L.sources, b: L.towers, at: T(FIRST_STOP).from - 0.4, end: T(FIRST_STOP).from + 2.2, lift: 0.5 },
    // The end: every record comes back as the swarm over the city, ready to be pointed at.
    { a: L.towers, b: L.swarm, at: T('end').from + 0.3, end: T('end').from + 2.6, lift: 0.5 },
  ];
  const moveAt = (time) => {
    let m = moves[0];
    for (const mv of moves) if (time >= mv.at) m = mv;
    return { a: m.a, b: m.b, p: clamp((time - m.at) / (m.end - m.at), 0, 1), lift: m.lift ?? 1 };
  };
  let dotGain = 1;
  let ink = 1; // colour gain for the lights: 1 on the night table, lower on the paper table
  let hovered = -1;

  const seed = L.seed;
  // The opening fill: lights arrive left to right across the first numeral, which runs from 2007 to 2026, so
  // the archive loads in the order it was written. 0 = none shown, 1 = all.
  let reveal = 1;
  const fillKey = new Float32Array(n);
  {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) { const x = N0.layout.pos[i * 3]; if (x < lo) lo = x; if (x > hi) hi = x; }
    for (let i = 0; i < n; i++) fillKey[i] = ((N0.layout.pos[i * 3] - lo) / (hi - lo || 1)) * 0.82 + seed[i * 4 + 2] * 0.06;
  }
  const mtx = lights.instanceMatrix.array;
  const col = lights.instanceColor.array;
  const placeFocus = new Float32Array(story.places.length);
  let focusAll = 0;
  function poseLights(time, ambient) {
    const { a, b, p, lift: liftScale } = moveAt(time);
    const spinA = a === L.swarm ? (time - 2.5) * 0.05 : 0, spinB = b === L.swarm ? (time - 2.5) * 0.05 : 0;
    const ca = Math.cos(spinA), sa = Math.sin(spinA), cb = Math.cos(spinB), sb = Math.sin(spinB);
    for (let i = 0; i < n; i++) {
      const d = seed[i * 4 + 3] * 0.4;
      const q = reducedMotion ? (p > 0.5 ? 1 : 0) : smooth((p - d) / 0.6);
      const i3 = i * 3;
      let ax = a.pos[i3], ay = a.pos[i3 + 1], az = a.pos[i3 + 2];
      let bx = b.pos[i3], by = b.pos[i3 + 1], bz = b.pos[i3 + 2];
      if (spinA) { const x = ax * ca - az * sa; az = ax * sa + az * ca; ax = x; }
      if (spinB) { const x = bx * cb - bz * sb; bz = bx * sb + bz * cb; bx = x; }
      const lift = Math.sin(Math.PI * q) * (6 + seed[i * 4] * 8) * liftScale;
      const bob = Math.sin(ambient * 1.1 + seed[i * 4 + 1] * 40) * 0.12;
      const x = ax + (bx - ax) * q, y = ay + (by - ay) * q + lift + bob, z = az + (bz - az) * q;
      let s = (a.size[i] + (b.size[i] - a.size[i]) * q) * (i === hovered ? 3 : 1) * dotGain;
      if (reveal < 1) s *= smooth((reveal - fillKey[i]) / 0.12);
      // Tour focus: towers that are not being visited fade; inside the visited tower road safety stays loud.
      let focusGain = 1;
      if (focusAll > 0 && L.towerOf[i] >= 0) {
        const own = placeFocus[L.towerOf[i]];
        focusGain = 1 - focusAll * (1 - own) * 0.88;
        if (own > 0 && R.family[i] !== 0) focusGain *= 1 - own * 0.45;
        // Fade by shrinking (darkening would turn them into black specks on the paper table).
        s *= 0.2 + 0.8 * focusGain;
        if (ink < 1) focusGain = 1;
      }
      const o = i * 16;
      mtx[o] = s; mtx[o + 5] = s; mtx[o + 10] = s;
      mtx[o + 12] = x; mtx[o + 13] = y; mtx[o + 14] = z; mtx[o + 15] = 1;
      const fl = a.flicker[i] + (b.flicker[i] - a.flicker[i]) * q;
      const g = (1 + fl * 0.45 * Math.sin(ambient * 5 + seed[i * 4 + 2] * 60)) * ink * (i === hovered ? 1.8 : 1) * focusGain;
      col[i3] = (a.col[i3] + (b.col[i3] - a.col[i3]) * q) * g;
      col[i3 + 1] = (a.col[i3 + 1] + (b.col[i3 + 1] - a.col[i3 + 1]) * q) * g;
      col[i3 + 2] = (a.col[i3 + 2] + (b.col[i3 + 2] - a.col[i3 + 2]) * q) * g;
    }
    lights.instanceMatrix.needsUpdate = true;
    lights.instanceColor.needsUpdate = true;
  }

  // ---- Beacons: one disc per checked record, stacked at its place, with a beam of light per place.
  const pts = story.points;
  const stacks = new Map();
  pts.forEach((pt, k) => {
    const key = `${pt.lat},${pt.lon}`;
    if (!stacks.has(key)) stacks.set(key, []);
    stacks.get(key).push(k);
  });
  const beaconPos = new Float32Array(pts.length * 3);
  const beaconStack = [];
  for (const ids of stacks.values()) {
    ids.sort((a, b) => pts[a].topic - pts[b].topic);
    ids.forEach((k, level) => {
      const [x, z] = toMap(pts[k].lon, pts[k].lat);
      beaconPos.set([x, terrainY(x, z) + 0.5 + level * 0.62, z], k * 3);
    });
    const k0 = ids[0];
    const [x, z] = toMap(pts[k0].lon, pts[k0].lat);
    beaconStack.push({ ids, x, z, base: terrainY(x, z), place: pts[k0].place });
  }
  const discs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.85, 0.85, 0.42, 24), new THREE.MeshBasicMaterial({ toneMapped: false }), pts.length);
  discs.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(pts.length * 3), 3);
  discs.frustumCulled = false;
  discs.visible = false; // the checked points now speak through the place tour
  scene.add(discs);
  const topicLin = MAP_TOPIC_HSL.map((h) => lin(h, 1.15));
  const beamGeo = new THREE.CylinderGeometry(0.12, 0.6, 1, 16, 1, true).translate(0, 0.5, 0);
  const beams = beaconStack.map((s) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(beamGeo, mat);
    mesh.position.set(s.x, s.base, s.z);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  // ---- Crash pins: one red pin for every road-safety report that was pinned to the map by hand, standing in a
  // fan in front of the tower of its place. During the tour the visited junction's pins are bright.
  const crash = pts.map((pt, k) => ({ pt, k })).filter(({ pt }) => pt.topic === 0 && L.towerAt[pt.place]);
  const crashBy = {};
  for (const c of crash) (crashBy[c.pt.place] ||= []).push(c);
  const pinSpots = [];
  for (const [place, list] of Object.entries(crashBy)) {
    const t = L.towerAt[place];
    list.forEach((c, j) => {
      const a = Math.PI / 2 + 0.3 + (list.length > 1 ? (j / (list.length - 1)) * 1.5 : 0.75);
      const x = t.x + Math.cos(a) * 3.4, z = t.z + Math.sin(a) * 3.4;
      pinSpots.push({ place, x, z, y: terrainY(x, z), index: t.index });
    });
  }
  const PIN_H = 3.2;
  const stalks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, PIN_H, 6).translate(0, PIN_H / 2, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(1, pinSpots.length));
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 16, 12).translate(0, PIN_H, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(1, pinSpots.length));
  for (const m of [stalks, heads]) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, pinSpots.length) * 3), 3); m.frustumCulled = false; scene.add(m); }
  const pinLin = lin([6, 90, 60], 1.5);
  const pm4 = new THREE.Matrix4();
  function posePins(time) {
    const on = smooth((time - T(FIRST_STOP).from - 0.8) / 1.2) * (1 - smooth((time - T('end').from) / 1.0));
    stalks.visible = heads.visible = on > 0.001;
    if (!stalks.visible) return;
    const pinInk = Math.max(ink, 0.6);
    pinSpots.forEach((p, j) => {
      const own = placeFocus[p.index];
      const lit = 0.2 + 0.8 * Math.max(own, 1 - focusAll);
      const grow = on * (0.55 + 0.45 * own);
      pm4.makeScale(grow, grow, grow).setPosition(p.x, p.y + (1 - on) * 6, p.z);
      stalks.setMatrixAt(j, pm4);
      heads.setMatrixAt(j, pm4);
      stalks.setColorAt(j, c.setRGB(pinLin[0] * lit * 0.6 * pinInk, pinLin[1] * lit * 0.6 * pinInk, pinLin[2] * lit * 0.6 * pinInk));
      heads.setColorAt(j, c.setRGB(pinLin[0] * lit * pinInk, pinLin[1] * lit * pinInk, pinLin[2] * lit * pinInk));
    });
    for (const m of [stalks, heads]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }

  // ---- Camera shots in map units. The open flies into the counter of the 6 in 21,615, and the lights burst
  // into a swarm around the camera as it passes through.
  const H = places.Hampankatta, P = places.Padil, S = places.Surathkal, K = places['Kottara Chowki'], W = places.Pumpwell;
  const six = N0.anchors[3], n8 = N8.anchors[2], n19 = N19.anchors[2];
  const sh = (at, position, target, duration = 2.2, fov = 40) => ({ at, to: { position, target, fov }, duration, ease: 'easeInOut' });
  const shots = spatialShots([
    { at: 0, cut: { position: [0, 30, 215], target: [0, 34, 0], fov: 40 } },
    sh(0.3, [3, 32, 190], [2, 35, 0], 1.4),
    sh(1.7, [six[0], six[1], 34], [six[0], six[1], 0], 1.0, 44),
    sh(2.7, [six[0], six[1] + 0.5, -10], [six[0], six[1] + 2, -80], 1.0, 58),
    sh(3.7, [-70, 92, -160], [0, 30, 0], 2.2, 40),
    // The two charts face the reader square on, like a page.
    sh(T('years').from, [6, 64, 190], [6, 62, 0], 2.6),
    sh(T('subjects').from, [-6, 76, 236], [-6, 74, 0], 2.6),
    sh(T('roads').from, [n8[0], 38, 142], [n8[0], 36, 0], 2.0),
    sh(T('roads').from + 3.2, [-30, 44, 118], [-30, 43, 0], 2.6),
    sh(T('months').from, [n19[0], 36, H[1] + 74], [n19[0], 35, H[1]], 1.6),
    sh(T('months').from + 2.2, [H[0] + 4, 74, H[1] + 78], [H[0] - 14, 16, H[1]], 2.0),
    sh(T('weekdays').from, [H[0] - 40, 66, H[1] + 64], [H[0] - 16, 14, H[1]], 2.0),
    // Road stories named at real places, seen over the whole city.
    sh(T('roadmap').from, [26, 112, 128], [-4, 4, -26], 2.4),
    // The vehicle chart and its lanterns, square on in the sky over the map.
    sh(T('vehicles').from - 0.3, [-36, 58, 150], [-36, 60, 0], 2.4),
    sh(T('lanterns').from, [-42, 74, 178], [-42, 78, 0], 2.4),
    // Rain stories by month, square on.
    sh(T('rain').from + 0.2, [-8, 34, 112], [-8, 33, 0], 2.4),
    sh(T('sources').from - 0.2, [6, 72, 236], [6, 70, 0], 2.4),
    // The crash tour is one continuous flight: settle low over a junction, push in while the words read, then
    // rise and drift across the real map towards the next junction, and come down again. The camera always
    // looks north (from the south), so the sea stays on the left and every place keeps its true bearing.
    ...Object.keys(TOUR).flatMap((id, k, ids) => {
      const t = L.towerAt[TOUR[id]], a = T(id), mid = t.base + (t.top - t.base) * 0.55;
      const out = [
        sh(a.from, [t.x + 8, t.top + 12, t.z + 30], [t.x - 9, mid, t.z], 1.8),
        sh(a.from + 1.9, [t.x + 4, t.top + 8, t.z + 22], [t.x - 7, mid, t.z], a.to - a.from - 3.2),
      ];
      const next = ids[k + 1] && L.towerAt[TOUR[ids[k + 1]]];
      if (next) {
        const mx = (t.x + next.x) / 2, mz = (t.z + next.z) / 2, span = Math.hypot(next.x - t.x, next.z - t.z);
        out.push(sh(a.to - 1.25, [mx + 6, 22 + span * 0.9, mz + 26 + span * 0.9], [mx, 2, mz - 2], 1.2));
      }
      return out;
    }),
    sh(T('end').from, [5, 175, 205], [2, 0, -10], 2.6),
  ], { near: 0.5, far: 2000, reducedMotion, handheld: { amplitude: 0.35, frequency: 0.12, seed: 3 } });

  // ---- Themes: the night table and the paper table.
  const THEME = {
    dark: { bg: 'hsl(222, 38%, 6%)', fog: 0.0021, sky: 'hsl(215, 40%, 55%)', ground: 'hsl(30, 30%, 14%)', waterRough: 0.22, waterMetal: 0.5, hemi: 1.5, moon: 2.2, water: 'hsl(216, 60%, 7%)', ward: ['hsl(210, 40%, 70%)', 1], minor: ['hsl(34, 70%, 55%)', 1], major: ['hsl(36, 95%, 62%)', 1], river: 'hsl(205, 70%, 55%)', glow: 0.55, ink: 1, dot: 1, blend: THREE.AdditiveBlending },
    light: { bg: 'hsl(40, 30%, 95%)', fog: 0.0007, sky: 'hsl(40, 40%, 96%)', ground: 'hsl(35, 25%, 70%)', waterRough: 0.95, waterMetal: 0, hemi: 1.9, moon: 1.3, water: 'hsl(200, 30%, 82%)', ward: ['hsl(215, 25%, 40%)', 1.6], minor: ['hsl(24, 40%, 58%)', 0.9], major: ['hsl(16, 70%, 50%)', 0.85], river: 'hsl(205, 55%, 55%)', glow: 0, ink: 0.15, dot: 1.25, blend: THREE.NormalBlending },
  };
  let theme = THEME.dark;
  function setTheme(name) {
    theme = THEME[name] || THEME.dark;
    scene.background.setStyle(theme.bg);
    scene.fog.color.setStyle(theme.bg);
    edge.color.value.setStyle(theme.bg);
    traffic.material.color.setStyle(name === 'light' ? 'hsl(8, 75%, 45%)' : 'hsl(44, 100%, 78%)');
    scene.fog.density = theme.fog;
    hemi.color.setStyle(theme.sky);
    hemi.groundColor.setStyle(theme.ground);
    waterMat.roughness = theme.waterRough;
    waterMat.metalness = theme.waterMetal;
    hemi.intensity = theme.hemi;
    moon.intensity = theme.moon;
    waterMat.color.setStyle(theme.water);
    wardLines.material.color.setStyle(theme.ward[0]);
    minorRoads.material.color.setStyle(theme.minor[0]);
    majorRoads.material.color.setStyle(theme.major[0]);
    rivers.material.color.setStyle(theme.river);
    glow.material.opacity = theme.glow;
    glow.visible = theme.glow > 0;
    ink = theme.ink;
    dotGain = theme.dot;
    vehicles.setInk(theme.ink < 1 ? 0.55 : 1);
    for (const b of beams) { b.material.blending = theme.blend; b.material.needsUpdate = true; }
    paintLand(name === 'light' ? 'light' : 'dark');
  }

  // ---- Picking: the light nearest the pointer on screen, within a few pixels.
  const pm = new THREE.Matrix4();
  function pickLight(px, py, width, height, radius = 14) {
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const e = pm.elements;
    let best = -1, bestD = radius * radius;
    for (let i = 0; i < n; i++) {
      const o = i * 16;
      if (mtx[o] < 0.12) continue;
      const x = mtx[o + 12], y = mtx[o + 13], z = mtx[o + 14];
      const w = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (w <= 0.5) continue;
      const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / w * 0.5 + 0.5) * width;
      const sy = (0.5 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w * 0.5) * height;
      const d = (sx - px) ** 2 + (sy - py) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // Shots are framed for 16:9. On narrower screens the lens widens a little, and past that the camera steps
  // back along its view, so the whole width of every chart and place stays in frame on a phone.
  const fwd = new THREE.Vector3();
  function fitWidth(cam, aspect) {
    if (aspect >= 16 / 9) { cam.updateProjectionMatrix(); return; }
    const need = Math.tan((cam.fov * Math.PI) / 360) * (16 / 9); // horizontal half-width the shot wants
    const fov = Math.min(62, (2 * Math.atan(need / aspect) * 180) / Math.PI);
    const have = Math.tan((fov * Math.PI) / 360) * aspect;
    cam.fov = fov;
    if (need > have + 1e-4) {
      cam.getWorldDirection(fwd);
      const toGround = fwd.y < -0.05 ? cam.position.y / -fwd.y : Infinity;
      const toPlane = fwd.z < -0.05 ? cam.position.z / -fwd.z : Infinity;
      const reach = Math.min(400, toGround, toPlane, 400);
      cam.position.addScaledVector(fwd, -reach * (need / have - 1));
    }
    cam.updateProjectionMatrix();
  }

  // ---- Chart framing. Every flat chart is framed from its own size and the screen's shape, so it never meets
  // the words: on a wide screen it fills the right half (the words keep the left), on a tall screen it sits
  // in the lower half (the words keep the top). Each frame blends in and out over the camera's own shot.
  const rect = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
  const colRect = (bars) => rect(bars[0].x - 4, bars[bars.length - 1].x + 4, 8, Math.max(...bars.map((b) => b.top)) + 5);
  const yb = Object.values(L.yearBars), sb = L.subjectBars, ob = L.sourceBars, rb = L.rainBars, sq = L.share;
  const frames = [
    { from: T('years').from + 0.2, to: T('years').to, b: rect(Math.min(...yb.map((b) => b.x)) - 4, Math.max(...yb.map((b) => b.x)) + 4, 9, Math.max(...yb.map((b) => b.top)) + 5) },
    { from: T('subjects').from + 0.2, to: T('subjects').to, b: rect(sb[0].x0, Math.max(...sb.map((b) => b.x1)), Math.min(...sb.map((b) => b.y)) - 6, Math.max(...sb.map((b) => b.top)) + 2), labelPx: 210 },
    { from: T('roads').from + 3.4, to: T('roads').to, b: rect(sq.x0, sq.x1, sq.bottom - 1, sq.top + 1) },
    { from: T('months').from + 1.8, to: T('months').to, b: colRect(L.monthBars) },
    { from: T('weekdays').from, to: T('weekdays').to, b: colRect(L.weekdayBars) },
    { from: T('vehicles').from + 0.2, to: T('lanterns').from, b: vehicles.bounds, labelPx: 190 },
    { from: T('lanterns').from, to: T('lanterns').to, b: vehicles.lanternBounds, labelPx: 190 },
    { from: T('rain').from + 0.6, to: T('rain').to, b: rect(rb[0].x - 4, rb[11].x + 4, 8, Math.max(...rb.map((b) => b.top)) + 5) },
    { from: T('sources').from + 0.2, to: T('sources').to, b: rect(ob[0].x0, Math.max(...ob.map((b) => b.x1)), Math.min(...ob.map((b) => b.y)) - 9, Math.max(...ob.map((b) => b.top)) + 2), labelPx: 220 },
  ];
  const framed = new THREE.PerspectiveCamera();
  const FOV = 40, VT = Math.tan((FOV * Math.PI) / 360);
  // The chart's bars fill the space left after a column of labels (in screen pixels) on their left.
  function frameChart(f, aspect, heightPx) {
    const b = f.b, labelPx = f.labelPx || 0;
    const wide = aspect >= 1.05;
    const [fw, fh, cx, cy] = wide ? [0.46, 0.74, 0.73, 0.5] : [0.92, 0.4, 0.5, 0.68];
    const widthPx = heightPx * aspect;
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    // Pixels per map unit: the bars plus the label column fit the width, and the bars fit the height.
    const ppu = Math.max(0.5, Math.min((fw * widthPx - labelPx) / w, (fh * heightPx) / h));
    const d = heightPx / (2 * VT * ppu);
    const unitsPerPx = 1 / ppu;
    // Centre the whole block (labels + bars) on the chosen point of the screen.
    const blockX0 = b.x0 - labelPx * unitsPerPx, midX = (blockX0 + b.x1) / 2;
    const x = midX - (2 * cx - 1) * d * VT * aspect, y = (b.y0 + b.y1) / 2 - (1 - 2 * cy) * d * VT;
    framed.position.set(x, y, d);
    framed.lookAt(x, y, 0);
    framed.fov = FOV;
  }
  const weightOf = (f, time) => smooth((time - f.from) / 1.4) * (1 - smooth((time - f.to + 0.6) / 1.2));

  function update(time, ambient, aspect, heightPx = 900) {
    shots.applyTo(camera, time);
    camera.aspect = aspect;
    // Shots are framed for 16:9; on narrower screens widen the lens so the sides stay in frame.
    fitWidth(camera, aspect);
    // Adjacent frames overlap while one hands over to the next; blending them in turn keeps the move smooth.
    for (const f of frames) {
      const w = weightOf(f, time);
      if (w <= 0) continue;
      frameChart(f, aspect, heightPx);
      camera.position.lerp(framed.position, w);
      camera.quaternion.slerp(framed.quaternion, w);
      camera.fov += (framed.fov - camera.fov) * w;
      camera.updateProjectionMatrix();
    }
    // The tour: the visited place is lit, its streets glow, and every other tower fades to a ghost.
    let fx = 0, fz = 0, fk = 0;
    placeFocus.fill(0);
    for (const [id, place] of Object.entries(TOUR)) {
      const a = T(id), t = L.towerAt[place];
      const k = smooth((time - a.from + 0.6) / 1.6) * (1 - smooth((time - a.to + 0.3) / 0.8));
      placeFocus[t.index] = k;
      if (k > fk) { fk = k; fx = t.x; fz = t.z; }
    }
    focusAll = fk;
    edge.focus.value.set(fx, fz, fk);
    poseLights(time, ambient);
    posePins(time);
    vehicles.pose(time, ambient);
    const placesOn = smooth((time - T(FIRST_STOP).from) / 1.5) * (1 - smooth((time - T('end').from) / 1.5));
    const roadmapOn = smooth((time - T('roadmap').from) / 1.5) * (1 - smooth((time - T('vehicles').from) / 1.0));
    poseTraffic(ambient, Math.max(placesOn, roadmapOn) * (theme.ink < 1 ? 0.12 : 0.18));
    // While the flat charts face the reader (years, subjects, the share square) the map steps back.
    const charts = Math.max(
      smooth((time - T('years').from) / 1.5) * (1 - smooth((time - T('months').from) / 1.5)),
      smooth((time - T('vehicles').from) / 1.5) * (1 - smooth((time - T('sources').from) / 1.5)),
    );
    const back = 1 - 0.8 * charts;
    majorRoads.material.opacity = (0.75 - 0.3 * placesOn) * theme.major[1] * back;
    wardLines.material.opacity = (0.08 + 0.12 * placesOn) * theme.ward[1] * back;
    minorRoads.material.opacity = 0.32 * theme.minor[1] * back;
    rivers.material.opacity = 0.5 * back;
    glow.material.opacity = theme.glow * back * (1 - 0.85 * placesOn);
    edge.dim.value = 0.65 * charts;
  }

  return {
    scene, camera, update, vehicles, crashBy, layouts: L, places, beaconStack, terrainY, setTheme, pickLight,
    setHovered(i) { hovered = i; },
    setReveal(f) { reveal = clamp(f, 0, 1); },
    pickBeacon(raycaster) {
      const hit = raycaster.intersectObject(discs, false)[0];
      return hit ? pts[hit.instanceId] : null;
    },
  };
}
