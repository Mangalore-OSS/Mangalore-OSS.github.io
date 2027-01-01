// The film of Light House Hill, picture by picture at a fixed step: film(o) gives a thing with frame(t), which draws the picture at second t into the page's canvas. Upright, 1080 x 1920. Fetched only by whoever makes the film (index.js, fly()).
// One take of 35 seconds without a cut. Rig: a stabilised head on a light cable camera; it begins behind the photographer at the height of their eyes, passes the camera, goes over the grass to the broken side of the plinth, round its corner to the low door, up along the column to the gallery, looks out to the sea, and comes back down to the spot of the lens.
// Everything in it depends on t alone, so the same second looks the same twice. Several moments while a half-turn shutter is open, each with its own place in the pixel, on the disc of the sun and in the opening of the lens: movement, edges, shadows and distance are soft as in a real camera. The drawing of the moments is that of ../hampankatta/fly.js, with this view's way and lens.
import * as THREE from 'three';
import { PHOTO, ASPECT, SHIFT, FOV, ground, wall } from './field.js';
import { Print } from './print.js';

export const FPS = 30, LONG = 35, /** the second in which the plate is exposed: from then on the picture stands still */ SHOT = 31, BROWN = [31.1, 32], /** from here every picture is the same */ HOLD = 32.05, /** the lens has passed the camera */ PAST = 5.6;
const END = 30.9, APERTURE = 0.0045, D = Math.PI / 180, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); }, lerp = (a, b, t) => a + (b - a) * t;
/** How broad the postcard is in a picture of w x h dots. */
const CUT = (w, h) => Math.min(w, h * ASPECT), W0 = 1080, H0 = 1920, FULL = 2 * Math.atan(Math.tan(FOV * D / 2) * H0 * ASPECT / CUT(W0, H0)) / D;

/** The way: [second, u, d, height, where it looks: degrees to the right of the way the postcard looks, degrees up, upright angle, metres in focus, front pushed up 0 to 1]. Between two lines it runs smoothly; the first and the last are at rest. */
export const WAY = [
  [0, 1.3, -5.4, 1.62, -8.5, 3, 54, 5, 0],
  [2, 1.3, -4.8, 1.6, -8, 3.4, 54, 5, 0],
  [4.8, 1.58, -0.4, 1.55, -3.5, 5, 54, 14, 0],
  [7.2, 1.7, 9, 1.5, -2, 5.5, 54, 34, 0],
  [9.4, 2.2, 22, 1.42, -3, 6, 54, 24, 0],
  [11.3, 3.7, 34.2, 1.36, -9, 3, 54, 11, 0],
  [13, 5, 42, 1.55, -37, -1, 54, 4.6, 0],
  [14.8, ...wall(4.05, -2.5), 2.85, -84, -4, 54, 3.4, 0],
  [16, ...wall(3.9, -2.9), 3.7, -84, 8, 54, 3.6, 0],
  [17.9, ...wall(2.9, -5.2), 9.6, -72, 24, 55, 6, 0],
  [20, ...wall(2.2, -4.7), 18.3, -97, 1, 55, 6, 0],
  [21.7, ...wall(0.2, -4.2), 19.9, -122, 0.5, 54, 90, 0],
  [23.6, ...wall(-2.4, -4.6), 19.9, -134, 1, 50, 300, 0],
  [25.6, -3.3, 32, 17, -92, -4, 52, 120, 0],
  [27.6, -3.2, 15.5, 9.4, -36, -3, 52, 50, 0.15],
  [29.4, -1.2, 3.4, 3.2, -7, 0.5, FULL, 46, 0.8],
  [SHOT - 0.1, 0, 0, PHOTO.eye, 0, 0, FULL, 46, 1],
  [LONG, 0, 0, PHOTO.eye, 0, 0, FULL, 46, 1],
];
/** A line through the points that never overshoots (Fritsch and Carlson), at rest at both ends. */
function course(k) { const T = WAY.map((q) => q[0]), Y = WAY.map((q) => q[k]), n = T.length, S = [], M = [0]; for (let i = 0; i < n - 1; i++) S.push((Y[i + 1] - Y[i]) / (T[i + 1] - T[i])); for (let i = 1; i < n - 1; i++) { const a = S[i - 1], b = S[i]; if (a * b <= 0) { M.push(0); continue; } const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; M.push((w1 + w2) / (w1 / a + w2 / b)); } M.push(0); return (t) => { t = Math.max(T[0], Math.min(T[n - 1], t)); let i = 0; while (i < n - 2 && T[i + 1] < t) i++; const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * Y[i] + (x3 - 2 * x2 + x) * h * M[i] + (-2 * x3 + 3 * x2) * Y[i + 1] + (x3 - x2) * h * M[i + 1]; }; }
const LINE = [1, 2, 3, 4, 5, 6, 7, 8].map(course), STOP = SHOT - 0.1;
/** The same, weighed down: the mean of the second and a half round t, so that nothing starts or stops with a jerk. */
const heavy = (f, t, w = 0.75) => { let s = 0, k = 0; for (let i = -10; i <= 10; i++) { const x = i / 10, g = Math.cos(x * Math.PI / 2) ** 2; s += f(t + x * w) * g; k += g; } return s / k; };
/** Slow swaying of the cable and its operator: a few millimetres and tenths of a degree, never quick, gone where the camera is set down. */
const sway = (t, a) => Math.sin(t * 0.83 + a) * 0.5 + Math.sin(t * 0.47 + a * 2.7) * 0.8 + Math.sin(t * 1.37 + a * 5.1) * 0.22;
/** Where the lens is at second t: { p: [u, d, h], turn, pitch, roll, fov, focus, open, shift }. */
export function lens(t) {
  const down = ss(STOP, STOP - 2.2, t) /* 1 on the way, 0 when it is set down */, w = Math.max(0.05, 0.75 * Math.min(1, Math.max(0, (STOP - t) / 0.75))), at = Math.min(t, STOP), m = LINE.map((f) => (t >= STOP ? f(STOP) : heavy(f, at, w))), L = 0.55 + 0.45 * ss(0, 3, t);
  const p = [m[0] + 0.014 * sway(t, 1) * down * L, m[1] + 0.012 * sway(t, 2.2) * down * L, m[2] + 0.013 * sway(t, 3.1) * down * L];
  // the operator turns a little late and swings slightly past; focus is pulled by hand and comes later still
  const late = (i, s) => lerp(m[i], heavy(LINE[i], Math.min(at, STOP) - s * down, w), down), turn = late(3, 0.22) + 0.09 * (late(3, 0.22) - late(3, 0.5)) * down, pitch = late(4, 0.26);
  return { p, turn: turn * D + 0.0045 * sway(t * 0.9, 4.4) * down, pitch: pitch * D + 0.0036 * sway(t * 0.8, 0.6) * down, roll: 0.0034 * sway(t * 0.7, 5.9) * down, fov: m[5], focus: Math.max(1.2, late(6, 0.35) * (1 + 0.03 * sway(t * 1.3, 2.9) * down)), open: 1 - 0.6 * ss(28, 30.5, t), shift: m[7] };
}
/** Seconds after the picture was taken, for the people: before it below 0, and still from the moment on. */
export const clockOf = (t) => Math.min(0, t - SHOT);

/** Rays from the lens on its whole way: { t, metres, what } of the closest thing, and every place closer than `spare`. people(t) puts everybody where they are then. */
export function clear({ meshes, P, spare = 0.4, step = 0.1 }) {
  const R = new THREE.Raycaster(), o = new THREE.Vector3(), v = new THREE.Vector3(), bad = []; let least = { metres: 99 }; const dirs = []; for (let i = 0; i < 42; i++) { const y = 1 - 2 * (i + 0.5) / 42, a = i * 2.39996, q = Math.sqrt(1 - y * y); dirs.push([Math.cos(a) * q, y, Math.sin(a) * q]); }
  // of things that stand in hundreds only those close to the way are asked, or this would take an hour
  R.layers.enableAll(); const way = []; for (let t = 0; t < END; t += 0.25) { const { p } = lens(t); way.push(new THREE.Vector3(p[0], p[2], -p[1])); } const M = new THREE.Matrix4(), c = new THREE.Vector3(); let asked = 0; meshes = meshes.map((m) => { if (!m.isInstancedMesh) { asked++; return m; } m.geometry.computeBoundingSphere(); const S = m.geometry.boundingSphere, near = []; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); c.copy(S.center).applyMatrix4(M); const r = S.radius * M.getMaxScaleOnAxis() + 1.6; if (way.some((w) => w.distanceToSquared(c) < r * r)) near.push(M.clone()); } if (!near.length) return null; const I = new THREE.InstancedMesh(m.geometry, m.material, near.length); near.forEach((q, i) => I.setMatrixAt(i, q)); I.name = m.name; I.updateMatrixWorld(true); asked += near.length; return I; }).filter(Boolean);
  for (let t = 0; t < END; t += step) { const { p } = lens(t); P.at(clockOf(t)); P.folk.root.updateMatrixWorld(true); o.set(p[0], p[2], -p[1]); let m = p[2] - ground(p[0], p[1]), what = 'ground'; R.near = 0; R.far = Math.min(1.6, least.metres + 0.3); for (const d of dirs) { R.set(o, v.set(...d)); for (const x of R.intersectObjects(meshes, false)) if (x.distance < m && !(t > PAST && /^then-camera/.test(x.object.name)) /* gone since the lens passed it */) { m = x.distance; what = x.object.name || 'thing'; } }
    for (const x of P.folk.crowd.people) { if (x.p.photographer && t > PAST) continue; const top = x.now + x.p.H + (x.p.has === 'load' ? 0.25 : 0), hy = Math.max(0, p[2] - top), e = Math.max(0, Math.hypot(p[0] - x.e, p[1] - x.n) - 0.24), q = Math.hypot(e, hy); if (q < m) { m = q; what = x.p.id; } }
    if (m < least.metres) least = { t: +t.toFixed(1), metres: m, what }; if (m < spare) bad.push([+t.toFixed(1), +m.toFixed(2), what]); }
  return { least, bad, asked };
}

const FLAT = { vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', depthTest: false, depthWrite: false, toneMapped: false };
/** o: { D: the page's own things (renderer, scene, camera, composer, env), open: the old view on the screen, sun, moments: pictures in one }. */
export function film({ D: G, open, sun, clock, moments = 12 }) {
  const { renderer, scene, camera, composer, env } = G, { P, world, base } = open.parts, [first, ao, cinema, ...last] = composer.passes, A = open.view.heading * D, W = renderer.domElement.width, H = renderer.domElement.height; open.film(true);
  // the soft shading of corners cannot tell heights apart far out and draws rows of dots on the sea: for the film it ends at 150 m, and is put back at the end
  sun.shadow.autoUpdate = true; const aoMat = ao.gtaoMaterial, aoWas = aoMat?.fragmentShader; if (aoMat) { aoMat.fragmentShader = aoWas.replace('gl_FragColor = FRAGMENT_OUTPUT;', 'ao = mix(ao, 1., smoothstep(70., 150., -viewPos.z)); gl_FragColor = FRAGMENT_OUTPUT;'); aoMat.needsUpdate = true; }
  const T = (type, depth = false) => new THREE.WebGLRenderTarget(W, H, { type, depthBuffer: depth }), one = T(THREE.HalfFloatType), two = T(THREE.HalfFloatType), sum = T(THREE.FloatType), done = T(THREE.HalfFloatType), side = T(THREE.HalfFloatType), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new THREE.Scene(); quad.frustumCulled = false; page.add(quad);
  const addUp = new THREE.ShaderMaterial({ ...FLAT, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, uniforms: { t: { value: null }, k: { value: 1 } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ vec3 c=texture2D(t,vUv).rgb; gl_FragColor=vec4(min(c,vec3(12.))*k,1.); }' }), copy = new THREE.ShaderMaterial({ ...FLAT, uniforms: { t: { value: null } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,1.); }' }), fade = new THREE.ShaderMaterial({ ...FLAT, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, cut: { value: new THREE.Vector2(CUT(W, H) / W, CUT(W, H) / ASPECT / H) } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D a,b; uniform float k; uniform vec2 cut; void main(){ vec3 c=mix(texture2D(a,vUv).rgb,texture2D(b,vUv).rgb,k); /* outside the cut of the postcard it grows dark, like the page of an album */ vec2 x=abs(vUv-.5)/cut*2.; c=mix(c,vec3(.052,.043,.04),k*max(smoothstep(.9985,1.0015,x.x),smoothstep(.9985,1.0015,x.y))); gl_FragColor=vec4(c,1.); }' });
  const go = (m, to, clear = false) => { quad.material = m; renderer.setRenderTarget(to); if (clear) { renderer.setClearColor(0, 0); renderer.clear(); } const auto = renderer.autoClear; renderer.autoClear = false; renderer.render(page, cam); renderer.autoClear = auto; }, turn = new THREE.Euler(0, 0, 0, 'YXZ'), dir = sun.userData.dir.clone(), S1 = new THREE.Vector3(1, 0, 0).cross(dir).normalize(), S2 = dir.clone().cross(S1), focus = new THREE.Vector3(), print = new Print(); print.setSize(W, H);
  /* edges of shadows grow soft by the disc of the sun here; the five dots of the live view would leave a grid on folded cloth */ const edge = sun.shadow.radius; sun.shadow.radius = 0.7; const keep = { smooth: cinema.on.smooth, drive: cinema.on.drive, blur: cinema.on.blur, contact: cinema.on.contact }; Object.assign(cinema.on, { smooth: false, blur: false, drive: 0, contact: false /* the short shadows worked out in the finished picture also darken what looks away from the sun, and drew a hard upright edge on the round column */ }); let dots = 0; const shift = cinema.shift; cinema.shift = function () { shift.call(cinema); cinema.o.air.stir.value = 5.588238 * dots; }; /* another pattern of dots in the soft shadows for every moment, so that together they melt */
  // the shading of corners looks round every spot in directions from a small square of numbers; the square is moved on for every moment, or its pattern would stay in the picture as dots
  const squares = Object.values(ao).filter((m) => m?.isMaterial && m.uniforms?.tNoise?.value?.image?.data).map((m) => { const t = m.uniforms.tNoise, was = t.value, { data, width: w, height: h } = was.image, all = []; for (let i = 0; i < w * h && i < 25; i++) { const d = new data.constructor(data.length), c = data.length / w / h, dx = (i * 2) % w, dy = (i + Math.floor(i / h)) % h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < c; k++) d[(y * w + x) * c + k] = data[(((y + dy) % h) * w + (x + dx) % w) * c + k]; const q = new THREE.DataTexture(d, w, h, was.format, was.type); /* not a clone: clones share their numbers */ for (const k2 of ['wrapS', 'wrapT', 'minFilter', 'magFilter']) q[k2] = was[k2]; q.needsUpdate = true; all.push(q); } return { t, was, all }; });
  /** Radical inverse: places spread evenly, the same every time. */ const inv = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function moment(t, k, n) {
    dots = k % 64; for (const q of squares) q.t.value = q.all[k % q.all.length];     const q = lens(t), [e, m] = world(q.p[0], q.p[1]); clock.uT.value = 1e3; clock.uTime.value = 40 + Math.min(t, SHOT); P.at(clockOf(t)); P.through(t > PAST /* the lens has passed the camera; when it comes back to the same place there must be none */);
    // the lens has a size: for every moment it stands at another spot of its opening and looks at the same point in focus, so what is nearer or further grows soft
    const w = inv(k + 1, 11) * 2 * Math.PI, o = Math.sqrt((k + 0.5) / n) * APERTURE * q.open, x = o * Math.cos(w), y = o * Math.sin(w); camera.position.set(e, base + q.p[2], -m); turn.set(q.pitch, -(A + q.turn), q.roll); camera.quaternion.setFromEuler(turn); camera.translateX(x); camera.translateY(y); camera.fov = q.fov; camera.aspect = W / H; camera.near = 0.06; const px = H / 2 / Math.tan(q.fov * D / 2) / q.focus; camera.setViewOffset(W, H, inv(k + 1, 2) - 0.5 - x * px, inv(k + 1, 3) - 0.5 + y * px - q.shift * SHIFT * CUT(W, H) / ASPECT, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    P.root.traverse((x) => { if (x.layers.mask !== 1 << 6) x.layers.set(6); }); const [fe, fn] = world(0, P.focus); focus.set(fe, 0, -fn); const a = inv(k + 1, 5) * 2 * Math.PI, r = Math.sqrt((k + 0.5) / n) * 0.0075 /* the disc of the sun in hazy air, radians */; sun.userData.dir = dir.clone().addScaledVector(S1, Math.cos(a) * r).addScaledVector(S2, Math.sin(a) * r).normalize(); env.update(1 / FPS, focus); scene.environmentIntensity *= P.sun.shade;
    cinema.i = (cinema.i + 1) % 1024; const mask = camera.layers.mask; camera.layers.set(6); try { first.renderToScreen = false; first.render(renderer, one); let src = one, to = two; if (ao.enabled) { ao.renderToScreen = false; ao.render(renderer, to, src, 0.03, false); if (ao.needsSwap) [src, to] = [to, src]; } cinema.renderToScreen = false; cinema.render(renderer, to, src, 0.03, false); addUp.uniforms.t.value = to.texture; } finally { camera.layers.mask = mask; } addUp.uniforms.k.value = 1 / n; go(addUp, sum, k === 0);
  }
  /** Draws second t. n: moments in this picture. */
  function frame(t, n = moments) {
    const still = t > SHOT, open_ = still ? 0 : 0.5 / FPS; for (let k = 0; k < n; k++) moment(t + open_ * ((k + inv(k + 1, 7) * 0.6 + 0.2) / n - 0.5), k, n); camera.view = null; copy.uniforms.t.value = sum.texture; go(copy, done); let src = done, to = side;
    for (const p of last) { if (!p.enabled) continue; p.renderToScreen = false; p.render(renderer, to, src, 0.03, false); if (p.needsSwap) [src, to] = [to, src]; }
    const k = ss(...BROWN, t); if (k > 0) { print.renderToScreen = false; const spare = src === one ? two : one; print.render(renderer, spare, src); fade.uniforms.a.value = src.texture; fade.uniforms.b.value = spare.texture; fade.uniforms.k.value = k; go(fade, null); } else { copy.uniforms.t.value = src.texture; go(copy, null); }
    renderer.getContext().finish();
  }
  return { frame, squares: squares.length, end() { if (aoMat) { aoMat.fragmentShader = aoWas; aoMat.needsUpdate = true; } sun.shadow.radius = edge; Object.assign(cinema.on, keep); delete cinema.shift; for (const q of squares) { q.t.value = q.was; for (const t of q.all) t.dispose(); } sun.userData.dir = dir; for (const t of [one, two, sum, done, side]) t.dispose(); for (const m of [addUp, copy, fade]) m.dispose(); print.dispose(); open.film(false); } };
}
