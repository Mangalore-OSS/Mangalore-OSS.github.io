// The open square of trodden earth, the street to the bazaar, and what lies about on it. A drawing after one photograph (field.js); what lies outside its frame is GUESSED.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { noise } from '../../textures.js';
import { stream } from '../../people/mesh.js';
import { place } from '../../reveal.js';
import { LEAN } from '../../lean.js';
import { ground, toHouse } from './field.js';
import { Sheet, leafMaterial, many, placed, add } from './soft.js';

const ss = THREE.MathUtils.smoothstep, FAR = 78;
/** The street to the bazaar: 34 degrees to the left of the middle, open for some forty metres. */
export const street = (u, d) => { const x = (u + 3.35) * 0.824 + (d - 20) * 0.567, y = -(u + 3.35) * 0.567 + (d - 20) * 0.824; return x > -7.5 && x < 0.3 && y > -12 && y < 42; };
/** How green the ground is at a place: gardens behind the houses and all round, bare where people walk. */
export const garden = (u, d) => { if (street(u, d)) return 0; const green = Math.min(1, Math.max(ss(d - 20 + Math.min(0, u + 3.4) * 1.45, 0.4, 3.2) /* behind the row */ * ss(u, -30, -20), ss(Math.hypot(u, d - 5), 27, 36) * (1 - ss(5.5 - Math.abs(d - 8 - 0.02 * u), 0, 3) * ss(u, 8, 14)))); return green * (0.75 + 0.5 * noise(u * 0.21 + 9, d * 0.21 + 4, 256)); };

/** Two cart tracks over the square, metres from the middle of the nearer one: they come from the street to the bazaar and leave to the right. ADDED BY US. */
const TRACKS = `float track(vec2 p){ float d=-p.y, u=p.x, c=d-(12.6-.052*u*u*(u<0.?.2:1.)-.3*sin(u*.31)+2.2*(1.-smoothstep(-13.,-2.,u))); float w=min(abs(c-.68),abs(c+.68)); float e=d-(8.9+.16*u+.5*sin(u*.23+1.)); return min(w,min(abs(e-.66),abs(e+.66))*1.25); }`;
/** Earth close by, worked out where one looks, so that nothing repeats: trodden laterite with cart ruts, footmarks, clods, small stones, pale dust that gathers in the hollows. */
const soil = recipe('square', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }); m.userData = { key: 'then-earth', patch(sh) {
  sh.vertexShader = 'varying vec2 vGp; varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGp=position.xz; vLp=position;');
  sh.fragmentShader = `varying vec2 vGp; varying vec3 vLp; ${TRACKS}
    vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
    /* bare feet: a long oval with a ball and a heel, one in every other field, each turned its own way */
    float feet(vec2 p, float k){ vec2 g=floor(p/k), f=fract(p/k); float o=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y), r=h2(g+c+k); if(r.x<.42) continue; vec2 q=(c+.25+.5*h2(g+c+3.7)-f)*k; float a=r.y*6.283, s=sin(a), t=cos(a); q=vec2(q.x*t-q.y*s,q.x*s+q.y*t); float ball=length((q-vec2(0.,.055))/vec2(.042,.052)), heel=length((q+vec2(.004,.062))/vec2(.029,.034)), mid=length(q/vec2(.024,.06)); o=max(o,(1.-smoothstep(.55,1.15,min(ball,min(heel,mid))))*(.5+.5*r.y)); } return o; }\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float tFar=length(vViewPosition), tN=1.-smoothstep(5.,22.,tFar), teA=rvN(vLp*vec3(.7,1.,.7)), teB=rvN(vLp*vec3(5.,5.,5.)), teC=rvN(vLp*27.), teD=rvN(vLp*vec3(1.9,1.,1.9)+11.), teE=rvN(vLp*74.);
    float tr=track(vGp)+.07*(teD-.5), rut=(1.-smoothstep(.035,.13,tr))*(.45+.55*smoothstep(.3,.6,teA)), rim=smoothstep(.05,.13,tr)*(1.-smoothstep(.13,.27,tr)), ft=tN>.01?max(feet(vGp,.52),feet(vGp+7.3,.67))*tN*smoothstep(.28,.5,teD):0., stone=smoothstep(.8,.9,teC)*smoothstep(.55,.8,teB)*tN;
    diffuseColor.rgb*=.72+.2*teA+.15*teB+.13*teC+.1*(teE-.5)*tN; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.8,.75,.69),smoothstep(.52,.8,teD)*.55); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.2,1.17,1.12)+.012,rim*.5+(1.-smoothstep(.2,.5,teD))*.3*teA); diffuseColor.rgb*=1.-.26*rut-.2*ft; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.02,stone*.5);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { float H=teD*.045+teB*.017+teC*.0055*(1.-smoothstep(3.,14.,tFar))+teE*.0016*(1.-smoothstep(1.5,5.,tFar))-rut*.03+rim*.012-ft*.011+stone*.008; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gr*.8*(1.-smoothstep(14.,48.,tFar))); }`);
} }; return m; });

/** Lines of the mesh: close together where one walks and looks, wide apart far out. */
const lines = (a, b, fine) => { const L = []; for (let x = a; x <= b + 1e-6; x += fine) L.push(x); for (const s of [1, -1]) for (let x = s > 0 ? b : a, g = fine; Math.abs(x) < FAR;) { g = Math.min(3, g * 1.3); x += s * g; s > 0 ? L.push(x) : L.unshift(x); } return L; };

export function* groundSteps(root) {
  const U = lines(-14, 16, 0.25), D = lines(-9, 21, 0.25), W = D.length, pos = [], col = [], idx = [], c = new THREE.Color(), q = new THREE.Color();
  for (const [i, u] of U.entries()) { for (const [j, d] of D.entries()) {
    pos.push(u, ground(u, d), -d); const big = noise(u * 0.13 + 3, d * 0.13 + 5, 256), small = noise(u * 0.9 + 21, d * 0.9 + 50, 256), g = garden(u, d), worn = ss(d, 12, 16.5) * (1 - ss(d, 17.4, 19)) + 0.7 * (1 - ss(Math.abs((u + 3.6) * 0.824 + (d - 19) * 0.567 + 2), 0.6, 3)) * ss(d, 14, 18);
    c.set('#6d5443').lerp(q.set('#86694f'), big); c.multiplyScalar(0.82 + 0.18 * ss(d, 9, 14)); c.lerp(q.set('#b69a7c'), Math.min(1, worn) * 0.8 * (0.7 + 0.5 * small)); /* swept and trodden pale before the houses */ c.lerp(q.set('#4d4a2c'), Math.min(1, g) * (0.6 + 0.4 * small)); c.lerp(q.set('#5a4632'), Math.max(0, 1 - toHouse(u, d) / 0.7) * 0.5);
    col.push(c.r, c.g, c.b); if (i < U.length - 1 && j < W - 1) { const k = i * W + j; idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  } if (i % 16 === 15) yield null; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = place(new THREE.Mesh(g, soil()), 'street', { cast: false }); m.name = 'then-earth'; root.add(m); yield null;

  // pebbles of laterite, dry leaves from the trees behind the photographer, bits of palm leaf and husk
  const r = stream(1901), on = (n, u0, u1, d0, d1, f, name, geo, mat, cast) => { const M = []; let k = 0; while (M.length < n && k++ < n * 4) { const u = r.range(u0, u1), d = r.range(d0, d1); if (toHouse(u, d) < 0.12) continue; const q = f(u, d); if (q) M.push(q); } root.add(place(many(geo, mat, M, name), 'street', { cast })); };
  { const g = new THREE.IcosahedronGeometry(1, LEAN.on ? 0 : 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.8 + 0.4 * noise(p.getX(i) * 2.1 + 5, p.getY(i) * 2.1 + p.getZ(i) * 1.7 + 9, 256); p.setXYZ(i, p.getX(i) * v, p.getY(i) * v * 0.55, p.getZ(i) * v * 0.8); } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(p.count * 3).fill(1), 3));
    on(2600, -14, 15, -7, 18, (u, d) => { if (d > 11 && r() < 0.5) return null; const s = r.range(0.004, 0.015) * (r() > 0.95 ? 2.3 : 1), v = r.range(0.7, 1.15), c = r() < 0.7 ? [0.24, 0.145, 0.095] : [0.3, 0.235, 0.17]; return [placed([u, ground(u, d) + s * 0.1, -d], [Math.cos(k_(r)), 0.05, Math.sin(k_(r))], [0.1, 1, 0], s), c.map((w) => w * v)]; }, 'then-stones', g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), false); } yield null;
  { const S = new Sheet(), L = [0, 0.3, 0.62, 1]; S.blade(L.map((t) => [t - 0.5, 0.05 + 0.16 * Math.sin(t * 3.1) - 0.05 * t, 0.04 * Math.sin(t * 5)]), [0.03, 0.2, 0.17, 0], [[0, 0.35, 1], [0, 0.1, 1], [0, -0.2, 1], [0, -0.4, 1]], (t) => { const v = 0.85 + 0.25 * t; return [v, v, v]; }, 0.4); const leaf = leafMaterial('then-dry', { through: [0.5, 0.35, 0.15], rough: 0.85, wind: 0 });
    on(1500, -15, 16, -9, 18, (u, d) => { if (noise(u * 0.5 + 30, d * 0.5 + 8, 256) < r.range(0.35, 0.62) || (d > 9 && r() < 0.6)) return null; const a = r() * 6.283, s = r.range(0.05, 0.115), v = r.range(0.7, 1.2), c = r() < 0.55 ? [0.2, 0.125, 0.065] : r() < 0.5 ? [0.28, 0.2, 0.1] : [0.12, 0.085, 0.06]; return [placed([u, ground(u, d) + 0.004, -d], [Math.cos(a), r.range(-0.12, 0.12), Math.sin(a)], [r.range(-0.3, 0.3), 1, r.range(-0.3, 0.3)], s), c.map((w) => w * v)]; }, 'then-dry', S.done(), leaf, false); } yield null;
  { const S = new Sheet(); for (let i = 0; i < 5; i++) { const o = (i - 2) * 0.02; S.blade([[-0.5, 0.008, o], [-0.1, 0.02 + 0.008 * i, o * 1.8 + 0.02], add([0.5, 0.006, o * 3.4], [0, 0, 0.03 * i])], [0.008, 0.016, 0.001], [[0, 0, 1]], () => [1, 1, 1], 0.3); } on(150, -13, 14, -6, 18, (u, d) => { const a = r() * 6.283, v = r.range(0.6, 1.1); return [placed([u, ground(u, d) + 0.003, -d], [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], r.range(0.2, 0.55)), [0.27 * v, 0.21 * v, 0.13 * v]]; }, 'then-straw', S.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), false); }
  return m;
}
const k_ = (r) => r() * 6.283;
