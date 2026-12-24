// What the mirrors of the vehicle you sit in show. One wide picture backwards from its tail, small, drawn again every few frames, and every mirror cuts its own piece out of it.
// Only on computers, only from inside. A mirror is a flat mesh named 'mirror' that faces the back; userData.sees = [direction (radians, + to the right), its width, its height (both radians), how far up].
import * as THREE from 'three';

const WIDE = 1024, TALL = 320, FOV = 36, EVERY = 3;
/** How far a kind of mirror sees when it does not say so itself. */
const plain = (m) => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y, k = 0.62 / Math.max(w, 0.2); return [m.position.x > 0.2 ? 0.16 : m.position.x < -0.2 ? -0.16 : 0, Math.min(0.9, w * k * 1.1), Math.min(0.42, h * k * 1.1), -0.03]; };
/** o: { renderer, scene, air: AIR of src/reveal.js } */
export function buildRearView({ renderer, scene, air }) {
  const rt = new THREE.WebGLRenderTarget(WIDE, TALL, { type: THREE.HalfFloatType, samples: 2 }), cam = new THREE.PerspectiveCamera(FOV, WIDE / TALL, 0.3, 260), tv = Math.tan(FOV * Math.PI / 360), th = tv * WIDE / TALL, tail = new THREE.Vector3(), qb = new THREE.Quaternion(), about = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), glass = new Map(); let n = 0, fresh = false;
  const pane = (m) => { const mat = new THREE.ShaderMaterial({ toneMapped: false, fog: false, uniforms: { t: { value: rt.texture }, sees: { value: new THREE.Vector4(...(m.userData.sees || plain(m))) }, tn: { value: new THREE.Vector2(th, tv) } },
    vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec4 sees; uniform vec2 tn; varying vec2 u; void main(){ float a=sees.x+u.x*sees.y*.5, p=sees.w+u.y*sees.z*.5; vec2 q=vec2(-sin(a)/cos(a)/tn.x, tan(p)/cos(a)/tn.y)*.5+.5; vec3 c=texture2D(t,clamp(q,.002,.998)).rgb; if(any(isnan(c))||any(isinf(c))) c=vec3(0.); float e=smoothstep(1.,.93,max(abs(u.x),abs(u.y))); gl_FragColor=vec4(min(c,vec3(60.))*vec3(.86,.9,.9)*mix(.45,1.,e),1.); }' }); mat.userData.indoor = 'all'; return { m, plain: m.material, mat }; };
  const all = (g) => { if (!glass.has(g)) { const L = []; g.traverse((m) => { if (m.name === 'mirror') L.push(pane(m)); }); glass.set(g, L); } return glass.get(g); };
  let on = null; const off = () => { if (on) for (const q of all(on)) q.m.material = q.plain; on = null; fresh = false; };
  return { rt, cam, off,
    /** hero: the vehicle's group; body: what leans and pitches with it; L: its length; high: how high the picture is taken; */
    update(hero, body, L, high) {
      if (!hero) { off(); return; } if (on !== hero) { off(); on = hero; } if (n++ % EVERY && fresh) return;
      body.updateWorldMatrix(true, false); cam.position.copy(tail.set(0, high, L / 2 + 0.12)); body.localToWorld(cam.position); body.getWorldQuaternion(qb); cam.quaternion.copy(qb).multiply(about); cam.updateMatrixWorld();
      const sh = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate, wet = air.scrOn.value, was = renderer.getRenderTarget(); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; air.scrOn.value = 0; hero.visible = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(was); hero.visible = true; air.scrOn.value = wet; renderer.shadowMap.autoUpdate = sh; renderer.shadowMap.needsUpdate = need;
      if (!fresh) { for (const q of all(hero)) q.m.material = q.mat; fresh = true; }
    } };
}
