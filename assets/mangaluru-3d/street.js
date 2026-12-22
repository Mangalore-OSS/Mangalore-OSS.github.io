// The street at City Centre on the homepage card: draws city-centre.glb, a small cut of the Mangaluru 3D scene whose light and shadows are already in its colours.
// That is why this file needs no 3D library: there are no lamps to work out, only triangles to put in the right place.
// The GLB is a normal one (positions, a texture sheet, colours, meshopt compression) and opens in any viewer that knows those extensions.
import { MeshoptDecoder } from './meshopt_decoder.mjs';

// ---- small sums ------------------------------------------------------------------------------------------------------------------
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lens = (fov, aspect, n, f) => { const k = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([k / aspect, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const look = (e, at) => { const z = norm(e.map((v, i) => v - at[i])), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]), x, y, z }; };
/** Where the camera is. t: 0..1 round its loop; mx, my: the pointer, -1..1; P: the numbers in the file. */
export function shot(t, mx, my, aspect, P) {
  const a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), tall = aspect < 0.9 ? 1 : 0;
  return { eye: [P.eye[0] + P.drift[0] * c + P.lean[0] * mx, P.eye[2] + P.drift[2] * Math.cos(a + P.phase) - P.lean[1] * my, -(P.eye[1] + P.drift[1] * s)],
    at: [P.at[0] + P.follow * c + P.turn[0] * mx + P.tall[0] * tall, P.at[2] + P.turn[1] * my + P.tall[1] * tall, -P.at[1]], fov: P.fov + P.tall[2] * tall };
}

// ---- reading the file ------------------------------------------------------------------------------------------------------------
async function read(url, signal) {
  const r = await fetch(url, { signal }); if (!r.ok) throw new Error(`${url}: ${r.status}`); const b = await r.arrayBuffer(), h = new DataView(b); if (h.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB file');
  const n = h.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), bin = new Uint8Array(b, 28 + n); await MeshoptDecoder.ready;
  const view = (i) => { const v = J.bufferViews[i], c = v.extensions?.EXT_meshopt_compression; if (!c) return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); if (!v.data) { v.data = new Uint8Array(c.count * c.byteStride); MeshoptDecoder.decodeGltfBuffer(v.data, c.count, c.byteStride, bin.subarray(c.byteOffset, c.byteOffset + c.byteLength), c.mode, c.filter); } return v.data; };
  const picture = (t) => { const m = J.images[J.textures[t].extensions.EXT_texture_webp.source]; return createImageBitmap(new Blob([view(m.bufferView)], { type: m.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
  return { J, view, picture };
}

// ---- the vehicles: where each one is, how the road lies there
/** s metres along a lane -> { at: [x, y, z], h: heading, slope } */
function along(lane, s) { const f = Math.max(0, Math.min(lane.p.length - 1.001, s / lane.step)), i = Math.floor(f), t = f - i, a = lane.p[i], b = lane.p[i + 1], h = (k) => { const u = lane.p[Math.max(0, k - 1)], v = lane.p[Math.min(lane.p.length - 1, k + 1)]; return [Math.atan2(v[0] - u[0], u[2] - v[2]), (v[1] - u[1]) / Math.hypot(v[0] - u[0], v[2] - u[2])]; }, p = h(i), q = h(i + 1); return { at: a.map((v, k) => v + (b[k] - v) * t), h: p[0] + (q[0] - p[0]) * t, slope: p[1] + (q[1] - p[1]) * t }; }

// ---- how things are drawn ----------------------------------------------------------------------------------------------------------
const HEAD = '#version 300 es\nprecision highp float;\n';
const VS = (o) => `${HEAD}layout(location=0) in vec3 p; ${o.uv ? 'layout(location=1) in vec2 u; out vec2 vU;' : ''} ${o.col ? 'layout(location=2) in vec4 c; out vec4 vC;' : ''}
uniform mat4 pv; uniform vec4 at; ${o.sway ? 'uniform float time;' : ''}
void main(){ vec3 w=p*at.w+at.xyz; ${o.uv ? 'vU=u;' : ''} ${o.col ? 'vC=c;' : ''} ${o.sway ? 'w.xz+=vec2(.022,.015)*(sin(time*1.1+w.x*.35+w.z*.27)+.5*sin(time*2.7+w.x*.9+w.y*.6));' : ''} gl_Position=pv*vec4(w,1.); }`;
const KINDS = {
  sheet: [VS({ uv: 1 }), `${HEAD}in vec2 vU; uniform sampler2D t; out vec4 o; void main(){ o=vec4(texture(t,vU).rgb,1.); }`],
  cut: [VS({ uv: 1 }), `${HEAD}in vec2 vU; uniform sampler2D t; out vec4 o; void main(){ vec4 c=texture(t,vU); if(c.a<.5) discard; o=vec4(c.rgb,1.); }`],
  small: [VS({ col: 1 }), `${HEAD}in vec4 vC; out vec4 o; void main(){ o=vec4(vC.rgb,1.); }`],
  glass: [VS({ col: 1 }), `${HEAD}in vec4 vC; out vec4 o; void main(){ o=vC; }`],
  leaf: [VS({ uv: 1, col: 1, sway: 1 }), `${HEAD}in vec2 vU; in vec4 vC; uniform sampler2D t; out vec4 o; void main(){ vec4 c=texture(t,vU); float a=clamp((c.a-.42)/max(fwidth(c.a),.001)+.5,0.,1.); if(a<.02) discard; o=vec4(c.rgb*2.*vC.rgb,a); }`],
  sky: [`${HEAD}out vec2 q; void main(){ q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(q,1.,1.); }`,
    `${HEAD}in vec2 q; uniform sampler2D t; uniform vec3 X,Y,Z; uniform vec2 k; uniform vec4 box; out vec4 o; void main(){ vec3 d=normalize(X*q.x*k.x+Y*q.y*k.y-Z); vec2 a=degrees(vec2(atan(d.x,-d.z),asin(d.y))); a.x=mod(a.x+360.,360.); vec2 u=(a-box.xz)/(box.yw-box.xz); vec3 c=texture(t,vec2(u.x,1.-u.y)).rgb; o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.); }`],
};
// A vehicle was made twice, in the sun and in the shade; a small picture of where the sun reaches the road says how much of each to take.
const SUN = 'uniform sampler2D mask; uniform vec4 box; uniform vec3 sun; float lit(vec3 w,float gy){ vec2 g=w.xz-sun.xz*((w.y-gy)/sun.y); return texture(mask,(g-box.xz)/(box.yw-box.xz)).r; }', FADE = 'uniform float fade; void thin(){ if(fade<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fade) discard; }';
const CAR = (a, b, c) => [`${HEAD}layout(location=0) in vec3 p; ${a} uniform mat4 pv; uniform vec4 at, turn; uniform vec3 pos; out vec3 vW; out float vG;
void main(){ vec3 q=p*at.w+at.xyz; float f=dot(q.xz,turn.zw); q.y+=f*turn.y; float s=sin(turn.x), k=cos(turn.x); q.xz=vec2(k*q.x-s*q.z,s*q.x+k*q.z); vW=q+pos; vG=pos.y; ${b} gl_Position=pv*vec4(vW,1.); }`, `${HEAD}in vec3 vW; in float vG; out vec4 o; ${SUN} ${FADE} ${c}`];
const TWO = ['layout(location=2) in vec4 c; layout(location=3) in vec4 d; out vec4 vC, vD;', 'vC=c; vD=d;', 'in vec4 vC, vD; void main(){ thin(); o=mix(vD,vC,lit(vW,vG)); }'];
Object.assign(KINDS, {
  carsheet: CAR('layout(location=1) in vec2 u; out vec2 vU;', 'vU=u;', 'in vec2 vU; uniform sampler2D t; void main(){ thin(); vec4 a=texture(t,vU); if(a.a<.5) discard; o=vec4(mix(texture(t,vU+vec2(.5,0.)).rgb,a.rgb,lit(vW,vG)),1.); }'),
  carsmall: CAR(...TWO), carglass: CAR(...TWO),
  // what it takes away from the light on the road under it; moved a little to the eye, so that the road does not swallow it
  shadow: [`${HEAD}uniform mat4 pv; uniform vec3 pos, eye; uniform vec4 turn; uniform float R; out vec2 vU; out vec3 vW; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 d=(c*2.-1.)*R; vW=pos+vec3(d.x,dot(d,turn.zw)*turn.y,d.y); vU=c; vec4 q=pv*vec4(vW,1.), n=pv*vec4(vW+normalize(eye-vW)*.6,1.); q.z=n.z/n.w*q.w; gl_Position=q; }`, `${HEAD}in vec2 vU; in vec3 vW; out vec4 o; uniform sampler2D t; uniform vec2 row; uniform vec3 keep; ${SUN} uniform float fade; void main(){ vec2 a=texture(t,vec2(vU.x,(clamp(vU.y,.01,.99)+row.x)*row.y)).rg; vec3 k=mix(vec3(1.),keep,a.r*lit(vW,vW.y)*fade)*(1.-.62*a.g*fade); o=vec4(k,1.); }`],
});
const ORDER = ['sheet', 'small', 'cut', 'leaf', 'sky', 'shadow', 'carsheet', 'carsmall', 'glass', 'carglass'];

/**
 * Get the street ready on a canvas. Resolves when the first picture has been drawn, with { run(on), size(), dispose(), stats }.
 * o: { url, dpr: most dots per CSS pixel, area: most dots in all, fail(): called when the picture is lost later, or this machine is too slow for it, signal }
 */
export async function street(canvas, { url, dpr = 2, area = 2.2e6, fail = () => {}, signal } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) throw new Error('no WebGL2');
  let dead = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!dead) { dead = true; fail(); } }, { once: true });
  const { J, view, picture } = await read(url, signal), P = J.extras.camera, pics = await Promise.all(J.textures.map((_, i) => picture(i))); if (dead || signal?.aborted) throw new Error('gone');
  const programs = {}; for (const k of ORDER) { const p = gl.createProgram(); KINDS[k].forEach((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); programs[k] = p; }
  for (const k of ORDER) { const p = programs[k]; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ': ' + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(' ')); const at = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); } programs[k] = { p, at }; }
  const fine = gl.getExtension('EXT_texture_filter_anisotropic');
  const textures = pics.map((b, i) => { const t = gl.createTexture(), sky = i === J.extras.sky.texture; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sky ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); if (!sky) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); gl.generateMipmap(gl.TEXTURE_2D); if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return t; });
  const buffers = new Map(), buffer = (i, target) => { if (!buffers.has(i)) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, view(i), gl.STATIC_DRAW); buffers.set(i, b); } return buffers.get(i); };
  const SPOT = { POSITION: 0, TEXCOORD_0: 1, COLOR_0: 2, COLOR_1: 3 }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, parts = J.nodes.filter((n) => n.mesh !== undefined).map((n) => { const q = J.meshes[n.mesh].primitives[0], m = J.materials[q.material], v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [k, a] of Object.entries(q.attributes)) { const A = J.accessors[a]; gl.bindBuffer(gl.ARRAY_BUFFER, buffer(A.bufferView, gl.ARRAY_BUFFER)); gl.enableVertexAttribArray(SPOT[k]); gl.vertexAttribPointer(SPOT[k], SIZE[A.type], A.componentType, !!A.normalized, J.bufferViews[A.bufferView].byteStride, 0); } const I = J.accessors[q.indices]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer(I.bufferView, gl.ELEMENT_ARRAY_BUFFER)); gl.bindVertexArray(null); return { kind: m.extras.kind, v, n: I.count, type: I.componentType, at: [...n.translation, n.scale[0]], tex: m.pbrMetallicRoughness?.baseColorTexture?.index, car: n.extras?.car }; }); for (const v of J.bufferViews) delete v.data;
  const bare = gl.createVertexArray(), box = [...J.extras.sky.az, ...J.extras.sky.el], road = J.extras.traffic, stats = { triangles: parts.reduce((s, p) => s + p.n / 3, 0), ms: 0, frames: 0 };

  for (const m of road?.models || []) { const l = road.lanes[m.lane]; m.path = l; m.len = (l.p.length - 1) * l.step; m.slope = along(l, l.p.length * l.step * (m.lane === 'ks' ? 0.3 : 0.7)).slope; }
  const bind = (unit, i) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, textures[i]); gl.activeTexture(gl.TEXTURE0); };
  /** The vehicles on the road at this moment. */
  const driving = (time) => (road?.models || []).flatMap((m, i) => { const s = (time * road.speed + m.at) % road.loop; if (s > m.len) return []; const w = along(m.path, s); return [{ i, m, at: w.at, turn: [w.h - m.h, w.slope - m.slope, Math.sin(m.h), -Math.cos(m.h)], flat: [0, w.slope, Math.sin(w.h), -Math.cos(w.h)], fade: Math.max(0, Math.min(1, s / 16, (m.len - s) / 16)) }]; });

  // ---- the picture
  let W = 1, H = 1, mx = 0, my = 0, tx = 0, ty = 0, sharp = 1, clock = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; const k = Math.min(devicePixelRatio || 1, dpr, Math.sqrt(area / (w * h))) * sharp, x = Math.round(w * k), y = Math.round(h * k); if (canvas.width !== x || canvas.height !== y) { canvas.width = x; canvas.height = y; } W = x; H = y; return true; };
  function draw(time) {
    if (dead || !size()) return; const s = shot((time / P.seconds) % 1, mx, my, W / H, P), c = look(s.eye, s.at), pr = lens(s.fov, W / H, 0.4, 900), pv = mul(pr, c.m); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.POLYGON_OFFSET_FILL); gl.clearColor(0.8, 0.86, 0.92, 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    const cars = driving(time); for (const k of ORDER) { const { p, at } = programs[k]; gl.useProgram(p); if (k === 'sky') { gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(bare); gl.bindTexture(gl.TEXTURE_2D, textures[J.extras.sky.texture]); const f = Math.tan(s.fov * Math.PI / 360); gl.uniform2f(at.k, f * W / H, f); gl.uniform3fv(at.X, c.x); gl.uniform3fv(at.Y, c.y); gl.uniform3fv(at.Z, c.z); gl.uniform4fv(at.box, box); gl.drawArrays(gl.TRIANGLES, 0, 3); continue; }
      if (k === 'shadow' || k.startsWith('car')) { if (!road) continue; if (k === 'carsheet') gl.depthMask(true); gl.uniformMatrix4fv(at.pv, false, pv); bind(1, road.mask.texture); gl.uniform1i(at.mask, 1); gl.uniform4fv(at.box, road.mask.box); gl.uniform3fv(at.sun, road.sun);
        if (k === 'shadow') { gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.depthMask(false); gl.bindVertexArray(bare); gl.bindTexture(gl.TEXTURE_2D, textures[road.shadow]); gl.uniform3fv(at.eye, s.eye); gl.uniform3f(at.keep, 0.56, 0.6, 0.67); for (const c of cars) { gl.uniform3fv(at.pos, c.at); gl.uniform4fv(at.turn, c.flat); gl.uniform1f(at.R, c.m.R); gl.uniform2f(at.row, c.i, 1 / road.models.length); gl.uniform1f(at.fade, c.fade); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND); gl.depthMask(true); continue; }
        for (const c of cars) for (const q of parts) if (q.kind === k && q.car === c.i) { if (q.tex !== undefined) gl.bindTexture(gl.TEXTURE_2D, textures[q.tex]); gl.uniform4fv(at.at, q.at); gl.uniform3fv(at.pos, c.at); gl.uniform4fv(at.turn, c.turn); gl.uniform1f(at.fade, c.fade); gl.bindVertexArray(q.v); gl.drawElements(gl.TRIANGLES, q.n, q.type, 0); } continue; }
      if (k === 'leaf') gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); else gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); // soft edges for leaves
      if (k === 'glass') { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -6); /* panes lie right on what is behind them */ } gl.uniformMatrix4fv(at.pv, false, pv); if (at.time) gl.uniform1f(at.time, time);
      for (const q of parts) if (q.kind === k) { if (q.tex !== undefined) gl.bindTexture(gl.TEXTURE_2D, textures[q.tex]); gl.uniform4fv(at.at, q.at); gl.bindVertexArray(q.v); gl.drawElements(gl.TRIANGLES, q.n, q.type, 0); } }
    gl.bindVertexArray(null); stats.frames++;
  }
  // ---- the clock: it only runs while somebody can see it
  let raf = 0, last = 0, slow = 0, seen = 0, count = 0;
  /** A slow machine gets fewer dots; one that still cannot make 20 pictures a second over 4 seconds goes back to the still picture for good. Gaps of over half a second are a page that was put away, not a slow one. */
  const pace = (gap) => {
    if (gap > 500) { seen = count = slow = 0; return true; } seen += gap; count++; slow = gap > 30 ? slow + gap : Math.max(0, slow - gap); if (slow > 900 && sharp > 0.5) { sharp *= 0.8; slow = 0; }
    if (seen < 4000) return true; const enough = count / seen * 1000 >= 20; seen = count = 0; return enough;
  };
  const loop = (now) => { raf = requestAnimationFrame(loop); const gap = now - last, dt = Math.min(0.1, gap / 1000); last = now; if (!pace(gap)) { cancelAnimationFrame(raf); raf = 0; fail(); return; } clock += dt; mx += (tx - mx) * Math.min(1, dt * 2.2); my += (ty - my) * Math.min(1, dt * 2.2); draw(clock); stats.ms = stats.ms * 0.95 + dt * 50; };
  draw(0); gl.finish();
  return { stats, P, draw: (t, x = 0, y = 0) => { mx = x; my = y; draw(t); }, run(on) { if (on && !raf && !dead) { last = performance.now(); seen = count = slow = 0; raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, point(x, y) { tx = x; ty = y; }, dispose() { dead = true; if (raf) cancelAnimationFrame(raf); raf = 0; for (const t of textures) gl.deleteTexture(t); for (const b of buffers.values()) gl.deleteBuffer(b); for (const q of parts) gl.deleteVertexArray(q.v); for (const k in programs) gl.deleteProgram(programs[k].p); } };
}
