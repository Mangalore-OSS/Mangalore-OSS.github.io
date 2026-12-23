// The race as you see it: banner, checkered line, flags at the checkpoints, clock, and the ghost of your own best run.
// Nothing of it exists in the ordinary town: everything is made on the first race and hidden again afterwards.
import * as THREE from 'three';
import { boxOf } from '../../traffic.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { course, Race, clockText, wrongWays, closed, ROUTES } from './course.js';
import { THINGS } from '../content/index.js';
import { placeThings } from '../things.js';
import './race.css';

/** The route that is chosen, kept in this browser; best runs and times are kept for each route by itself. */
let via = 'court'; const CHOICE = 'race-route', KEYS = Object.fromEntries(Object.entries(ROUTES).map(([k, r]) => [k, [`${r.keep}-race-1`, `${r.keep}-times-1`]]));
/** Things in the way that were chosen, by the id of their set. A run among them is another race, so its times are kept apart. */
const PICKED = 'race-things', on = new Set((() => { try { return JSON.parse(localStorage.getItem(PICKED) || '[]').filter((k) => THINGS[k]); } catch { return []; } })()), key = (i) => [KEYS[via][i], ...[...on].sort()].join('+');
const load = (k) => { try { return JSON.parse(localStorage.getItem(key(0)) || '{}')[k] || null; } catch { return null; } }, save = (k, v) => { try { const a = JSON.parse(localStorage.getItem(key(0)) || '{}'); a[k] = v; localStorage.setItem(key(0), JSON.stringify(a)); } catch { /* private window: the best run lasts until the page is closed */ } };
/** The three quickest runs for each way of going, kept in this browser only: {car: [{t, d}], auto: [...], bus: [...], walk: [...]}, t in seconds, d = the day. */
const WAYS = [['car', 'by car'], ['auto', 'by auto'], ['bus', 'by bus'], ['walk', 'on foot']]; const mems = {};
const board = () => { let mem = mems[key(1)]; if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(key(1)) || 'null'); } catch { /* private window */ } mem = mems[key(1)] = mem && typeof mem === 'object' ? mem : {}; for (const [k] of WAYS) { if (!Array.isArray(mem[k])) mem[k] = []; if (!mem[k].length) { const b = load(k); if (b?.time) mem[k] = [{ t: b.time }]; } } return mem; };
const enterTime = (k, t) => { const L = board()[k], x = { t: +t.toFixed(4), d: new Date().toISOString().slice(0, 10) }; L.push(x); L.sort((a, b) => a.t - b.t); L.length = Math.min(3, L.length); try { localStorage.setItem(key(1), JSON.stringify(mems[key(1)])); } catch { /* lasts until the page is closed */ } return L.indexOf(x); };
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const squares = (x, X, Y, w, h, n, m) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { x.fillStyle = (i + j) % 2 ? '#f1efe8' : '#17181a'; x.fillRect(X + (i * w) / n, Y + (j * h) / m, w / n + 0.5, h / m + 0.5); } };

/** Cloth between two bamboo poles, as banners hang over Mangaluru's streets: a little slack, a little creased, tied at the corners. */
function banner(a, b, y0, text, sub, tone) {
  const G = new THREE.Group(), L = Math.hypot(b.x - a.x, b.z - a.z), H = 1.05, W = L - 0.7, geo = new THREE.PlaneGeometry(W, H, 40, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x / (W / 2); p.setY(i, y - 0.16 * (1 - u * u) + 0.012 * Math.sin(x * 5.1 + y * 3)); p.setZ(i, 0.05 * Math.sin(x * 1.7 + y) + 0.022 * Math.sin(x * 6.3 - y * 4)); } geo.computeVertexNormals();
  const map = canvas(2048, Math.round((2048 * H) / W), (x, w, h) => { x.fillStyle = tone; x.fillRect(0, 0, w, h); squares(x, 0, 0, w, h * 0.13, 64, 2); squares(x, 0, h * 0.87, w, h * 0.13, 64, 2); x.fillStyle = '#fbf6e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${h * 0.4}px Poppins, "Noto Sans Kannada", system-ui, sans-serif`; x.fillText(text, w / 2, h * 0.42, w * 0.9); x.font = `500 ${h * 0.17}px Poppins, system-ui, sans-serif`; x.fillText(sub, w / 2, h * 0.73, w * 0.9); });
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.92, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.16 })), pole = new THREE.MeshStandardMaterial({ color: '#8d7648', roughness: 0.8 });
  cloth.position.set((a.x + b.x) / 2, y0 + 5.1, (a.z + b.z) / 2); cloth.castShadow = true; G.add(cloth); const side = Math.atan2(-(b.z - a.z), b.x - a.x); cloth.rotation.y = side; G.userData.cloth = cloth;
  for (const q of [a, b]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 6.1, 9), pole); m.position.set(q.x, q.y + 3, q.z); m.rotation.z = q === a ? 0.02 : -0.015; m.castShadow = true; G.add(m); for (let y = 0.6; y < 5.8; y += 0.42) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05 - y * 0.0025, 0.006, 5, 12), pole); r.rotation.x = Math.PI / 2; r.position.set(q.x, q.y + y, q.z); G.add(r); } }
  const rope = new THREE.LineBasicMaterial({ color: '#b9ad8e' }), P = []; for (const [q, s] of [[a, -1], [b, 1]]) for (const h of [H / 2, -H / 2]) { P.push(q.x, y0 + 5.1 + h, q.z); const e = new THREE.Vector3((s * W) / 2, h, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), side).add(cloth.position); P.push(e.x, e.y, e.z); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.add(new THREE.LineSegments(rg, rope)); return G;
}

/** Barricades like the police ones in the town, one drawing for all of them: yellow tube frames with a red board. */
function barricades(bars, height) {
  const tube = (a, b, t) => { const u = new THREE.Vector3(...a), v = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(t, t, u.distanceTo(v), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().sub(u).normalize())); return g.translate((u.x + v.x) / 2, (u.y + v.y) / 2, (u.z + v.z) / 2); }, w = 0.8;
  const P = [tube([-w, 0.22, 0], [w, 0.22, 0], 0.023), tube([-w, 1.3, 0], [w, 1.3, 0], 0.023)]; for (const x of [-w, w]) P.push(tube([x, 0.05, 0], [x, 1.3, 0], 0.026), tube([x, 0.05, -0.32], [x, 0.05, 0.32], 0.028)); for (let x = -0.55; x < 0.6; x += 0.275) P.push(tube([x, 0.22, 0], [x, 1.3, 0], 0.011));
  const map = canvas(512, 192, (x, W, H) => { x.fillStyle = '#c4282c'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 78px "Noto Sans Kannada", system-ui, sans-serif'; x.fillText('ರಸ್ತೆ ಬಂದ್', W / 2, 62, W * 0.9); x.font = '600 52px Poppins, system-ui, sans-serif'; x.fillText('ROAD CLOSED', W / 2, 142, W * 0.9); });
  const G = new THREE.Group(), m = new THREE.Matrix4(), put = (g, mat) => { const I = new THREE.InstancedMesh(g, mat, bars.length); bars.forEach((b, i) => I.setMatrixAt(i, m.makeRotationY(-b.yaw).setPosition(b.e, height(b.e, b.n), -b.n))); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; G.add(I); };
  put(mergeGeometries(P), new THREE.MeshStandardMaterial({ color: '#d9a91f', roughness: 0.55, metalness: 0.25 })); const board = mergeGeometries([new THREE.PlaneGeometry(1.36, 0.51).translate(0, 0.8, 0.03), new THREE.PlaneGeometry(1.36, 0.51).rotateY(Math.PI).translate(0, 0.8, -0.03)]); put(board, new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 })); return G;
}
const AMBER = 'hsl(38,96%,62%)', glow = (o = {}) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, ...o });
/** A sign in the air over the barricades: where to go, and arrows that way. Not a thing in the town, only a help for the race. */
function pointer(name, side) {
  const map = canvas(1024, 384, (x, W, H) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineCap = 'round'; const both = (f) => { x.strokeStyle = 'rgba(20,14,6,.78)'; x.lineWidth = 58; f(1); x.strokeStyle = AMBER; x.lineWidth = 32; f(0); }; both(() => { for (let i = -1; i <= 1; i++) { const c = W / 2 + i * 150; x.beginPath(); x.moveTo(c - side * 38, 176); x.lineTo(c + side * 42, 256); x.lineTo(c - side * 38, 336); x.stroke(); } }); x.font = '700 104px Poppins, system-ui, sans-serif'; x.strokeStyle = 'rgba(20,14,6,.78)'; x.lineWidth = 22; x.strokeText(name, W / 2, 72, W * 0.94); x.fillStyle = '#fff8e8'; x.fillText(name, W / 2, 72, W * 0.94); });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.6), glow({ map })); g.renderOrder = 4; return g;
}
/** o: {route: 'court' | 'pvs' or nothing (then the one chosen last), onRoute(course), scene, play, fleet, height, root, icon(name), enter(kind): begin to play that way, playing(), touch(), onEnd(), onSignal('count' | 'go' | 'mark' | 'done')} */
export function buildRace(o) {
  const { scene, play, fleet, height } = o, root = new THREE.Group(); root.name = 'race'; root.visible = false; scene.add(root); let C = null, G0 = null, ways = null, stop = [], away = [], asking = false, backAt = { t: -99, s: 0, n: 0 }, stuck = 0, R = null, type = 'auto', before = null, pin = null, shown = '', saidAt = 0;
  const el = document.createElement('div'); el.className = 'race'; el.hidden = true; el.innerHTML = `<div class="race-top"><p class="race-t" role="timer">0:00.0</p><p class="race-n"><i aria-hidden="true">${o.icon('go')}</i><span></span></p><p class="race-best"></p></div><p class="race-big" aria-live="assertive"></p><div class="race-pick" role="dialog" aria-label="Race to City Centre" hidden><p class="race-h">Race to City Centre</p><div class="race-v" role="radiogroup" aria-label="Route"></div><div class="race-x"></div><div class="race-w"></div><p class="race-k"></p></div><div class="race-end" hidden><p class="race-r"></p><p class="race-s"></p><dl class="race-l"></dl><div><button type="button" data-r="again" aria-label="Race again" title="Race again">${o.icon('replay')}</button><button type="button" data-r="leave" aria-label="Leave the race" title="Leave the race">${o.icon('close')}</button></div></div>`; (o.root || document.body).append(el);
  const $ = (s) => el.querySelector(s), top = $('.race-top'), time = $('.race-t'), bestP = $('.race-best'), list = $('.race-l'), next = $('.race-n span'), arrow = $('.race-n i'), big = $('.race-big'), end = $('.race-end'), pick = $('.race-pick');
  const say = (t, s = 1.1, c = '') => { big.textContent = t; big.className = 'race-big on ' + c; saidAt = s; };
  /** Two points across the carriageway, just outside the way the vehicles take. */
  const across = (m, l, r) => { const x = Math.cos(m.h), y = -Math.sin(m.h), at = (d) => { const e = m.e + x * d, n = m.n + y * d; return new THREE.Vector3(e, height(e, n), -n); }; return [at(-l), at(r)]; };
  // Every route has its own banners, flags, barricades and arrows. They are made the first time it is raced.
  const sets = {}; function route(k) {
    if (!ROUTES[k]) k = 'court'; via = k; const S = (sets[k] ||= { C: course(fleet.T.paths, k), G: new THREE.Group(), made: false, ways: null, stop: [], arrows: [] }); if (!S.G.parent) root.add(S.G); for (const q in sets) sets[q].G.visible = q === k;
    ({ C, G: G0, ways, stop, arrows } = S); o.onRoute?.(C); return S;
  }
  function build() { const S = sets[via]; if (S.made) return; S.made = true; make(); lay(); S.ways = ways; S.stop = stop; }
  const choose = (k) => { route(k); try { localStorage.setItem(CHOICE, k); } catch { /* lasts until the page is closed */ } };
  function make() {
    const P = C.P, sides = (m) => { const i = Math.round(m.s / 2), l = Math.min(4.6, (P.roomL?.[i] ?? 3) + 0.35), r = Math.min(4.2, (P.roomR?.[i] ?? 3) + 0.35); return [Math.max(2.4, l), Math.max(2.2, r)]; };
    for (const [m, text, sub, tone] of [[C.start, 'START', 'BUNTS HOSTEL', '#1f5f4a'], [C.finish, 'FINISH', 'CITY CENTRE', '#a3262b']]) {
      const [l, r] = sides(m), [a, b] = across(m, l, r); G0.add(banner(a, b, Math.max(a.y, b.y), text, sub, tone));
      const N = 24, D = 1.5, pos = [], uv = [], id = []; for (let i = 0; i <= N; i++) for (const k of [-0.5, 0.5]) { const d = -l + 0.2 + ((l + r - 0.4) * i) / N, e = m.e + Math.cos(m.h) * d + Math.sin(m.h) * k * D, n = m.n - Math.sin(m.h) * d + Math.cos(m.h) * k * D; pos.push(e, height(e, n) + 0.02, -n); uv.push(i / N, k + 0.5); if (i < N && k < 0) { const q = i * 2; id.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); const map = canvas(1024, 192, (x, w, h) => { squares(x, 0, 0, w, h, 16, 3); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { x.globalAlpha = Math.random() * 0.35; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 7, 0.6 + Math.random() * 2.2, Math.random() * 3, 0, 7); x.fill(); } });
      const line = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, depthWrite: false, side: THREE.DoubleSide })); line.receiveShadow = true; line.renderOrder = 1; G0.add(line);
    }
    const cane = new THREE.MeshStandardMaterial({ color: '#8d7648', roughness: 0.8 }), red = new THREE.MeshStandardMaterial({ color: '#e0701c', roughness: 0.9, side: THREE.DoubleSide, emissive: '#e0701c', emissiveIntensity: 0.18 });
    for (const m of C.marks.slice(1, -1)) { const [l, r] = sides(m); for (const q of across(m, l, r)) { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 3.3, 7), cane), f = new THREE.PlaneGeometry(1, 0.62, 10, 4), a = f.attributes.position; p.position.y = 1.65; for (let i = 0; i < a.count; i++) { const u = a.getX(i) + 0.5; a.setXYZ(i, u, a.getY(i) * (1 - u * 0.9) - u * 0.12, 0); } const flag = new THREE.Mesh(f, red); flag.position.y = 2.95; flag.name = 'flag'; p.castShadow = flag.castShadow = true; g.add(p, flag); g.position.copy(q); g.rotation.y = 0.6; G0.add(g); } }
  }
  // ---- things in the way: made when first chosen, there only during the race
  const made = {}; let inWay = []; function lay2() { inWay = []; for (const k in THINGS) { if (on.has(k) && !made[k]) { made[k] = placeThings(THINGS[k], height); made[k].boxes = made[k].boxes.map((b) => boxOf(b.e, b.n, b.h, b.L, b.W)); root.add(made[k].group); } if (made[k]) made[k].group.visible = on.has(k); if (on.has(k)) inWay.push(...made[k].boxes); } return inWay; }
  // ---- the way: arrows over the road ahead, and barricades with a sign wherever a wrong road leaves it
  let arrows = []; function lay() {
    ways = wrongWays(C); G0.add(barricades(ways.flatMap((g) => g.bars), height)); stop = ways.flatMap((g) => g.bars.map((b) => boxOf(b.e, b.n, b.yaw, 0.5, b.w + 0.3)));
    for (const g of ways) { const m = pointer(g.name, g.side); m.position.set(g.e, height(g.e, g.n) + 4.6, -g.n); { const [x, y] = C.P.at(C.P.nearest(g.e, g.n).s - 22); m.rotation.y = -Math.atan2(g.e - x, g.n - y);  /* it faces whoever comes along the race */ } m.name = 'pointer'; g.sign = m; G0.add(m); }
    const s = new THREE.Shape(); s.moveTo(0, 0.62); s.lineTo(0.95, -0.24); s.lineTo(0.95, -0.66); s.lineTo(0, 0.2); s.lineTo(-0.95, -0.66); s.lineTo(-0.95, -0.24); s.closePath(); const geo = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2 + 0.55);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(geo, glow({ color: AMBER })); m.renderOrder = 3; m.rotation.order = 'YXZ'; arrows.push(m); G0.add(m); }
  }
  function lead(t, me) { // they stand still in the world and you drive over them; a light runs forward along them
    const STEP = 8, a = Math.ceil((R.s + (type === 'walk' ? 5 : 8)) / STEP); arrows.forEach((m, i) => { const s = (a + i) * STEP; m.visible = R.state !== 'done' && s < C.finish.s - 3; if (!m.visible) return; const [e, n] = C.P.at(s), d = Math.hypot(e - me.e, n - me.n), h = C.P.heading(s); m.position.set(e, height(e, n) + 0.55, -n); m.rotation.y = -h; m.material.opacity = Math.max(0, Math.min(0.92, (d - 4) / 6, (76 - d) / 26)) * (0.62 + 0.38 * Math.max(0, Math.cos((s / STEP) * 0.9 - t * 5.5))); });
    for (const g of ways) { const d = Math.hypot(g.e - me.e, g.n - me.n); g.sign.visible = d < 95; g.sign.material.opacity = Math.max(0, Math.min(1, (95 - d) / 25)); }
  }
  const guide = (e, n) => { let b = 1e9, s = R ? R.s : 0; for (let x = s - 12; x < s + 24; x += 1.5) { const [p, q] = C.P.at(Math.max(0, x)), d = (p - e) ** 2 + (q - n) ** 2; if (d < b) { b = d; s = x; } } return b < 64 ? C.P.heading(Math.max(0, s + 2)) : null; };
  const ghosts = {}; function ghostOf(k) { if (ghosts[k]) return ghosts[k]; const man = k === 'walk' ? new THREE.CapsuleGeometry(0.21, 1.25, 4, 12).translate(0, 0.86, 0) : null, m = man || fleet.movers.find((q) => q.K.ready && q.c.kind === ({ auto: 'auto', bus: 'bus' }[k] || 'hatch')); if (!m) return null; const g = new THREE.Mesh(man || m.K.far[0].geometry, new THREE.MeshBasicMaterial({ color: '#9fe6ff', transparent: true, opacity: 0.2, depthWrite: false })); g.renderOrder = 3; g.visible = false; root.add(g); return (ghosts[k] = g); }
  function place(s = C.start.s - 3 - (play.me?.L || 2) / 2) { // set you down on the way, clear of others: on the start line, or where you left it
    const again = R.state === 'run', P = C.P, T = fleet.T, me = play.me; let [e, n] = P.at(s), h = P.heading(s); for (const c of T.cars) if (!c.hero && !c.out && Math.hypot(c.e - e, c.n - n) < 16) { c.out = true; c.wait = 7 + (c.id % 6); } if (again) { find: for (const d of [0, 5, 10, 16, 24]) for (const a of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6]) { const g = P.heading(s + d), [p, q] = P.at(s + d), x = p + Math.cos(g) * a, y = q - Math.sin(g) * a; if (play.clear(x, y, g) && [4, 8].every((f) => { const [u, w] = P.at(s + d + f), c = P.heading(s + d + f); return play.clear(u + Math.cos(c) * a, w - Math.sin(c) * a, c); })) { e = x; n = y; h = g; break find; } } }
    if (play.kind === 'walk') { play.put(e, n, h); me.v = 0; if (!again) pin = { e, n, h, dir: h }; return; } Object.assign(me, { e, n, h, v: 0, a: 0, steer: 0, turn: 0, gas: 0, gear: 0, slope: 0, s, P, off: 0, out: false, snap: true }); T.pose(me); if (!again) { play.trip.km = play.trip.wait = 0; pin = { e, n, h, s }; } if (me.auto) play.auto(false); play.turn(0, 0);
  }
  /** The choice of route: two words, the chosen one coloured. Times below belong to it. */
  const offer = () => {
    const X = pick.querySelector('.race-x'), sets = Object.values(THINGS); X.hidden = !sets.length; X.innerHTML = sets.map((t) => `<button type="button" role="switch" data-x="${t.id}" aria-checked="${on.has(t.id)}" title="${t.about}">${t.name}<span>${on.has(t.id) ? 'on' : 'off'}</span></button>`).join('');
    const V = pick.querySelector('.race-v'); V.hidden = Object.keys(ROUTES).length < 2; V.innerHTML = Object.keys(ROUTES).map((k) => { const m = (sets[k]?.C || course(fleet.T.paths, k)).length; return `<button type="button" role="radio" data-v="${k}" aria-checked="${k === via}" tabindex="-1">${ROUTES[k].name}<span>${(m / 1000).toFixed(1)} km</span></button>`; }).join('');
    const D = pick.querySelector('.race-w'), at = [...D.children].indexOf(document.activeElement); D.innerHTML = [['auto', 'Auto'], ['car', 'Car'], ['bus', 'Bus'], ['walk', 'On foot']].map(([k, l]) => `<button type="button" data-r="${k}">${o.icon(k)}<b>${l}</b><span>${api.best(k) || 'No time yet'}</span></button>`).join(''); D.children[Math.max(0, at)].focus({ preventScroll: true });
  };
  const other = (d = 1) => { const L = Object.keys(ROUTES); choose(L[(L.indexOf(via) + d + L.length) % L.length]); offer(); };
  const api = {
    get asking() { return asking; }, get ways() { return ways; },
    /** Ask how to race: by auto, by car or on foot, wherever you are now. The auto comes first; Enter takes it. */
    ask() {
      api.stop(); asking = true; el.hidden = false; end.hidden = top.hidden = true; pick.hidden = false; big.className = 'race-big'; offer(); $('.race-k').textContent = o.touch?.() ? 'Tap the road to go. Hold a side to steer.' : 'W to go, A and D to turn, S to slow down, C for the view, R to get back on the road';
    },
    /** Set you back on the way where you left it, standing still. The clock runs on. */
    back() { if (R?.state !== 'run') return; stuck = 0; const near = R.t - backAt.t < 12 && Math.abs(R.s - backAt.s) < 14; backAt = { t: R.t, s: R.s, n: near ? backAt.n + 1 : 0 }; place(Math.max(C.start.s - 5, R.s - 2 + backAt.n * 9)); // stuck at the same place again: a little further on each time
      say('Back on the road', 1.2, 'small'); },
    get on() { return !!R; }, get state() { return R?.state || ''; }, get race() { return R; }, get course() { return C; }, get route() { return via; }, routes: ROUTES, root,
    /** Choose 'court' or 'pvs'. A race that is on ends. */
    /** Put a set of things in the way, or take it out. A race that is on ends. */
    toggle(k, yes = !on.has(k)) { if (!THINGS[k] || yes === on.has(k)) return; if (R) api.stop(); if (yes) on.add(k); else on.delete(k); try { localStorage.setItem(PICKED, JSON.stringify([...on])); } catch { /* lasts until the page is closed */ } if (asking) offer(); },
    get things() { return [...on]; },
    setRoute(k) { if (k === via) return; api.stop(); choose(k); },
    /** The quickest run so far that way, as text, or ''. */
    best(k) { const t = board()[k]?.[0]?.t; return t ? clockText(t) : ''; },
    /** Begin by 'auto', 'car' or 'walk'. Vehicles are seen from behind; C goes inside. */
    start(k = 'auto') {
      asking = false; pick.hidden = true; if (o.playing && !o.playing()) o.enter(k); else if (play.kind !== k) play.go(k); type = k; build(); if (k !== 'walk' && play.view === 'in') play.setView('back'); play.guide = guide; play.hurry = true; o.onFresh?.(); stuck = 0; backAt = { t: -99, s: 0, n: 0 };
      { const T = fleet.T; if (!T.closed) { const shut = closed(ways, T.paths, C.P); T.closed = new Set(shut.map((q) => T.paths[q])); away = T.cars.filter((c) => !c.hero && T.closed.has(c.P)); for (const c of away) { c.out = true; c.wait = 1; } T.still = T.still.concat(stop, lay2()); } } if (before === null) { before = fleet.want.level; if (before === 'auto') fleet.setTraffic('normal'); } R = new Race(C, load(k)); root.visible = true; el.hidden = false; end.hidden = true; top.hidden = false; el.classList.remove('done'); place(); say('3', 1.2); o.onSignal?.('count'); shown = ''; bestP.textContent = api.best(k) ? 'Best ' + api.best(k) : '';
    },
    stop() { if (asking) { asking = false; pick.hidden = true; el.hidden = true; } if (!R) return; { const T = fleet.T; T.still = T.still.filter((b) => !stop.includes(b) && !inWay.includes(b)); T.closed = null; away.forEach((c, i) => { c.out = true; c.wait = 1 + (i * 1.7) % 24; }); away = []; } play.guide = null; play.hurry = false; R = null; pin = null; root.visible = false; el.hidden = true; for (const k in ghosts) ghosts[k].visible = false; if (before !== null) { if (fleet.want.level === 'normal') fleet.setTraffic(before); before = null; } o.onEnd?.(); },
    /** Once a frame, after play.update. */
    update(dt, t) {
      if (!R) return; const me = play.me; if (!me || play.kind !== type) return api.stop(); el.classList.toggle('waiting', R.state === 'ready'); if (me.auto && R.state !== 'done') play.auto(false);
      if (R.state === 'ready' && pin && type === 'walk') Object.assign(me, pin, { v: 0 }); else if (R.state === 'ready' && pin) { Object.assign(me, pin, { v: 0, a: 0 }); me.box = undefined; const b = fleet.T.place({ P: C.P, wb: me.wb, off: 0 }, pin.s); me.box = { e: b.e, n: b.n, c: Math.sin(pin.h), s: Math.cos(pin.h), l: me.L / 2, w: me.W / 2 }; }
      if (R.state === 'run') { stuck = play.stuck > 1 || R.off > 20 ? stuck + dt : 0; if (stuck > 3) api.back(); } lead(t, me);
      const ev = R.update(dt, me); if (ev) o.onSignal?.(ev === 'finish' ? 'done' : ev); if (ev === 'count') say(String(Math.ceil(R.left))); else if (ev === 'go') { pin = null; say('GO', 0.9, 'go'); }
      else if (ev === 'mark') { const g = R.gap; say(g === null ? clockText(R.t) : (g < 0 ? '−' : '+') + Math.abs(g).toFixed(1), 1.8, 'small ' + (g === null ? '' : g < 0 ? 'good' : 'late')); }
      else if (ev === 'finish') { const at = enterTime(type, R.t); if (R.record) save(type, R.best); say(''); list.innerHTML = WAYS.map(([w, l]) => { const L = board()[w]; return `<div${w === type ? ' class="on"' : ''}><dt aria-label="${l}">${o.icon(w)}</dt>${(w === type ? L : L.slice(0, 1)).map((x, i) => `<dd${w === type && i === at ? ' class="now"' : ''}>${clockText(x.t)}</dd>`).join('') || '<dd>–</dd>'}</div>`; }).join(''); top.hidden = true; end.hidden = false; el.classList.add('done'); $('.race-r').textContent = clockText(R.t); $('.race-s').textContent = R.record ? `Your best ${WAYS.find((w) => w[0] === type)[1]}` : `Your best ${WAYS.find((w) => w[0] === type)[1]} is ${clockText(R.best.time)}`; play.auto(true); }
      if (saidAt > 0 && (saidAt -= dt) <= 0) big.classList.remove('on');
      if (R.state === 'run' || R.state === 'ready') { const T = clockText(R.t); if (T !== shown) { shown = T; time.textContent = T; next.textContent = R.off > 14 ? 'Back to the road' : `${R.todo.name}, ${Math.round(R.far / 10) * 10} m`; const [e, n] = C.P.at(Math.min(C.finish.s, R.s + 22)); arrow.style.transform = `rotate(${Math.atan2(e - me.e, n - me.n) - me.h}rad)`; } }
      const G = ghostOf(type), q = R.ghost(); if (G) { G.visible = !!q && Math.hypot(q.e - me.e, q.n - me.n) > 4; if (G.visible) { G.position.set(q.e, height(q.e, q.n) + 0.01, -q.n); const f = 1.2; G.rotation.set(Math.atan2(height(q.e + Math.sin(q.h) * f, q.n + Math.cos(q.h) * f) - height(q.e - Math.sin(q.h) * f, q.n - Math.cos(q.h) * f), 2 * f), -q.h, 0, 'YXZ'); } }
      root.traverse((m) => { if (m.name === 'flag') m.rotation.y = Math.sin(t * 2.1 + m.parent.position.x) * 0.35 + Math.sin(t * 5.3) * 0.08; });
    },
  };
  route(o.route || (() => { try { return localStorage.getItem(CHOICE); } catch { return null; } })() || 'court');
  el.addEventListener('click', (ev) => { const x = ev.target.closest('[data-x]'); if (x) { api.toggle(x.dataset.x); return; } const v = ev.target.closest('[data-v]'); if (v) { choose(v.dataset.v); offer(); return; } const b = ev.target.closest('[data-r]'); if (!b) return; if (b.dataset.r === 'again') api.start(type); else if (b.dataset.r === 'leave') api.stop(); else { b.blur(); api.start(b.dataset.r); } });
  addEventListener('keydown', (ev) => { if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName) || ev.metaKey || ev.ctrlKey) return; if (asking) { const L = [...pick.querySelectorAll('.race-w button')], i = L.indexOf(document.activeElement), q = { ArrowRight: 1, ArrowLeft: -1 }[ev.code], w = { ArrowDown: 1, ArrowUp: -1 }[ev.code]; if (ev.code === 'Escape') api.stop(); else if (w) { ev.preventDefault(); ev.stopImmediatePropagation(); other(w); } else if (q) { ev.preventDefault(); ev.stopImmediatePropagation(); L[(i + q + L.length) % L.length].focus(); } } }, true); return api;
}
