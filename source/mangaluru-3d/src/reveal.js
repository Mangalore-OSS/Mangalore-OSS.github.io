// Slow reveal. Every built-in material (and the shadow pass) gets the same small patch:
// a fragment stays hidden until the reveal clock passes its own start time.
import * as THREE from 'three';
import { LEAN } from './lean.js';

export const clock = { uT: { value: 0 }, uTime: { value: 0 } };
// Weather and light shared by every shader: all 0..1, except flood = water level in metres above the road crown.
export const AIR = { night: { value: 0 }, day: { value: 1 }, dim: { value: 0 }, wet: { value: 0 }, rain: { value: 0 }, flood: { value: -0.2 }, flash: { value: 0 },
  // pool = how full the puddles are, run = water running down the slope, screen = rain curtains down, scr = last frame (colour, distance) for road reflections
  pool: { value: 0 }, run: { value: 0 }, screen: { value: 0 }, scr: { value: null }, scrOn: { value: 0 }, proj: { value: new THREE.Matrix4() },
  // hazeD, hazeC = where the sun stands and how much of its colour the haze carries
  hazeD: { value: new THREE.Vector3(0, 1, 0) }, hazeC: { value: new THREE.Vector3() },
  // stir = moves the dot pattern of soft shadows from picture to picture
  stir: { value: 0 } };
/** Only for the film (?film): snow = how deep all that faces the sky lies under snow (not inside the City Centre mall), coat = its colour and how far it climbs up the walls, neon = all is a grid of light, leaf = another colour for the leaves and how much of it. */
export const LOOKS = typeof location !== 'undefined' && new URLSearchParams(location.search).has('film') ? { snow: { value: 0 }, coat: { value: new THREE.Vector4(0.86, 0.91, 0.98, 0) }, neon: { value: 0 }, leaf: { value: new THREE.Vector4(1, 1, 1, 0) } } : null; if (LOOKS) globalThis.__looks = LOOKS;
/** The map of street light (src/lampmap.js): map = light and ground height in one half, where the light comes from in the other, box = its corner and 1 / size, on = how far the lamps are up. */
export const LAMPLIGHT = { map: { value: null }, box: { value: new THREE.Vector4(0, 0, 1, 1) }, on: { value: 0 } };
// layer: [start second, seconds per metre from the junction, seconds per metre of height]
export const LAYERS = {
  ground: [0, 0.05, 0.1], walls: [9, 0.09, 1.1], buildings: [13, 0.08, 0.55], trees: [18, 0.09, 0.32],
  street: [26, 0.07, 0.28], traffic: [31, 0.05, 0.5], far: [20, 0.026, 0.15], always: [-99, 0, 0],
};
export const REVEAL_END = 44;
/** For the film (src/film/xray.js): wave = a ripple through the ground and all on it (centre x, z, radius, height); cut = inside this circle (centre x, z, radius) the finished picture gives way to the bare model. */
export const XRAY = { wave: { value: new THREE.Vector4(0, 0, 0, 0) }, cut: { value: new THREE.Vector3(0, 0, 0) } };

/** Phones look the same soft pattern up in a small picture instead of working it out from eight corners each time. Green holds the corner one step further along the third axis. */
const DICE = LEAN.on ? (() => { const N = 128, r = new Uint8Array(N * N), d = new Uint8Array(N * N * 4); let q = 20261222; for (let i = 0; i < N * N; i++) { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; r[i] = q >>> 24; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; d[i * 4] = r[i]; d[i * 4 + 1] = r[((y + 71) % N) * N + (x + 37) % N]; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t }; })() : null;
const NOISE = LEAN.on ? `
uniform sampler2D uDice;
float rvH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rvN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f); vec2 d=textureLod(uDice,(i.xy+vec2(37.,71.)*i.z+f.xy+.5)/128.,0.).rg; return mix(d.x,d.y,f.z);}
` : `
float rvH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rvN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(rvH(i),rvH(i+vec3(1,0,0)),f.x),mix(rvH(i+vec3(0,1,0)),rvH(i+vec3(1,1,0)),f.x),f.y),
mix(mix(rvH(i+vec3(0,0,1)),rvH(i+vec3(1,0,1)),f.x),mix(rvH(i+vec3(0,1,1)),rvH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

THREE.Material.prototype.onBeforeCompile = function (sh) {
  if (!sh.vertexShader.includes('#include <clipping_planes_vertex>')) return;
  const u = this.userData, L = LAYERS[u.layer || 'always'];
  if (DICE) sh.uniforms.uDice = DICE; sh.uniforms.uT = clock.uT; sh.uniforms.uTime = clock.uTime; sh.uniforms.uL = { value: new THREE.Vector3(...L) };
  sh.vertexShader = 'varying vec3 vRW; uniform float uTime;\n' + sh.vertexShader.replace('#include <clipping_planes_vertex>', `#include <clipping_planes_vertex>
    vec4 rw=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      rw=instanceMatrix*rw;
    #endif
    vRW=(modelMatrix*rw).xyz;
    ${LEAN.bare ? '' : `if(uWave.w>0.){ float wd=distance(vRW.xz,uWave.xy)-uWave.z; vRW.y+=uWave.w*exp(-wd*wd/(uWave.z*1.4+26.)); gl_Position=projectionMatrix*viewMatrix*vec4(vRW,1.); }`}`);
  sh.uniforms.uWave = XRAY.wave; sh.uniforms.uCut = XRAY.cut; sh.vertexShader = 'uniform vec4 uWave;\n' + sh.vertexShader;
  if (u.sway) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 sp=instanceMatrix[3].xyz; float sw=sin(uTime*1.1+sp.x*.35+sp.z*.27)+.5*sin(uTime*2.7+sp.x*1.3+sp.y);
      transformed.xy+=vec2(.018,.012)*sw*(position.y+.5);
    #endif`);
  sh.fragmentShader = `varying vec3 vRW; uniform float uT; uniform float uTime; uniform vec3 uL;\n${NOISE}` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', LEAN.still || LEAN.bare ? '#include <clipping_planes_fragment>' : `#include <clipping_planes_fragment>
    if(uT<${REVEAL_END.toFixed(1)}+20.){ float st=uL.x+length(vRW.xz-vec2(-6.,8.))*uL.y+max(vRW.y,0.)*uL.z+rvN(vRW*1.7)*1.1; if(uT<st) discard; }
    ${u.xray ? 'if(distance(vRW.xz,uCut.xy)>uCut.z) discard;' : 'if(uCut.z>0.&&distance(vRW.xz,uCut.xy)<uCut.z) discard;'}`);
  sh.fragmentShader = 'uniform vec3 uCut;\n' + sh.fragmentShader;
  if (u.macro && LEAN.bare) { sh.uniforms.uMac = { value: new THREE.Vector2(u.macro, u.streak || 0) }; sh.fragmentShader = 'uniform vec2 uMac;\n' + sh.fragmentShader; }
  if (u.macro) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { float m=rvN(vRW*vec3(.35,.5,.35))*.6+rvN(vRW*vec3(1.6,.9,1.6)+7.)*.4;
      float streak=rvN(vec3(vRW.x*3.1,vRW.y*.22,vRW.z*3.1));
      diffuseColor.rgb*=mix(1.,.62+.62*m,${LEAN.bare ? 'uMac.x' : u.macro.toFixed(2)}); diffuseColor.rgb*=1.-${LEAN.bare ? 'uMac.y' : (u.streak || 0).toFixed(2)}*smoothstep(.45,.85,streak); }`);
  if (u.foliage) {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal); nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS>0
        float back=pow(max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.),2.5);
        outgoingLight+=diffuseColor.rgb*vec3(1.25,1.2,.45)*directionalLights[0].color*back*.10*rvN(vRW*.9);
      #endif
      #include <opaque_fragment>`);
  }
  // Air between here and there: blue is scattered first, haze lies low, and towards the sun it glows.
  if (this.fog !== false) { sh.uniforms.uHazeD = AIR.hazeD; sh.uniforms.uHazeC = AIR.hazeC; sh.uniforms.uHazeK = AIR.day; sh.fragmentShader = 'uniform vec3 uHazeD,uHazeC; uniform float uHazeK;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
    #ifdef USE_FOG
      { vec3 hv=normalize(vRW-cameraPosition); float hd=vFogDepth, dd=hd*fogDensity; vec3 hf=1.-exp(-(dd*dd*mix(.6,1.,exp(-max(vRW.y-6.,0.)*.03))*vec3(.9,1.,1.16)+hd*.00055*uHazeK*vec3(.7,1.,1.45)));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uHazeC*pow(max(dot(hv,uHazeD),0.),5.),hf); }
    #endif`); }
  // The soft edge of a shadow is five dots in a pattern. While pictures are joined over time (src/cinema.js) the pattern moves with each one, so it melts into an even edge.
  if (!LEAN.on && sh.fragmentShader.includes('#include <shadowmap_pars_fragment>')) { sh.uniforms.uStir = AIR.stir; sh.fragmentShader = 'uniform float uStir;\n' + sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll('interleavedGradientNoise( gl_FragCoord.xy )', 'interleavedGradientNoise( gl_FragCoord.xy + uStir )')); }
  // Paint, metal and glass have no picture of their surface. Close by they get one worked out here: panes that are not quite flat, brushed and touched metal, smudges in the gloss.
  if (!LEAN.on && !this.normalMap && !this.bumpMap && (u.litglass || u.macro)) { const G = u.litglass ? [1.1, 0.011, 9, 0.5] : this.metalness > 0.3 ? [16, 0.0011, 5, 0.42] : this.roughness < 0.3 ? [1.6, 0.006, 6, 0.6] : [26, 0.0009, 4, 0.3];
    sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      float nearK=1.-smoothstep(${u.litglass ? '40.,90.' : '9.,26.'},length(vViewPosition)); if(nearK>0.) roughnessFactor*=1.+${G[3].toFixed(2)}*nearK*(rvN(vRW*${G[2].toFixed(1)}+3.)*2.-1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(nearK>0.){ float bh=rvN(vRW*${G[0].toFixed(1)})*${G[1].toFixed(4)}*nearK; vec3 bx=dFdx(-vViewPosition), by=dFdy(-vViewPosition), r1=cross(by,normal), r2=cross(normal,bx); float bd=dot(bx,r1); vec3 bg=sign(bd)*(dFdx(bh)*r1+dFdy(bh)*r2); normal=normalize(max(abs(bd),1e-9)*normal-bg); }`); }
  // Rain darkens and polishes everything out of doors, most of all what faces the sky.
  sh.uniforms.uWet = AIR.wet; sh.uniforms.uNight = AIR.night; sh.fragmentShader = 'uniform float uWet; uniform float uNight;\n' + sh.fragmentShader;
  if (!LEAN.bare && u.key !== 'ground' && (u.layer || 'always') !== 'always') sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    if(uWet>.01){ vec3 wN=normalize(cross(dFdx(vRW),dFdy(vRW))); float wu=uWet*${u.foliage ? '(.4+.6*smoothstep(.1,.8,abs(wN.y)))' : '(.4+.6*smoothstep(.1,.8,wN.y))*smoothstep(-.6,-.2,wN.y)'}; /* the underside of a roof stays dry */ diffuseColor.rgb*=1.-${u.foliage ? '.38' : '.42'}*wu; roughnessFactor=mix(roughnessFactor,roughnessFactor*${u.foliage ? '.62' : '.4'}+.04,wu); }`);
  if (!LEAN.bare && (sh.fragmentShader.includes('RE_Direct') || sh.fragmentShader.includes('#include <lights_physical_pars_fragment>'))) { sh.uniforms.uLm = LAMPLIGHT.map; sh.uniforms.uLmB = LAMPLIGHT.box; sh.uniforms.uLmOn = LAMPLIGHT.on;
    sh.fragmentShader = 'uniform sampler2D uLm; uniform vec4 uLmB; uniform float uLmOn;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    if(uLmOn>.01){ vec3 wn=transformDirectionByInverseViewMatrix(normal,viewMatrix); vec2 lp=(vRW.xz+wn.xz*.9-uLmB.xy)*uLmB.zw; if(lp.x>0.&&lp.y>.002&&lp.x<1.&&lp.y<.998){ lp.y*=.5; vec4 le=texture2D(uLm,lp); ${LEAN.on ? 'vec3 ld=texture2D(uLm,lp+vec2(0.,.5)).xyz;' : 'vec4 l4=texture2D(uLm,lp+vec2(0.,.5)); vec3 ld=l4.xyz;'} float up=vRW.y-le.a;
      ${u.foliage ? 'float ls=.15;' : 'float ls=max(dot(wn,ld),0.)+.3*(1.-length(ld))+.05;'} ${LEAN.on ? '' : 'if(l4.w>.5&&up<-.5) ls*=.08; /* under a bridge: in the shade of the lamps on top of it (src/lampmap.js) */'} ${u.indoor === 'back' ? 'if(!gl_FrontFacing) ls*=.16;' : u.indoor ? 'ls*=.16;' : ''} reflectedLight.directDiffuse+=le.rgb*uLmOn*ls*(1.-.93*smoothstep(6.,12.,up))*BRDF_Lambert(material.diffuseContribution); } }`); }
  if (u.litglass) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if(uNight>.02){ vec3 gn=transformDirectionByInverseViewMatrix(nonPerturbedNormal,viewMatrix); float ga=floor(atan(gn.z,gn.x)/.2618+.5)*.2618; vec2 gp=vec2(dot(vRW.xz,vec2(-sin(ga),cos(ga))),dot(vRW.xz,vec2(cos(ga),sin(ga)))); /* rooms are counted along the wall, so a lit one ends at an upright line */ vec3 c0=vec3(floor(gp.x/2.3),floor(vRW.y/3.1),floor(gp.y/9.)); float hs=rvH(c0+3.7), on=vRW.y<4.3?1.:step(.62,hs)*(.35+.65*rvH(c0+1.3))*(.55+.45*fract(vRW.y/3.1)); totalEmissiveRadiance+=uNight*on*mix(vec3(1.,.66,.34),vec3(.72,.88,1.),step(.6,rvH(c0+9.1)))*(vRW.y<4.3?.95:.5)*(.7+.3*rvN(vRW*1.7)); }`);
  if (LOOKS && !LEAN.bare) { sh.uniforms.uSnow = LOOKS.snow; sh.uniforms.uLeaf = LOOKS.leaf; sh.uniforms.uCoat = LOOKS.coat; sh.uniforms.uNeon = LOOKS.neon; sh.fragmentShader = 'uniform float uSnow,uNeon; uniform vec4 uLeaf,uCoat;\n' + sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    ${u.foliage ? 'if(uLeaf.a>0.){ float ll=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,uLeaf.rgb*clamp(.35+ll*3.2,0.,1.15),uLeaf.a); }' : ''}
    if(uSnow>0.){ vec3 sN=normalize(cross(dFdx(vRW),dFdy(vRW))); vec2 sl=vRW.xz-vec2(-293.4,448.4), sd=vec2(-.1951,-.9808); float su=dot(vec2(sl.x,-sl.y),vec2(.9808,-.1951)), sx=dot(vec2(sl.x,-sl.y),sd);
      float sk=${u.foliage ? '.35+.65*smoothstep(.3,.7,rvN(vRW*1.3))' : 'smoothstep(.22,.62,sN.y+.22*(rvN(vRW*2.1)-.5))+.32*smoothstep(.62,.85,rvN(vRW*vec3(.9,2.2,.9)))*step(-.3,sN.y)'};
      if(su>6.6&&su<112.&&sx>4.&&sx<62.&&vRW.y<cameraPosition.y+40.&&vRW.y<34.) sk=0.; if(uCoat.a>0.&&(su<=6.6||su>=112.||sx<=4.||sx>=62.||vRW.y>=34.)){ float cl=rvN(vRW*vec3(.55,.16,.55))*.62+rvN(vRW*vec3(2.1,1.1,2.1))*.38; sk=max(sk*smoothstep(.3,.5,cl+.12),uCoat.a*smoothstep(.44,.5,cl)); }
      sk=clamp(sk,0.,1.)*uSnow; diffuseColor.rgb=mix(diffuseColor.rgb,uCoat.rgb*(uCoat.a>0.?.35+1.1*rvN(vRW*7.)*rvN(vRW*2.3+4.)+.5*rvN(vRW*19.):.92+.08*rvN(vRW*9.)),sk); roughnessFactor=mix(roughnessFactor,.86,sk); }`); }
  if (LOOKS && sh.fragmentShader.includes('uNeon')) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `if(uNeon>0.){ vec3 nN=abs(normalize(cross(dFdx(vRW),dFdy(vRW)))), gq=vRW/1.6, gw=fwidth(gq)*1.1+.012, gl=(1.-smoothstep(vec3(0.),gw,abs(fract(gq-.5)-.5)))*step(nN,vec3(.8))/(1.+gw*9.); float gg=min(max(gl.x,max(gl.y,gl.z)),1.); vec3 gc=mix(vec3(1.,.12,.75),vec3(.08,.85,1.),smoothstep(0.,17.,vRW.y-cameraPosition.y+3.)); outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.3,.6,.1))*vec3(.10,.05,.22)+gc*gg*1.5,uNeon); }
      #include <opaque_fragment>`);
  if (u.patch) u.patch(sh);
};
THREE.Material.prototype.customProgramCacheKey = function () {
  const u = this.userData || {};
  return [LEAN.bare ? !!u.macro : u.macro || 0, LEAN.bare ? 0 : u.streak || 0, !!u.foliage, !!u.sway, !!u.litglass, u.indoor || '', !!u.xray, u.mesh || 0, (u.layer || 'always') === 'always', u.key || '', this.fog === false, !LEAN.on && !this.normalMap && !this.bumpMap && (this.metalness > 0.3 ? 'm' : this.roughness < 0.3 ? 'g' : 'p')].join();
};

const depth = {};
export function shadowMaterial(layer, alpha, sway) {
  const k = layer + !!alpha + !!sway;
  if (!depth[k]) { depth[k] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depth[k].userData = { layer, sway }; }
  return depth[k];
}
/** Put a mesh in a reveal layer and turn shadows on. */
export function place(mesh, layer, { cast = true, receive = true, alpha = false } = {}) {
  for (const m of [mesh.material].flat()) m.userData.layer = layer;
  mesh.castShadow = cast; mesh.receiveShadow = receive;
  mesh.customDepthMaterial = shadowMaterial(layer, alpha, [mesh.material].flat()[0].userData.sway);
  return mesh;
}
