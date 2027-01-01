// The fly-through as a film, picture by picture at a fixed step: film(o) gives a thing with frame(t), which draws the picture at second t into the page's canvas. Fetched only by whoever makes the film (index.js, fly()).
// One take of 40 seconds without a cut. Rig: a light crane with a stabilised head on a slow truck beside the photographer; the lens stands at eye level and looks at the old camera from its side first, turns to the square, goes along to the thatched house, backs away and rises slowly, and comes down to the old camera's own place.
// Everything in it depends on t alone, so the same second looks the same twice. Motion blur: several moments while a half-turn shutter is open, each with its own place in the pixel and its own spot on the disc of the sun, so edges and shadows are soft as well.
import * as THREE from 'three';
import { PHOTO, PITCH, FOV, ground } from './field.js';
import { Print } from '../print.js';

export const FPS = 30, LONG = 39.9, /** the second in which the plate is exposed: from then on the picture stands still */ SHOT = 35.4, BROWN = [35.5, 37], /** the lens is set down where the picture was taken from */ DOWN = 35.2, /** from then on the old camera and the photographer lie behind the lens with their shadows; they are taken away, for the lens comes back to their place */ GONE = 6.9;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); }, lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;

/** The way: [second, u, d, height above the photographer's ground, what it looks at: u, d, h, focal length as an upright angle]. Between two lines it runs smoothly; the first and the last are at rest. */
export const WAY = [
  [0, 3.0, -1.1, 1.46, -0.1, 0.3, 1.0, 35],
  [2.6, 2.86, -0.95, 1.47, -0.08, 0.36, 1.03, 35.5],
  [5.4, 2.05, 0.8, 1.5, -0.3, 4.6, 1.35, 42],
  [8.2, 2.2, 3.6, 1.53, 1.0, 13, 1.5, 44],
  [10.6, 2.35, 6.6, 1.53, 1.5, 15, 1.5, 44],
  [12.8, 2.0, 9.8, 1.48, 1.5, 17, 1.4, 44],
  [15, 1.75, 13.1, 1.42, 1.0, 18, 1.25, 44],
  [17.2, 1.35, 15.75, 1.38, 0.0, 18.0, 1.1, 44],
  [19.3, 0.35, 16.1, 1.36, -1.0, 18.5, 1.1, 44],
  [21.6, 0.05, 15.75, 1.55, -1.3, 19.3, 1.5, 44],
  [24.2, 0.6, 13.9, 2.9, -0.6, 21, 2.7, 44],
  [26.8, 0.45, 10.6, 4.9, 0.4, 24, 3.0, 45],
  [29.4, 0.2, 7.2, 5.6, 0.8, 24, 1.7, 45],
  [32.2, 0.05, 3.4, 3.8, 0.3, 21, 2.0, 41],
  [DOWN, 0, 0, PHOTO.eye, 0, 20, PHOTO.eye + 20 * Math.tan(PITCH), FOV],
  [LONG, 0, 0, PHOTO.eye, 0, 20, PHOTO.eye + 20 * Math.tan(PITCH), FOV],
];
/** A line through the points that never overshoots (Fritsch and Carlson), at rest at both ends. */
function course(k) { const T = WAY.map((q) => q[0]), Y = WAY.map((q) => q[k]), n = T.length, S = [], M = [0]; for (let i = 0; i < n - 1; i++) S.push((Y[i + 1] - Y[i]) / (T[i + 1] - T[i])); for (let i = 1; i < n - 1; i++) { const a = S[i - 1], b = S[i]; if (a * b <= 0) { M.push(0); continue; } const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; M.push((w1 + w2) / (w1 / a + w2 / b)); } M.push(0); return (t) => { t = Math.max(T[0], Math.min(T[n - 1], t)); let i = 0; while (i < n - 2 && T[i + 1] < t) i++; const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * Y[i] + (x3 - 2 * x2 + x) * h * M[i] + (-2 * x3 + 3 * x2) * Y[i + 1] + (x3 - x2) * h * M[i + 1]; }; }
const LINE = [1, 2, 3, 4, 5, 6, 7].map(course);
/** The same, weighed down: the mean of the second and a half round t, so that nothing starts or stops with a jerk. */
const heavy = (f, t, w = 0.75) => { let s = 0, k = 0; for (let i = -10; i <= 10; i++) { const x = i / 10, g = Math.cos(x * Math.PI / 2) ** 2; s += f(t + x * w) * g; k += g; } return s / k; };
/** Slow swaying of a crane arm and its operator: a few millimetres and tenths of a degree, never quick, gone where the camera is set down. */
const sway = (t, a) => Math.sin(t * 0.83 + a) * 0.5 + Math.sin(t * 0.47 + a * 2.7) * 0.8 + Math.sin(t * 1.37 + a * 5.1) * 0.22;
/** Where the lens is at second t: { p: [u, d, h], turn, pitch, roll, fov }. */
export function lens(t) {
  const down = ss(DOWN, DOWN - 2, t) /* 1 on the way, 0 when it is set down */, w = 0.75 * Math.min(1, Math.max(0, (DOWN - t) / 0.75) + (t > DOWN ? 0 : 0.0001)), q = LINE.map((f) => (t >= DOWN ? f(DOWN) : heavy(f, t, Math.max(0.05, w)))), [u, d, h, a, b, c, fov] = q, L = 0.55 + 0.45 * ss(0, 3, t);
  const p = [u + 0.012 * sway(t, 1) * down * L, d + 0.01 * sway(t, 2.2) * down * L, h + 0.011 * sway(t, 3.1) * down * L];
  // the operator leads a little late: the look lags a third of a second behind and swings slightly past where the way bends most
  const late = t < DOWN - 0.4 ? [3, 4, 5].map((i) => heavy(LINE[i], t - 0.3 * down, Math.max(0.05, w))) : [a, b, c], A = [lerp(a, late[0], down), lerp(b, late[1], down), lerp(c, late[2], down)];
  return { p, turn: Math.atan2(A[0] - p[0], A[1] - p[1]) + 0.0042 * sway(t * 0.9, 4.4) * down, pitch: Math.atan2(A[2] - p[2], Math.hypot(A[0] - p[0], A[1] - p[1])) + 0.0034 * sway(t * 0.8, 0.6) * down, roll: 0.0032 * sway(t * 0.7, 5.9) * down, fov };
}
/** Seconds after the picture was taken, for the people: before it below 0, and still from the moment on. */
export const clockOf = (t) => Math.min(0, t - SHOT);

/** Rays from the lens on its whole way: { t, metres, what } of the closest thing, and every place closer than `spare`. people(t) puts everybody where they are then. */
export function clear({ meshes, P, spare = 0.4, step = 0.1 }) {
  const R = new THREE.Raycaster(), o = new THREE.Vector3(), v = new THREE.Vector3(), bad = []; let least = { metres: 99 }; const dirs = []; for (let i = 0; i < 42; i++) { const y = 1 - 2 * (i + 0.5) / 42, a = i * 2.39996, q = Math.sqrt(1 - y * y); dirs.push([Math.cos(a) * q, y, Math.sin(a) * q]); }
  // of things that stand in hundreds only those close to the way are asked, or this would take an hour
  R.layers.enableAll(); const way = []; for (let t = 0; t < DOWN - 0.1; t += 0.25) { const { p } = lens(t); way.push(new THREE.Vector3(p[0], p[2], -p[1])); } const M = new THREE.Matrix4(), c = new THREE.Vector3(); let asked = 0; meshes = meshes.map((m) => { if (!m.isInstancedMesh) { asked++; return m; } m.geometry.computeBoundingSphere(); const S = m.geometry.boundingSphere, near = []; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); c.copy(S.center).applyMatrix4(M); const r = S.radius * M.getMaxScaleOnAxis() + 1.6; if (way.some((w) => w.distanceToSquared(c) < r * r)) near.push(M.clone()); } if (!near.length) return null; const I = new THREE.InstancedMesh(m.geometry, m.material, near.length); near.forEach((q, i) => I.setMatrixAt(i, q)); I.name = m.name; I.updateMatrixWorld(true); asked += near.length; return I; }).filter(Boolean);
  for (let t = 0; t < DOWN - 0.1; t += step) { const { p } = lens(t); P.at(clockOf(t)); P.folk.root.updateMatrixWorld(true); o.set(p[0], p[2], -p[1]); let m = p[2] - ground(p[0], p[1]), what = 'ground'; R.near = 0; R.far = Math.min(1.6, least.metres + 0.3); for (const d of dirs) { R.set(o, v.set(...d)); for (const x of R.intersectObjects(meshes, false)) if (x.distance < m && !(t > GONE && /^then-camera/.test(x.object.name)) /* gone since the lens passed it */) { m = x.distance; what = x.object.name || 'thing'; } }
    for (const x of P.folk.crowd.people) { if (x.p.photographer && P.looking) continue; const top = x.now + x.p.H + (x.p.id === 'patterned' ? 0.3 : 0), hy = Math.max(0, p[2] - top), e = Math.max(0, Math.hypot(p[0] - x.e, p[1] - x.n) - 0.24), q = Math.hypot(e, hy); if (q < m) { m = q; what = x.p.id; } }
    if (m < least.metres) least = { t: +t.toFixed(1), metres: m, what }; if (m < spare) bad.push([+t.toFixed(1), +m.toFixed(2), what]); }
  return { least, bad, asked };
}

const FLAT = { vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', depthTest: false, depthWrite: false, toneMapped: false };
/** o: { D: the page's own things (renderer, scene, camera, composer, env), open: the old view on the screen, sun, moments: pictures in one }. */
export function film({ D: G, open, sun, clock, moments = 12 }) {
  const { renderer, scene, camera, composer, env } = G, { P, world, base } = open.parts, [first, ao, cinema, ...last] = composer.passes, A = open.view.heading * D, W = renderer.domElement.width, H = renderer.domElement.height; open.film(true);
  const T = (type, depth = false) => new THREE.WebGLRenderTarget(W, H, { type, depthBuffer: depth }), one = T(THREE.HalfFloatType), two = T(THREE.HalfFloatType), sum = T(THREE.FloatType), done = T(THREE.HalfFloatType), side = T(THREE.HalfFloatType), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new THREE.Scene(); quad.frustumCulled = false; page.add(quad);
  const addUp = new THREE.ShaderMaterial({ ...FLAT, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, uniforms: { t: { value: null }, k: { value: 1 } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ vec3 c=texture2D(t,vUv).rgb; gl_FragColor=vec4(min(c,vec3(12.))*k,1.); }' }), copy = new THREE.ShaderMaterial({ ...FLAT, uniforms: { t: { value: null } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,1.); }' }), fade = new THREE.ShaderMaterial({ ...FLAT, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, asp: { value: W / H }, pa: { value: PHOTO.w / PHOTO.h } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D a,b; uniform float k,asp,pa; void main(){ vec3 c=mix(texture2D(a,vUv).rgb,texture2D(b,vUv).rgb,k); /* outside the cut of the photograph it grows darker */ float x=abs(vUv.x-.5)*asp/pa*2.; c*=1.-.93*k*smoothstep(.998,1.002,x); gl_FragColor=vec4(c,1.); }' });
  const go = (m, to, clear = false) => { quad.material = m; renderer.setRenderTarget(to); if (clear) { renderer.setClearColor(0, 0); renderer.clear(); } const auto = renderer.autoClear; renderer.autoClear = false; renderer.render(page, cam); renderer.autoClear = auto; }, turn = new THREE.Euler(0, 0, 0, 'YXZ'), dir = sun.userData.dir.clone(), S1 = new THREE.Vector3(1, 0, 0).cross(dir).normalize(), S2 = dir.clone().cross(S1), focus = new THREE.Vector3(), print = new Print(); print.setSize(W, H);
  /* edges of shadows grow soft by the disc of the sun here; the five dots of the live view would leave a grid on folded cloth */ const edge = sun.shadow.radius; sun.shadow.radius = 0.7; const keep = { smooth: cinema.on.smooth, drive: cinema.on.drive, blur: cinema.on.blur }; Object.assign(cinema.on, { smooth: false, blur: false, drive: 0 }); let dots = 0; const shift = cinema.shift; cinema.shift = function () { shift.call(cinema); cinema.o.air.stir.value = 5.588238 * dots; }; /* another pattern of dots in the soft shadows for every moment, so that together they melt */
  // the shading of corners looks round every spot in directions from a small square of numbers; the square is moved on for every moment, or its pattern would stay in the picture as dots
  const squares = Object.values(ao).filter((m) => m?.isMaterial && m.uniforms?.tNoise?.value?.image?.data).map((m) => { const t = m.uniforms.tNoise, was = t.value, { data, width: w, height: h } = was.image, all = []; for (let i = 0; i < w * h && i < 25; i++) { const d = new data.constructor(data.length), c = data.length / w / h, dx = (i * 2) % w, dy = (i + Math.floor(i / h)) % h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < c; k++) d[(y * w + x) * c + k] = data[(((y + dy) % h) * w + (x + dx) % w) * c + k]; const q = new THREE.DataTexture(d, w, h, was.format, was.type); /* not a clone: clones share their numbers */ for (const k2 of ['wrapS', 'wrapT', 'minFilter', 'magFilter']) q[k2] = was[k2]; q.needsUpdate = true; all.push(q); } return { t, was, all }; });
  /** Radical inverse: places spread evenly, the same every time. */ const inv = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function moment(t, k, n) {
    dots = k % 64; for (const q of squares) q.t.value = q.all[k % q.all.length];     const q = lens(t), [e, m] = world(q.p[0], q.p[1]); clock.uT.value = 1e3; clock.uTime.value = 40 + Math.min(t, SHOT); P.at(clockOf(t)); P.through(t > GONE /* the lens has passed the camera; when it comes back to the same place there must be none */);
    camera.position.set(e, base + q.p[2], -m); turn.set(q.pitch, -(A + q.turn), q.roll); camera.quaternion.setFromEuler(turn); camera.fov = q.fov; camera.aspect = W / H; camera.near = 0.06; camera.setViewOffset(W, H, inv(k + 1, 2) - 0.5, inv(k + 1, 3) - 0.5, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    P.root.traverse((x) => { if (x.layers.mask !== 1 << 6) x.layers.set(6); }); const [fe, fn] = world(0, 9); focus.set(fe, 0, -fn); const a = inv(k + 1, 5) * 2 * Math.PI, r = Math.sqrt((k + 0.5) / n) * 0.0075 /* the disc of the sun in hazy air, radians */; sun.userData.dir = dir.clone().addScaledVector(S1, Math.cos(a) * r).addScaledVector(S2, Math.sin(a) * r).normalize(); env.update(1 / FPS, focus); scene.environmentIntensity *= P.sun.shade;
    cinema.i = (cinema.i + 1) % 1024; const mask = camera.layers.mask; camera.layers.set(6); try { first.renderToScreen = false; first.render(renderer, one); let src = one, to = two; if (ao.enabled) { ao.renderToScreen = false; ao.render(renderer, to, src, 0.03, false); if (ao.needsSwap) [src, to] = [to, src]; } cinema.renderToScreen = false; cinema.render(renderer, to, src, 0.03, false); addUp.uniforms.t.value = to.texture; } finally { camera.layers.mask = mask; } addUp.uniforms.k.value = 1 / n; go(addUp, sum, k === 0);
  }
  /** Draws second t. n: moments in this picture. */
  function frame(t, n = moments) {
    const still = t > SHOT, open_ = still ? 0 : 0.5 / FPS; for (let k = 0; k < n; k++) moment(t + open_ * ((k + inv(k + 1, 7) * 0.6 + 0.2) / n - 0.5), k, n); camera.clearViewOffset(); copy.uniforms.t.value = sum.texture; go(copy, done); let src = done, to = side;
    for (const p of last) { if (!p.enabled) continue; p.renderToScreen = false; p.render(renderer, to, src, 0.03, false); if (p.needsSwap) [src, to] = [to, src]; }
    const k = ss(...BROWN, t); if (k > 0) { print.renderToScreen = false; const spare = src === one ? two : one; print.render(renderer, spare, src); fade.uniforms.a.value = src.texture; fade.uniforms.b.value = spare.texture; fade.uniforms.k.value = k; go(fade, null); } else { copy.uniforms.t.value = src.texture; go(copy, null); }
    renderer.getContext().finish();
  }
  return { frame, squares: squares.length, end() { sun.shadow.radius = edge; Object.assign(cinema.on, keep); delete cinema.shift; for (const q of squares) { q.t.value = q.was; for (const t of q.all) t.dispose(); } sun.userData.dir = dir; for (const t of [one, two, sum, done, side]) t.dispose(); for (const m of [addUp, copy, fade]) m.dispose(); print.dispose(); open.film(false); } };
}
