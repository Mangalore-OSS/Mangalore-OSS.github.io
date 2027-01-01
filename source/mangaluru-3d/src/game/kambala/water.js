// The flooded paddy field: brown water with silt in it that mirrors the sky, the matting and the people on the banks.
import * as THREE from 'three';
import { place } from '../../reveal.js';
import { at, POND, WATER, ROWS, LANES } from './field.js';

/** Only what carries this layer is seen in the mirror, so the city is not drawn a second time. */
export const MIRROR = 5;
export const mirrored = (root) => { root.traverse((o) => o.layers.enable(MIRROR)); return root; };

export function water({ size = 1024 } = {}) {
  const u0 = POND.u0 - 6, u1 = POND.u1 + 5, v0 = 0.6, v1 = POND.v1 + 3, NU = 60, NV = 22, pos = [], idx = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const [e, n] = at(u0 + (u1 - u0) * i / NU, v0 + (v1 - v0) * j / NV); pos.push(e, WATER, -n); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.setIndex(idx.map((_, i) => idx[i - i % 3 + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
  const rt = new THREE.WebGLRenderTarget(size, size / 2, { type: THREE.HalfFloatType, samples: 0 }), U = { uMirror: { value: rt.texture }, uMirrorM: { value: new THREE.Matrix4() }, uLaneO: { value: new THREE.Vector2(...at(0, 0)) }, uLaneW: { value: new THREE.Vector2(...at(0, 1)).sub(new THREE.Vector2(...at(0, 0))) }, uLane: { value: new THREE.Vector4(...ROWS) }, uRun: { value: [new THREE.Vector4(999, 1, 99, 0), new THREE.Vector4(999, 1, 99, 0)] } };
  const m = new THREE.MeshStandardMaterial({ color: '#8d7450', roughness: 0.5, metalness: 0, envMapIntensity: 0.12 });
  m.userData = { key: 'kambala-water', patch(sh) {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = `uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform vec2 uLaneO,uLaneW; uniform vec4 uLane,uRun[2];
      /* what a pair leaves behind it: foam that breaks up and sinks within a few seconds. x = where the pair is, y = its speed, z = seconds since it left the water, w = middle of its lane */
      float kbWake(float u,float v,int i){ vec4 r=i==0?uRun[0]:uRun[1]; float b=u-r.x; if(b<-1.||u>109.) return 0.; float age=max(b,0.)/max(r.y,2.)+r.z, wide=1.1+age*.55; return smoothstep(-1.,.4,b)*exp(-age*.42)*(1.-smoothstep(wide*.6,wide*1.25,abs(v-r.w))); }
      float kbW=0.,kbF=0.;
      vec2 kbWave(vec2 p,float t){ vec2 w=vec2(0.); float a=.0062; vec2 d=vec2(.82,.57); float f=2.6; for(int i=0;i<5;i++){ w+=d*cos(dot(p,d)*f+t*(.55+.34*float(i)))*a; d=vec2(d.x*.36-d.y*.93,d.x*.93+d.y*.36); f*=1.83; a*=.8; } return w; }
    ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float v=dot(vec2(vRW.x,-vRW.z)-uLaneO,uLaneW), in1=smoothstep(uLane.x-.3,uLane.x+.5,v)*(1.-smoothstep(uLane.y-.5,uLane.y+.3,v)), in2=smoothstep(uLane.z-.3,uLane.z+.5,v)*(1.-smoothstep(uLane.w-.5,uLane.w+.3,v)), lane=max(in1,in2);
        float silt=rvN(vec3(vRW.x*.22,1.,vRW.z*.13))*.65+rvN(vec3(vRW.x*.9,4.,vRW.z*.5))*.35; /* stirred up by the races where they run, greener and quieter beside them */
        diffuseColor.rgb=mix(vec3(.026,.03,.011),vec3(.105,.068,.03),clamp(lane*.85+silt*.38-.08,0.,1.))*(.82+.36*silt);
        float u=dot(vec2(vRW.x,-vRW.z)-uLaneO,vec2(-uLaneW.y,uLaneW.x)); kbW=max(kbWake(u,v,0),kbWake(u,v,1)); if(kbW>.002){ vec3 q=vec3(vRW.x,uTime*.35,vRW.z); float n=rvN(q*vec3(2.1,1.,2.1))*.5+rvN(q*vec3(6.3,2.,6.3)+3.)*.32+rvN(q*vec3(17.,3.,17.))*.18, f=smoothstep(.78-.62*kbW,.95-.45*kbW,n); diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.16,.105,.05),kbW*.8),vec3(.50,.43,.33),f*min(1.,kbW*1.3)); kbF=f*kbW; } }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 kw=kbWave(vRW.xz,uTime)*(1.-smoothstep(12.,70.,length(vViewPosition))*.75); if(kbW>.002){ vec2 p=vRW.xz*2.6; float t=uTime*2.4; kw+=kbW*.16*vec2(sin(p.x*1.7+t)+sin(p.y*2.9-t*1.3),cos(p.y*1.9+t*1.1)+cos(p.x*3.1-t)); } vec3 kn=normalize(vec3(-kw.x,1.,-kw.y)); normal=normalize((viewMatrix*vec4(kn,0.)).xyz);`)
      .replace('#include <opaque_fragment>', `
      { vec3 ve=normalize(cameraPosition-vRW); vec4 q=uMirrorM*vec4(vRW,1.); vec2 mu=q.xy/q.w+kw*vec2(1.3,2.4); vec3 mc=vec3(0.); for(int i=0;i<7;i++){ float t=float(i)-3.; mc+=texture2D(uMirror,clamp(mu+vec2(.0012*sin(t*2.4),.0042*t),.002,.998)).rgb; } mc/=7.; /* silty water gives a soft picture, drawn out downwards */ float c=clamp(dot(ve,kn),0.,1.); float f=(.07+.75*pow(1.-c,2.6))*(1.-.85*min(1.,kbF*1.5)); outgoingLight=mix(outgoingLight,mc*vec3(.86,.85,.74),f); }
      #include <opaque_fragment>`);
  } };
  const mesh = place(new THREE.Mesh(g, m), 'street', { cast: false }); mesh.name = 'kambala-water'; mesh.renderOrder = 1;
  const cam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), look = new THREE.Vector3(), eye = new THREE.Vector3(), up = new THREE.Vector3(), rot = new THREE.Matrix4(); cam.layers.set(MIRROR); let busy = false;
  mesh.onBeforeRender = (gl, scene, camera) => {
    if (busy || !camera.isPerspectiveCamera || camera === cam) return; eye.setFromMatrixPosition(camera.matrixWorld); if (eye.y <= WATER) return; busy = true;
    rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(eye); up.set(0, 1, 0).applyMatrix4(rot); cam.position.set(eye.x, 2 * WATER - eye.y, eye.z); look.y = 2 * WATER - look.y; cam.up.set(up.x, -up.y, up.z); cam.lookAt(look);
    cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix); cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    U.uMirrorM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // what lies under the water is not mirrored: the near side of the picture is laid along its surface
    plane.setComponents(0, 1, 0, -WATER - 0.01).applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = cam.projectionMatrix.elements; q.set((Math.sign(clip.x) + P[8]) / P[0], (Math.sign(clip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); clip.multiplyScalar(2 / clip.dot(q)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w;
    const t = gl.getRenderTarget(), s = gl.shadowMap.autoUpdate, a = gl.autoClear; gl.shadowMap.autoUpdate = false; gl.autoClear = true; mesh.visible = false;
    try { gl.setRenderTarget(rt); gl.render(scene, cam); } finally { mesh.visible = true; gl.shadowMap.autoUpdate = s; gl.autoClear = a; gl.setRenderTarget(t); busy = false; }
  };
  return { mesh, /** Lane i: the pair is at u, runs at v metres a second and left the water so many seconds ago. */ run(i, u, v, since = 0) { U.uRun.value[i].set(u, v, since, LANES[i].v); }, still() { for (const q of U.uRun.value) q.set(999, 1, 99, 0); }, dispose() { rt.dispose(); g.dispose(); m.dispose(); } };
}
