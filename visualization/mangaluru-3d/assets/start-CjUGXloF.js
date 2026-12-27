const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./map-DaukQ4Lm.js","./map3d-DPATU-7L.js","./three.module-CgYpoFe_.js","./three.core-DbXhRA8X.js","./OrbitControls-CE10ELYk.js","./city-esygVOX5.js","./progress-BfN7xruP.js","./go-A2bVcLP-.js","./road-bU2cXpUa.js","./geo-J-PpPRoF.js","./preload-helper-R788qrqa.js","./icons-ChMkYWH3.js","./lean-XWcZN4x5.js","./map3d-GDjK3X9V.css","./arrive-Cw-CVLYg.js","./traffic-0HNaRaPN.js","./traffic-rules-0_1BqNNO.js","./people-M2mF5qGR.js"])))=>i.map(i=>d[i]);
import{n as e,o as t,r as n,s as r,t as i}from"./race-1a4QHW37.js";import{Dr as a,E as o,Ht as s,fa as c,ir as l,jt as u,kr as d,ro as f}from"./three.core-DbXhRA8X.js";import{t as p}from"./icons-ChMkYWH3.js";import{t as m}from"./preload-helper-R788qrqa.js";function h({views:e,anchors:t,places:n,files:r},i){let a=i.get(`at`)?.split(`_`),o=i.get(`view`)??i.get(`place`)??`entrance`,s=a?a.slice(0,3).map(Number):Object.hasOwn(e,o)&&e[o];if(a?.length>4||!s||s.length<3||!s.slice(0,3).every(Number.isFinite)||a?.slice(0,3).includes(``))return null;let[c,l,u,d=`Mangaluru`]=s,f=a?.[3]||`look`,p=`player-`+(f===`look`?`auto`:f);if(!r[p])return null;let m=([e,t])=>Math.hypot(e-c,t-l),h=t.reduce((e,t)=>m(e)<m(t)?e:t);if(m(h)>120)return null;let g=[`day`,`surfaces`,h[2],p],_=Math.sin(u),v=Math.cos(u),y=[];for(let[e,t,i,a,o]of n){let n=t-c,s=i-l,u=Math.hypot(Math.max(0,Math.abs(n)-a),Math.max(0,Math.abs(s)-a)),d=n*_+s*v,f=Math.abs(n*v-s*_),p=d>-a*1.42&&f<a*1.42+Math.max(0,d)*.55;if(r[`bars-`+e]&&u<55&&g.push(`bars-`+e),u>32&&(!p||u>140))continue;let m=o===`floor`,h=o===`model`,b=m?e:h?`trees-junction`:`far-`+e;r[b]&&y.push([u+(m?-55:h?-30:0)+(p?0:18),b,u])}let b=g.reduce((e,t)=>e+r[t][0],0),x;for(let[,e,t]of y.sort((e,t)=>e[0]-t[0]))b+r[e][0]>275e4&&t>10||(g.push(e),b+=r[e][0]);for(let e of[22,12,0]){let t=c+_*e,n=l+v*e,i=Math.floor(t/120)+`_`+Math.floor(n/120);if(t>=-112&&t<60&&n>=-98&&n<74&&g.includes(`trees-junction`)){x=`junction`;break}if(r[i]){x=i;break}}let S=-60.35-c,C=-33.65-l,w=S*_+C*v;w>0&&w<24&&Math.abs(S*v-C*_)<4&&r[`-1_-1`]&&(x=`-1_-1`);let T=x===`0_-1`&&c>=65&&c<=135&&l>=-4&&l<=15;return{e:c,n:l,h:u,kind:f,label:d,keys:g,places:n,front:T?`0_0`:x,second:T?x:null,named:!a}}var g={Int16Array,Int8Array,Uint8Array,Uint16Array,Uint32Array,Float32Array},_=e=>Math.ceil(e/4)*4;function v(e){let t=new DataView(e).getUint32(0,!0),n=_(4+t),r=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t)));if(r.version!==1||r.size!==e.byteLength-n)throw Error(`Wrong phone city file`);return{data:r,get:([t,r,i])=>new g[t](e,n+r,i)}}var y=t.auto,b=(e,t,n,r=y.L,i=y.W)=>({e,n:t,c:Math.sin(n),s:Math.cos(n),l:r/2,w:i/2});function x(e,t){let n=t.e-e.e,r=t.n-e.n;if(Math.abs(n)>e.l+e.w+t.l+t.w||Math.abs(r)>e.l+e.w+t.l+t.w)return!1;let i=(i,a)=>{let o=e=>e.l*Math.abs(e.c*i+e.s*a)+e.w*Math.abs(e.s*i-e.c*a);return Math.abs(n*i+r*a)>o(e)+o(t)};return!(i(e.c,e.s)||i(e.s,-e.c)||i(t.c,t.s)||i(t.s,-t.c))}function S({data:{world:e},get:n}){let{w:i,h:a,x0:o,y0:s,spawn:c,guide:l}=e,u=e.heights&&n(e.heights),d=e.closed&&n(e.closed),f=new Map(e.blocks.map(([e,t,r])=>[e*65536+t,n(r)])),p=e.parked.map(e=>b(...e)),m=(e.bars||[]).map(e=>b(...e)),h={},g=new Map,_=new Map,v=(e,t,n)=>b(e,t,n,P.size.L,P.size.W),S=l,C=null,w=[],T={heights:u,closed:d,x0:o,y0:s,w:i,h:a};function E(e,t){return g.get(Math.floor(e/32)*65536+Math.floor(t/32))||T}function D(){Object.assign(h,c,{v:0,turn:0,steer:0,gear:0,roll:0,dir:void 0,up:0,lift:0,jumping:!1,gas:0,slope:0,shifting:0})}D();function O(e,t){let{w:n,h:r,x0:i,y0:a,heights:o}=E(e,t);if(!o)return 0;let s=Math.min(n-1,Math.max(0,2*(e-i))),c=Math.min(r-1,Math.max(0,2*(t-a))),l=Math.min(n-2,Math.floor(s)),u=Math.min(r-2,Math.floor(c)),d=l+n*u,f=s-l,p=c-u;return((o[d]*(1-f)+o[d+1]*f)*(1-p)+(o[d+n]*(1-f)+o[d+n+1]*f)*p)/1e3}function k(e,t){let n=Math.floor(e/32),r=Math.floor(t/32),i=f.get(n*65536+r)?.[Math.floor((e-n*32)*5)+160*Math.floor((t-r*32)*5)]||0;return i>=36&&!(P.kind===`walk`&&h.lift+.12>=i/100)}function A(e,t=0){let n=(n,r)=>n*t>=(t?.2:0)&&k(e.e+n*e.c*e.l+r*e.s*e.w,e.n+n*e.s*e.l-r*e.c*e.w);for(let e=0;e<=14;e++)if(n(e/7-1,-1)||n(e/7-1,1))return!0;for(let e=0;e<=7;e++)if(n(-1,2*e/7-1)||n(1,2*e/7-1))return!0;return!1}let j={height:O,box:v,steep:(e,t,n,r)=>Math.abs(O(e,t)-O(n,r))>.3,hit(e,t,n){let r=E(t.e,t.n),{x0:i,y0:a,w:o,h:s,closed:c}=r,l=Math.round((t.e-i)*2),u=Math.round((t.n-a)*2);return r===T&&(!c||l<6||u<6||l>=o-6||u>=s-6)||(_.get(r.id)||c)[l+o*u]||P.traffic?.hit(t)||P.people?.hit(t)||P.racing&&m.some(e=>x(e,t))?!0:A(t)&&(!A(e)||A(t,n))||(w.length?p.concat(w):p).some(n=>x(n,t)&&(!x(n,e)||Math.hypot(t.e-n.e,t.n-n.n)<=Math.hypot(e.e-n.e,e.n-n.n)))},guide(e,t){let n=64,r=null;for(let[i,a,o]of S){let s=(i-e)**2+(a-t)**2;s<n&&(n=s,r=o)}return r}};function M(){let e=1/0,t;for(let[n,r,i,a]of P.returns||S){if((n-h.e)**2+(r-h.n)**2>3600)continue;let o=i+((a?a<0:Math.cos(i-h.h)<0)?Math.PI:0);for(let i of[-2.4,-3.6,-1.4,0,2.4,3.6]){let a=n+Math.cos(o)*i,s=r-Math.sin(o)*i,c=(a-h.e)**2+(s-h.n)**2+(i>=0?25:0);if(c>=e)continue;let l=v(a,s,o);k(a,s)||A(l)||j.hit(l,l)||p.some(e=>x(e,l))||w.some(e=>x(e,l))||(t={e:a,n:s,h:o},e=c)}}return t?(P.place(t),P.looking=!1,!0):!1}function ee(e,t){e.stop&&!h.jumping&&!h.lift&&(h.up=4.4),h.jumping=e.stop,h.lift=Math.max(0,h.lift+h.up*t-4.9*t*t),h.up=h.lift?h.up-9.8*t:0;let n=e.y&&e.turn||0;h.h+=(e.look?.dx||0)+n*(1.9-.12*h.v)*Math.sign(e.y)*t;let r=e.x-n,i=h.h+Math.atan2(r,e.y),a=Math.sin(i),o=Math.cos(i),s=(O(h.e+a,h.n+o)-O(h.e-a,h.n-o))/2,c=Math.min(1,Math.hypot(r,e.y))*(e.run?4.2:1.45)*(1-Math.max(-.08,Math.min(.4,s*2.2)));if(h.v+=(c-h.v)*(1-Math.exp(-7*t)),h.v<.001&&!c){h.v=0;return}c&&(h.dir=i);let l=h.v*t,u=Math.sin(h.dir??h.h)*l,d=Math.cos(h.dir??h.h)*l,f=v(h.e,h.n,0);function p(e,t){let n=h.e+e,r=h.n+t;return j.hit(f,v(n,r,0))||Math.abs(O(n,r)-O(h.e,h.n))>.45?!1:(h.roll+=Math.hypot(e,t),h.e=n,h.n=r,!0)}p(u,d)||u&&p(u,0)||d&&p(0,d)||(h.v*=.5)}let N=!1,P={me:h,height:O,reset:D,recover:M,kind:`auto`,size:y,wall:k,extend:function({data:e,get:t},n=!1){for(let[n,r,i,a,o]of e.cells){let e=n*65536+r;g.set(e,{id:e,heights:t(i),closed:t(a),x0:n*32,y0:r*32,w:65,h:65}),o&&f.set(e,t(o))}n?w=e.parked.map(e=>b(...e)):(p.push(...e.parked.map(e=>b(...e))),e.areas&&(w=[]),S=e.guide,C={guide:S,marks:e.marks})},select(e,{data:n,get:r}){P.kind=e,P.size=e===`walk`?{L:.44,W:.44}:t[e],P.body=n,_=new Map((n.masks||[]).map(([e,t])=>[e,r(t)])),P.place(h),P.looking=!1},get route(){return C},free({e,n:t,h:n}){let r=v(e,t,n);return!(k(e,t)||A(r)||j.hit(r,r)||p.some(e=>x(e,r))||w.some(e=>x(e,r)))},place({e,n:t,h:n}){D(),Object.assign(h,{e,n:t,h:n}),N=!0},step(e,t){if(!P.looking||e.x||e.y){if(N&&e.y){let e=v(h.e,h.n,h.h);(j.hit(e,e)||A(e)||k(h.e,h.n)||p.some(t=>x(t,e))||w.some(t=>x(t,e)))&&M(),N=!1}P.looking=!1,P.kind===`walk`?ee(e,t):r(h,e,t,P.racing&&y.race||P.size,j)}}};return P}var C=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tint;
layout(location=3) in vec2 st;
layout(location=4) in mat4 instance;
layout(location=8) in vec2 tag;
out vec2 wall;
uniform int kind;
uniform bool billboard;
uniform vec3 eye;
uniform mat4 rays;
uniform vec3 origin, scale,leafOrigin,leafUnits;
uniform float extent;
uniform vec3 tile;
uniform mat4 vp, model, light;
out vec3 N,C,P;
out vec2 uv;
out vec4 shadow;
void main(){
  if(kind==7){
    vec2 corner=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
    P=(rays*vec4(corner,1.,1.)).xyz;
    gl_Position=vec4(corner,1.,1.);
    return;
  }
  wall=tag;
  mat3 basis=mat3(instance);
  vec3 colour=vec3(instance[0].w,instance[1].w,instance[2].w);
  vec3 centre=instance[3].xyz;
  if(leafUnits.x>0.){
    vec4 q=normalize(instance[1]);
    vec3 t=2.*q.xyz;
    mat3 crossQ=mat3(0.,t.z,-t.y,-t.z,0.,t.x,t.y,-t.x,0.);
    basis=(mat3(1.)+q.w*crossQ+.5*crossQ*crossQ)*instance[2].x*leafUnits.y;
    centre=leafOrigin+instance[0].xyz*leafUnits.x;
    colour=vec3(instance[3].x*leafUnits.z);
  }
  vec3 vertex=origin+point*scale;
  if(billboard){
    vec2 to=normalize(eye.xz-centre.xz+.0001);
    vertex=vec3(vertex.x*to.y,vertex.y,-vertex.x*to.x);
  }
  vec3 local=basis*vertex+centre;
  P=(model*vec4(local,1.)).xyz;
  N=billboard?vec3(0.,1.,0.):mat3(model)*basis*(normal/max(vec3(.000001),
    vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
  C=tile.z>0.?tint:pow(tint,vec3(2.2))*colour;
  uv=st*extent;
  shadow=light*vec4(P,1.);
  gl_Position=vp*vec4(P,1.);
}`,w=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 N,C,P;
in vec2 uv;
in vec4 shadow;
in vec2 wall;
uniform vec3 sky[9],sunlight,fog,glow;
uniform vec4 look,zebras[4];
uniform vec2 haze;
uniform float emission;
uniform bool leaf;
uniform sampler2D dice;
uniform vec3 sun,eye,tile;
uniform sampler2D tiles, atlas;
uniform sampler2DShadow shade;
uniform vec2 footprintSize;
uniform vec4 car,rect,decal,ground[5];
uniform bool depthOnly,tiled;
uniform float opacity;
uniform int kind;
out vec4 outColor;
vec4 sampleAt(sampler2D tex,vec4 r,vec2 q,bool wrap) {
  // Keep the mip footprint inside this patch of the shared sheet.
  vec2 guard=min(vec2(.24),fwidth(q)*.8);
  vec2 p=clamp(wrap?fract(q):q,guard,1.-guard);
  return textureGrad(tex,r.xy+r.zw*vec2(p.x,1.-p.y),dFdx(q)*r.zw,dFdy(q)*r.zw);
}
vec3 surface(int i,float size) {
  // The concrete map repeats across a flat plane. Use the same inner
  // patch at all distances to avoid bleeding from black atlas margins.
  vec2 q=vec2(P.x,-P.z)/size;
  vec4 r=ground[i];
  vec2 p=r.xy+r.zw*(.04+.92*fract(vec2(q.x,-q.y)));
  float level=clamp(log2(max(length(dFdx(q)),length(dFdy(q)))*r.z*2048.),0.,3.5);
  return pow(textureLod(tiles,p,level).rgb,vec3(2.2));
}
float grain(vec3 x){
  vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  vec2 d=textureLod(dice,(i.xy+vec2(37.,71.)*i.z+f.xy+.5)/128.,0.).rg;
  return mix(d.x,d.y,f.z);
}
float n2(vec2 x){return grain(vec3(x,0.));}
vec3 exposed(vec3 c){
  vec3 x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;
  x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);
  x=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);
  return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
}
void main() {
  if(kind==7){
    vec3 ray=normalize(P);
    outColor=textureLod(atlas,vec2(atan(ray.x,-ray.z)/6.2831853,1.-sqrt(max(0.,ray.y))),0.);
    outColor.rgb*=1.-.19*smoothstep(.04,.62,ray.y);
    return;
  }
  vec2 coords=kind==5?(vec2(P.x,-P.z)-tile.xy)/tile.z:uv;
  vec4 t=rect.z==0.||kind==5?vec4(1.):sampleAt(atlas,rect,coords,tiled);
  if((kind==1 && t.a<.42)||(kind==2 && t.a<.75)||(kind==3 && (t.a<.22||t.a>=.75))) discard;
  if(depthOnly){ outColor=vec4(1.); return; }
  vec3 base=pow(t.rgb,vec3(2.2))*C;
  if(kind==5){
    // Dry, fully revealed road from water.js. RGB is a mask, not a colour.
    vec2 wob=vec2(grain(P*1.3)-.5,grain(P.zyx*1.3+9.)-.5)*.4
            +vec2(grain(P*5.)-.5,grain(P.zyx*5.+3.)-.5)*.144;
    vec3 sp=sampleAt(atlas,rect,coords+wob/tile.z,false).rgb;
    float cob=smoothstep(.62,.9,min(sp.r,sp.b));
    sp.rb*=1.-cob;sp.g=max(sp.g,cob);
    vec3 cs=surface(0,4.),tar=surface(1,3.),soil=surface(2,3.),grass=surface(3,3.);
    vec4 w=vec4(sp,max(0.,1.-sp.r-sp.g-sp.b))*vec4(.6+cs.r,.8+tar.r,.6+soil.r*1.4,.5+grass.g*1.6);
    w=pow(w+.0001,vec4(2.2));w/=dot(w,vec4(1.));
    float grey=clamp(1.-C.r*2.,0.,1.);
    cs*=mix(vec3(.62,.62,.65),vec3(1.),max(grey,clamp((C.r-.6)/.4,0.,1.)));
    cs=mix(cs,dot(cs,vec3(.3,.5,.2))*vec3(.615,.625,.63)*(.82+.36*grain(P*.6+2.)),grey);
    base=mix(cs*w.r+tar*w.g+soil*w.b+grass*w.a,surface(4,2.),cob);
    base*=.8+.36*(grain(P*.45)*.6+grain(P*1.9)*.4);
    base*=mix(vec3(1.),vec3(1.1,.93,.8),smoothstep(.55,.9,grain(P*.22+4.))*.5);
    base*=1.-.33*smoothstep(1.,1.6,C.g*2.);
    vec2 fw=fwidth(uv)+.0001;
    float slab=step(.75,C.g),edge=step(.501,C.b);
    float wave=(n2(uv*vec2(1.7,2.3))-.5)*mix(.05,.09,slab);
    float lane=step(-1.5,uv.y)+step(1.8,uv.y)+step(5.1,uv.y);
    float side=mix(min(abs(uv.y+wave),abs(abs(uv.y)-3.6+wave)),
      min(abs(uv.y+1.5+wave),min(abs(uv.y-1.8+wave),abs(uv.y-5.1+wave))),slab);
    float period=mix(4.5,5.,slab);
    float cut=abs(mod(uv.x+wave+mix(floor(uv.y/3.6)*1.7,lane*.9,slab),period)-period*.5);
    float joint=max(1.-smoothstep(.01,.025+fw.y,side),1.-smoothstep(.01,.025+fw.x,cut));
    base*=1.-mix(.55,.4,slab)*joint*edge*min(1.,C.g*2.)*min(1.,.05/max(fw.x,fw.y));
    for(int i=0;i<4;i++){
      vec4 z=zebras[i];
      if(z.y<=z.x||uv.x<z.x||uv.x>z.y||uv.y<z.z||uv.y>z.w)continue;
      float x=fract((uv.y-z.z)/1.05),stripe=smoothstep(0.,fw.y+.02,x)*(1.-smoothstep(.54,.56+fw.y,x));
      base=mix(base,vec3(.8,.78,.72),stripe*.88*smoothstep(.18,.5,n2(uv*vec2(2.3,5.))*.55+n2(uv*17.)*.5));
    }
    vec4 paint=sampleAt(atlas,decal,coords,false);
    base=mix(base,pow(paint.rgb,vec3(2.2)),paint.a);
    vec2 delta=P.xz-car.xy;
    vec2 axis=vec2(-car.w,car.z);
    vec2 footprint=abs(vec2(dot(delta,car.zw),dot(delta,axis)));
    base*=.26+.74*smoothstep(.0,.43,length(max(footprint-footprintSize+vec2(.08,.07),vec2(0.))));
    delta+=sun.xz/sun.y*.83;
    footprint=abs(vec2(dot(delta,car.zw),dot(delta,axis)));
    base*=.52+.48*smoothstep(.0,.36,length(max(footprint-footprintSize+vec2(.02,0.),vec2(0.))));
  }
  if(kind==6&&wall.x>.5){
    vec2 g=vec2(uv.x/(2.7+wall.y*1.1),(uv.y-.9)/3.15),f=fract(g),w=fwidth(g)+.0001;
    vec2 pane=smoothstep(vec2(.24,.26)-w,vec2(.24,.26)+w,f)*(1.-smoothstep(vec2(.76,.74)-w,vec2(.76,.74)+w,f));
    base=mix(base,vec3(.10,.12,.14),.88*pane.x*pane.y*step(0.,g.y)*(1.-smoothstep(.25,.9,max(w.x,w.y))));
  }
  if(look.x>0.){
    float m=grain(P*vec3(.35,.5,.35))*.6+grain(P*vec3(1.6,.9,1.6)+7.)*.4;
    base*=mix(1.,.62+.62*m,look.x)*(1.-look.y*smoothstep(.45,.85,grain(P*vec3(3.1,.22,3.1))));
  }
  vec3 n=dot(N,N)>.0001?normalize(N)*((leaf||gl_FrontFacing)?1.:-1.):normalize(cross(dFdx(P),dFdy(P)));
  vec3 q=shadow.xyz*.5+.5;
  float lit=1.;
  if(all(greaterThan(q,vec3(0.))) && all(lessThan(q,vec3(1.))))lit=texture(shade,vec3(q.xy,q.z-.00055));
  vec3 ambient=sky[0]+sky[1]*n.y+sky[2]*n.z+sky[3]*n.x+sky[4]*n.x*n.y+
    sky[5]*n.y*n.z+sky[6]*(3.*n.z*n.z-1.)+sky[7]*n.x*n.z+sky[8]*(n.x*n.x-n.y*n.y);
  vec3 ray=normalize(P-eye);
  float facing=max(0.,dot(n,sun))*lit;
  float rough=kind==2?mix(.85,.28,smoothstep(.83,1.,t.a)):look.z;
  float metal=kind==2?.25*smoothstep(.84,1.,t.a):look.w;
  vec3 spec=mix(vec3(.04),base,metal);
  vec3 rgb=base*((1.-metal)*(ambient+sunlight*facing)+emission);
  rgb+=spec*(ambient*(1.-.7*rough)+sunlight*facing*pow(max(dot(n,normalize(sun-ray)),0.),
    2.+80.*(1.-rough))*(1.-rough)*2.);
  if(kind==5){
    rgb*=mix(1.05,.82+.12*step(.75,C.g),lit)*(.87+.26*grain(P*28.));
  }
  float toward=max(dot(ray,sun),0.);
  if(leaf){
    rgb-=.10*ambient*base;
    rgb+=base*vec3(1.25,1.2,.45)*sunlight*pow(toward,2.5)*.314*grain(P*.9);
  }
  float d=1./gl_FragCoord.w,dd=d*haze.x;
  vec3 air=1.-exp(-(dd*dd*mix(.6,1.,exp(-max(P.y-6.,0.)*.03))*vec3(.9,1.,1.16)+d*.00055*haze.y*vec3(.7,1.,1.45)));
  // Match the softer contrast and black point of the reference captures.
  air=1.-(1.-air)*exp(-.00063*max(0.,d-12.));
  rgb=exposed(mix(rgb,fog+glow*pow(toward,5.),air));
  rgb=mix(rgb,vec3(dot(rgb,vec3(.3,.5,.2))),.1);
  rgb=.035+.94*rgb;
  outColor=vec4(rgb,kind==3?opacity:kind==4?t.a*opacity:1.);
}`,T=[`solid`,`cut`,`body`,`window`,`blend`,`ground`,`facade`],E=new l,D=new f,O=[0,0,0],k=[0,0,0,0];function A(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,C],[e.FRAGMENT_SHADER,w]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));return e.useProgram(t),new Proxy({},{get:(n,r)=>n[r]??=e.getUniformLocation(t,r)})}function j(e){let n=e.getContext(`webgl2`,{alpha:!0,antialias:!1,powerPreference:`high-performance`});if(!n)throw Error(`WebGL 2 unavailable`);let r=A(n),i=new d(56,1,.08,1550),p=new a(-55,55,48,-48,5,300),m=new l,h=new l,g=new l,_=new l,v=new l,y=new l,b=(e,t)=>n.uniformMatrix4fv(r[e],!1,t.elements),x=1024,S=n.createTexture(),C=n.createFramebuffer();if(n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,S),n.texStorage2D(n.TEXTURE_2D,1,n.DEPTH_COMPONENT24,x,x),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.bindFramebuffer(n.FRAMEBUFFER,C),n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,S,0),n.drawBuffers([n.NONE]),n.readBuffer(n.NONE),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error(`Shadow map unavailable`);n.bindFramebuffer(n.FRAMEBUFFER,null),n.uniform1i(r.shade,2),n.uniform1i(r.tiles,1),n.uniform1i(r.atlas,0),n.enable(n.DEPTH_TEST),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.clearColor(0,0,0,0);let w=(e,t)=>{n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t)},j=new Uint8Array(32768),M=20261222;for(let e=0;e<j.length;e+=2)j[e]=(M=Math.imul(M,1664525)+0x3c6ef35f)>>>24;for(let e=0;e<128;e++)for(let t=0;t<128;t++)j[2*(128*e+t)+1]=j[2*(128*((e+71)%128)+(t+37)%128)];w(3,n.createTexture()),n.texImage2D(n.TEXTURE_2D,0,n.RG8,128,128,0,n.RG,n.UNSIGNED_BYTE,j),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.uniform1i(r.dice,3);let ee=new l,N=new Float32Array(16),P=[0,0,1,0],te,F=1,I=`back`,L=0,R=0,z=1,B=0,V,ne=!0,H=()=>{Z=void 0,L=R=B=0,z=1};function U(){let t=F*Math.min(1,Math.sqrt(1.7*innerWidth/innerHeight));e.width=Math.round(innerWidth*t),e.height=Math.round(innerHeight*t),i.aspect=innerWidth/innerHeight,i.updateProjectionMatrix()}U(),addEventListener(`resize`,U);function*W(e,t){let r=n.createTexture();if(w(0,r),e.pixels){let{width:i,height:a,used:o,pixels:s}=e;n.texStorage2D(n.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(i,a))),n.RGBA8,i,a),yield`allocate`;let c=Math.max(1,Math.floor(t/(4*i)));for(let e=0;e<o;e+=c)w(0,r),n.texSubImage2D(n.TEXTURE_2D,0,0,e,i,Math.min(c,o-e),n.RGBA,n.UNSIGNED_BYTE,s,4*e*i),yield 4*i*Math.min(c,o-e);w(0,r)}else n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),e.close();return n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.generateMipmap(n.TEXTURE_2D),yield`mipmap`,r}let G=new Map,re=[],K={},q=new s,J,Y,X=!0,ie=1/0,ae=1/0,Z;function oe(e){let t=G.get(e);if(!t)return!1;for(let e of t.draws)n.deleteVertexArray(e.vao);for(let e of t.buffers)n.deleteBuffer(e);if(!e.startsWith(`rest-`))for(let e of t.images)n.deleteTexture(e);return t.draws.some(e=>e.g.cast&&!e.own)&&(X=!0),G.delete(e),!0}for(let e=0;e<4;e++)n.vertexAttrib4f(4+e,+(e===0),+(e===1),+(e===2),1);let se=new c(new f,3.4);function ce(e,t,i,a){let o=de?`back`:I,s,c,l;for(let{draws:u,race:d}of G.values())for(let{g:f,mode:p,own:h,bounds:g,part:x,vao:S,images:C,count:T,type:D,copies:A}of u){if(d&&(!ue||a)||h&&x!==`drive`&&x!==rt&&x!==it&&x!==at||h&&Q&&(o===`in`||f.actor!==nt))continue;let u=!h&&f.actor&&tt?.[f.actor];if(!h&&f.actor&&(!u?.length||e||a)||f.driver&&f.driver!==(o===`in`?`in`:`out`)||(a||et)&&h||e&&(!f.cast||h)||t!==(p===3||p===4)||!u&&g&&!q.intersectsBox(g))continue;f.side!==s?.side&&(f.side===2?n.disable(n.CULL_FACE):(n.enable(n.CULL_FACE),n.cullFace(f.side===1?n.FRONT:n.BACK)));let j=f.leaves?K[f.leaves.kind]||K.broad:f.picture;(!s||f.leaves||s.leaves)&&n.uniform3fv(r.leafUnits,f.leaves?.units||O),f.leaves&&n.uniform3fv(r.leafOrigin,f.leaves.origin);let M=j?.[0]??-1,ee=M<0?re[-M-1]:C[M];if(ee!==l&&(w(0,ee),l=ee),(j||!s||s.picture||s.leaves)&&n.uniform4fv(r.rect,j?j.slice(1):k),f.decal&&n.uniform4fv(r.decal,f.decal.slice(1)),f.tile&&n.uniform4fv(r[`zebras[0]`],f.zebras?f.zebras.flat().concat(...N).slice(0,16):N),n.uniform4fv(r.look,f.look||P),s&&f.glow===s.glow||n.uniform1f(r.emission,f.glow||0),s&&f.turn===s.turn||n.uniform1i(r.billboard,!!f.turn),n.uniform1i(r.leaf,!!(f.leaf||f.leaves||f.turn)),f.mode!==s?.mode&&n.uniform1i(r.kind,p),s&&f.repeat===s.repeat||n.uniform1i(r.tiled,!!f.repeat),f.opacity!==s?.opacity&&n.uniform1f(r.opacity,f.opacity),f.extent!==s?.extent&&n.uniform1f(r.extent,f.extent),(!s||f.tile||s.tile)&&n.uniform3fv(r.tile,f.tile||O),n.uniform3fv(r.origin,f.origin),n.uniform3fv(r.scale,f.scale),u){n.bindVertexArray(S);for(let e of u)se.center.setFromMatrixPosition(e),q.intersectsSphere(se)&&(b(`model`,e),n.drawElements(n.TRIANGLES,T,D,0));c=null,s=f}else{if(f.wheel){let{at:e,r:t,front:n}=f.wheel;_.makeRotationX(-i.roll/t),v.makeRotationY(n?-i.steer:0).multiply(_).setPosition(...e),y.makeTranslation(-e[0],-e[1],-e[2]),b(`model`,v.multiply(y).premultiply(m)),c=null}else c!==(h?m:E)&&(c=h?m:E,b(`model`,c));s=f,n.bindVertexArray(S),n.drawElementsInstanced(n.TRIANGLES,T,D,0,A)}}}let le=null,ue=!1,de=!1,et=!1,tt,Q=!1,nt,rt,it,at,ot=new MessageChannel;function $(){return new Promise(e=>{ot.port1.onmessage=e,ot.port2.postMessage(0)})}return{draw:function({me:a,height:o,traffic:s,kind:c=`auto`,body:l,racing:d=!1,race:f,looking:_,named:y},T,E){Q=c===`walk`,rt=`player-`+c,it=c===`auto`?`cabin`:`cabin-`+c,at=`passengers-`+c,Q&&(nt=`walk-0-`+Math.floor(a.roll/l.models[0].stride%1*l.frames));let O=Q?{L:.44,W:.44,back:[I===`far`?6:3,2],top:8}:t[c],k=l?.axle||Y;et=_&&!E,de=f?.state===`done`&&!E,tt=s?.poses,ue!==d&&(ue=d,X=!0);let{e:A,n:j,h:M,v:N}=a,P=Math.sin(M),F=Math.cos(M),B=-k[0],H=-k[1],U=O.W*.42,W=o(A+P*B,j+F*B),G=o(A+P*H,j+F*H),K=Math.atan2(o(A+F*U,j-P*U)-o(A-F*U,j+P*U),2*U);m.makeRotationFromEuler(new u(Math.atan2(W-G,B-H),-M,K,`YXZ`)).setPosition(A,(W*-H+G*B)/(B-H)+.012,-j),Q&&m.makeRotationY(-(a.dir??M)).setPosition(A,o(A,j)+a.lift+.012,-j),O.two&&m.multiply(v.makeRotationZ(-Math.atan(N*N*Math.tan(a.steer)/O.wb/9.8))),Z??=M,Z+=Math.atan2(Math.sin(M-Z),Math.cos(M-Z))*(1-Math.exp(-4.2*T));let[oe,se]=O.back,ot=z*oe*(1+.16*Math.min(1,Math.abs(N)/14)),$=o(A,j);V=(I===`in`||Q?M:Z)+L;let st=Math.sin(V),ct=Math.cos(V),lt=a.slope,ut=Math.min(1.35,Math.max(.06,.27-R));if(i.position.set(A-st*ot*Math.cos(ut),$+se*.5+ot*Math.sin(ut)-lt*ot*.55,-j+ct*ot*Math.cos(ut)),i.lookAt(A+st*3.41,$+se*.53+lt*3.41,-j-ct*3.41),et)V=M+L,i.position.set(A,$+2.1,-j),i.rotation.set(R+(y?.087:0),-V,0,`YXZ`);else if(de){let e=f.C.finish;V=e.h;let t=Math.max(8.3,3.8/i.aspect),n=o(e.e,e.n);i.position.set(e.e-Math.sin(V)*t,n+3.45,-e.n+Math.cos(V)*t),i.lookAt(e.e,n+1.8,-e.n)}else if(I===`top`){let e=O.top*z;i.position.set(A-st*e*.42,$+e,-j+ct*e*.42),i.lookAt(A+st*2.2,$,-j-ct*2.2)}else I===`in`&&(i.position.fromArray(l?.eye||J.eye).applyMatrix4(m),i.rotation.set(Q?R:R+Math.atan(lt)-.07,-V-a.steer*.2,Q?0:K,`YXZ`));if(E){let{e,n:t,h:n}=E;i.position.set(e,o(e,t)+2.1,-t),i.lookAt(e+Math.sin(n),i.position.y,-t-Math.cos(n))}i.fov=E?70:et?(y?80:70)/z:!de&&I===`in`?72/z:56,i.updateProjectionMatrix(),le&&!E&&le(),n.uniform2f(r.footprintSize,O.L*.5,O.W*.5),n.uniform4f(r.car,E||et?1e5:A,-j,P,-F),i.updateMatrixWorld(),n.uniform3fv(r.eye,i.position.toArray()),w(1,re[0]),(X||Math.hypot(A-ie,j-ae)>24)&&(ie=A,ae=j,X=!1,p.position.set(A,$,-j).addScaledVector(D.fromArray(J.sun),160),p.lookAt(A,$,-j),p.updateMatrixWorld(),g.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),b(`light`,g),b(`vp`,g),n.uniform1i(r.depthOnly,1),w(2,null),n.bindFramebuffer(n.FRAMEBUFFER,C),n.viewport(0,0,x,x),q.setFromProjectionMatrix(g),n.clear(n.DEPTH_BUFFER_BIT),ne&&ce(!0,!1,a),n.bindFramebuffer(n.FRAMEBUFFER,null),w(2,S)),n.viewport(0,0,e.width,e.height),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),b(`vp`,h.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)),q.setFromProjectionMatrix(h),n.uniform1i(r.depthOnly,0),ce(!1,!1,a,E),n.bindVertexArray(null),n.disable(n.CULL_FACE),n.depthFunc(n.LEQUAL),n.uniform1i(r.kind,7),w(0,te),b(`rays`,ee.copy(i.matrixWorld).setPosition(0,0,0).multiply(i.projectionMatrixInverse)),n.drawArrays(n.TRIANGLES,0,3),n.depthFunc(n.LESS),n.enable(n.BLEND),n.depthMask(!1),ce(!1,!0,a,E),n.depthMask(!0),n.disable(n.BLEND)},present:async function(e=!1){let t=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);for(n.flush(),e?await $():await new Promise(requestAnimationFrame);n.clientWaitSync(t,0,0)===n.TIMEOUT_EXPIRED;)await new Promise(e=>setTimeout(e,1));if(n.deleteSync(t),n.isContextLost())throw Error(`Graphics unavailable`)},turn:$,upload:function*(e,{data:t,get:i,bitmaps:a},s=262144){let c=e.startsWith(`rest-`)?G.get(e.slice(5)).images:[],l=[],u=[];for(let e of a)c.push(yield*W(e,s)),yield;if(e===`surfaces`||e===`route`||e===`extensions`){let n=e===`surfaces`?0:e===`route`?1:3;c.forEach((e,t)=>{re[n+t]=e}),Object.assign(K,t.leaves)}if(t.world){let e=t.light;te=c.at(-1),w(0,te),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.uniform3fv(r[`sky[0]`],e.sky),n.uniform3fv(r.sunlight,e.sun),n.uniform3fv(r.fog,e.fog),n.uniform3fv(r.glow,e.glow),n.uniform2f(r.haze,e.dense,e.day),J=t.world,Y=t.axle,n.uniform3fv(r.sun,J.sun),n.uniform4fv(r[`ground[0]`],[`concrete`,`asphalt`,`soil`,`verge`,`cobble`].flatMap(e=>t.maps[e].slice(1)))}let d=new Map;for(let r of t.groups){let t=n.createVertexArray();n.bindVertexArray(t);function*a(e,r=n.ARRAY_BUFFER){let a=i(e),o=e[1]+`:`+r,c=d.get(o);if(c)n.bindBuffer(r,c);else{if(c=n.createBuffer(),u.push(c),n.bindBuffer(r,c),d.set(o,c),a.byteLength<=s)n.bufferData(r,a,n.STATIC_DRAW);else{n.bufferData(r,a.byteLength,n.STATIC_DRAW);for(let e=0;e<a.byteLength;e+=s){let i=Math.min(s,a.byteLength-e);n.bufferSubData(r,e,new Uint8Array(a.buffer,a.byteOffset+e,i)),yield i,n.bindVertexArray(t),n.bindBuffer(r,c)}return a}yield a.byteLength,n.bindVertexArray(t),n.bindBuffer(r,c)}return a}for(let[e,t,i,o,s]of[[0,r.p,n.SHORT,3,!1],[1,r.n,n.BYTE,3,!0],[2,r.c,n.UNSIGNED_BYTE,3,!0],[3,r.uv,n.SHORT,2,!0],[8,r.tag,n.UNSIGNED_BYTE,2,!0]])t&&(yield*a(t),n.enableVertexAttribArray(e),n.vertexAttribPointer(e,o,i,s,0,0));if(r.instances){yield*a(r.instances);for(let e=0;e<4;e++)n.enableVertexAttribArray(4+e),n.vertexAttribPointer(4+e,4,n.FLOAT,!1,64,e*16),n.vertexAttribDivisor(4+e,1)}if(r.leaves){let{centre:e,turn:t,size:i,shade:o}=r.leaves;for(let[r,s,c,l]of[[4,e,n.SHORT,3],[5,t,n.BYTE,4],[6,i,n.UNSIGNED_BYTE,1],[7,o,n.UNSIGNED_BYTE,1]])yield*a(s),n.enableVertexAttribArray(r),n.vertexAttribPointer(r,l,c,!1,0,0),n.vertexAttribDivisor(r,1)}let p=yield*a(r.i,n.ELEMENT_ARRAY_BUFFER),m=(e===`drive`||e.startsWith(`cabin`)||e.startsWith(`player-`)||e===`passengers-bus`)&&r.mode!==`ground`,h=r.bounds?new o(new f().fromArray(r.bounds),new f().fromArray(r.bounds,3)):!m&&!r.instances&&!r.leaves&&new o().setFromCenterAndSize(new f(...r.origin),new f(...r.scale).multiplyScalar(65534));l.push({g:r,vao:t,images:c,own:m,bounds:h,part:e,mode:T.indexOf(r.mode),type:p.BYTES_PER_ELEMENT===2?n.UNSIGNED_SHORT:n.UNSIGNED_INT,count:p.length,copies:r.instances?r.instances[2]/16:r.leaves?.count??1}),yield}n.bindVertexArray(null),oe(e),G.set(e,{draws:l,buffers:u,images:c,race:e===`race`}),l.some(e=>e.g.cast&&!e.own)&&(X=!0)},drop:oe,camera:i,reset:H,hook(e){le=e},get hooked(){return!!le},has:e=>G.has(e),count:()=>G.size,list:()=>[...G.keys()],getPixelRatio:()=>e.width/innerWidth,get mode(){return I},get heading(){return V},changeMode(){I=`back`,H()},nextView(){I=Q?I===`back`?`far`:I===`far`?`in`:`back`:I===`back`?`top`:I===`top`&&G.has(it)?`in`:`back`,H()},detail(e){F={phone:1,balanced:1.2,full:1.5}[e],U()},shadows(e){ne=e,X=!0},look({look:{dx:e,dy:t},zoom:n},r,i){return e||t||n?(B=0,L+=e,R=Math.max(-1,Math.min(1,R+t)),z=Math.max(.72,Math.min(1.7,z*Math.exp(n*(I===`in`?-.001:.001)))),!0):(B+=r)>3&&Math.abs(i)>1&&Math.abs(L)+Math.abs(R)>.001&&(L*=Math.exp(-1.5*r),R*=Math.exp(-1.5*r),!0)}}}function M({play:t,world:n,view:r,screen:a,refresh:o,cancel:s}){let{marks:c}=n,l=c[0],u=c.at(-1),d=`court-phone-auto-1`,f=e=>{let r=t.route?.guide||n.guide,i=Math.max(0,Math.min(r.length-1,(e-l.s+36)/2)),a=Math.floor(i),o=r[a],s=r[a+1]||o;return[o[0]+(s[0]-o[0])*(i-a),o[1]+(s[1]-o[1])*(i-a)]},m={start:l,finish:u,marks:c,P:{at:f}},h=document.createElement(`div`);h.className=`race`,h.hidden=!0,h.innerHTML=`<div class="race-top"><p class="race-t" role="timer"></p>
    <p class="race-n"><i aria-hidden="true">${p(`go`)}</i><span></span></p></div>
    <p class="race-big" role="status"></p>
    <div class="race-end" hidden><p>City Centre</p><p class="race-r"></p><p class="race-s"></p>
    <div><button aria-label="Try again">${p(`replay`)}</button>
    <button aria-label="Leave the race">${p(`close`)}</button></div></div>`,document.body.append(h);let g=e=>h.querySelector(e),_=g(`.race-big`),v=g(`.race-t`),y=g(`.race-end`),b=g(`.race-top`),x,S=0,C=!1;try{let e=JSON.parse(localStorage.getItem(d));e?.time>0&&Array.isArray(e.splits)&&(x=e)}catch{}function w(e,t=``,n=1.2){_.textContent=e,_.className=`race-big on `+t,S=n}let T=()=>[`2_0`,`1_0`].every(e=>r.has(e)||r.has(`far-`+e));function E(n,c){if(s(),t.reset(),r.reset(),t.racing=n,t.race=n?new i(m,x):null,h.hidden=!n,b.hidden=!1,y.hidden=!0,h.className=`race waiting`,v.textContent=e(0),n){let e=t.race;c!==void 0&&(e.left=c),w(String(Math.max(1,Math.min(3,Math.ceil(e.left)))),``,e.left+.1),e.left||O(0)}(C=!T())&&(a.hidden=!1,a.querySelector(`button`).hidden=!0,a.querySelector(`.pct`).hidden=!0,a.querySelector(`[role=status]`).textContent=`Returning to Bunts Hostel…`),o()}function D(){s(),t.racing=!1,t.race=null,h.hidden=!0,t.openRoads?.(),o()}y.querySelector(`button`).onclick=()=>E(!0),y.querySelector(`button:last-child`).onclick=D;function O(n){if(C){if(!T())return;C=!1,a.hidden=!0,o()}let r=t.race;if(!r||r.state===`done`)return;let i=r.update(n,t.me);if(S>0&&(S-=n)<=0&&_.classList.remove(`on`),i===`count`&&w(String(Math.ceil(r.left))),i===`go`&&(h.classList.remove(`waiting`),w(`GO`,`go`,.9)),i===`mark`){let t=r.gap;w(t===null?e(r.t):(t<0?`−`:`+`)+Math.abs(t).toFixed(1),`small `+(t===null?``:t<0?`good`:`late`),1.8)}if(i===`finish`){if(s(),t.me.v=0,b.hidden=!0,_.classList.remove(`on`),y.hidden=!1,g(`.race-r`).textContent=e(r.t),g(`.race-s`).textContent=r.record?`Your best by auto`:`Best `+e(x.time),r.record){x={time:r.t,splits:r.splits};try{localStorage.setItem(d,JSON.stringify(x))}catch{}}return}let c=e(r.t);if(c===v.textContent&&!i)return;v.textContent=c,g(`.race-n span`).textContent=r.off>14?`Back to the road`:r.todo.name+`, `+Math.round(r.far/10)*10+` m`;let[l,p]=f(Math.min(u.s,r.s+22));g(`.race-n i`).style.transform=`rotate(`+(Math.atan2(l-t.me.e,p-t.me.n)-t.me.h)+`rad)`}return{tick:O,back:function(){let e=t.race;if(!e){s(),t.recover()&&(r.reset(),o());return}if(e.state!==`run`)return;let n=Math.max(l.s-4,e.s-4),[i,a]=f(n),[c,u]=f(n+2);s(),t.reset(),Object.assign(t.me,{e:i,n:a,h:Math.atan2(c-i,u-a)}),r.reset(),o(),w(`Back on the road`,`small`)},begin:e=>E(!0,e),toggle:()=>t.racing?D():E(!0),best:()=>x&&e(x.time),get paused(){return C||!!t.race&&t.race.state!==`run`}}}function ee({choose:e,openMap:t,canvas:r,play:i,view:a,world:o,stats:s,screen:c,refresh:l}){let u=new Set,d={preset:`phone`,shadow:!0},f=new URL(location.href);f.searchParams.delete(`fast`),f.searchParams.set(`slow`,``);let p=M({play:i,world:o,view:a,screen:c,refresh:l,cancel(){u.clear(),m.controls.cancel()}}),m=n({surface:r,state:{modes:s.area?[`walk`,`car`,`auto`,`bus`,`truck`,`ace`,`ape`,`bike`,`scooter`,`look`]:null,map:o.map,quality:d,presets:[`phone`,`balanced`,`full`],knobs:[[`shadow`,`Sun shadows`,`switch`,!0]],settings:[`detail`,`controls`,`about`],shortcuts:[[`W A S D`,`move`],[`Shift`,`run`],[`Space`,`brake or jump`],[`C`,`next view`],[`R`,`back on the road`],[`Drag`,`look`],[`Scroll`,`zoom`]]},actions:{openMap:t,setMode:e,race:()=>{if(!s.area)return p.toggle();[`car`,`walk`,`bus`].includes(i.kind)?location.assign(`?slow&race=`+i.kind):location.assign(c.querySelector(`a`).href)},respawn:p.back,nextView(){i.looking?i.looking=!1:a.nextView(),l()},setPreset(e){d.preset=e,a.detail(e),l()},setKnob(e,t){d[e]=t,a.shadows(t),l()}}});m.el.id=`pedals`;let h=document.createElement(`a`);h.href=f.href,h.textContent=`Open the regular drive`,h.className=`regular-drive`,m.el.querySelector(`.u-pop.settings`).append(h),m.show(!1);let{controls:g}=m,_=e=>m.update({mode:i.kind,view:a.mode,heading:a.heading??i.me.h,e:i.me.e,n:i.me.n,speed:i.me.v,fps:s.fps,fov:a.mode===`in`?72:56,racing:!!i.racing},e);return _(0),addEventListener(`keydown`,e=>{e.defaultPrevented||e.metaKey||e.ctrlKey||e.target.matches?.(`input,button,a`)||(e.code===`KeyC`&&!e.repeat&&(a.nextView(),l()),e.code===`KeyR`&&!e.repeat&&m.el.querySelector(`.back-b`).click(),u.add(e.code))}),addEventListener(`keyup`,e=>u.delete(e.code)),addEventListener(`blur`,()=>{u.clear(),g.cancel()}),{ui:m,race:p,clear(){u.clear(),m.controls.cancel()},update(e,t){let n=g.read(e);(u.has(`ArrowUp`)||u.has(`KeyW`))&&(n.y=1),(u.has(`ArrowDown`)||u.has(`KeyS`))&&(n.y=-1),(u.has(`ArrowLeft`)||u.has(`KeyA`))&&(n.x=-1),(u.has(`ArrowRight`)||u.has(`KeyD`))&&(n.x=1),u.has(`Space`)&&(n.stop=!0),i.kind===`walk`?(n.run||=u.has(`ShiftLeft`)||u.has(`ShiftRight`),n.turn=u.has(`KeyA`)||u.has(`KeyD`)||u.has(`ArrowRight`)||u.has(`ArrowLeft`)?n.x:0,a.look({...n,look:{dx:0,dy:n.look.dy}},e,0)&&l()):a.look(n,e,i.me.v)&&l(),p.paused||i.step(n,e),p.tick(t),_(e)}}}async function N({path:e,manifest:t,screen:n,initial:r,pending:i,race:a}){let o=document.querySelector(`#view`),s=n.querySelector(`.pct`),c=await t,l=a?c:c.files,u=!a&&h(c,new URLSearchParams(location.search));if(!a){if(!u){let e=new URL(location.href);e.searchParams.delete(`fast`),e.searchParams.set(`slow`,``),location.replace(e);return}r=u.keys,u.named&&(n.querySelector(`h1`).textContent=u.label)}let d=r.reduce((e,t)=>e+l[t][0],0),f=0,p=!0;addEventListener(`resize`,()=>{p=!0});let g={fallback:[],fps:0,load:0,frames:0,maxGap:0},_=0;function y(e){e!==_&&(_=e,s.setAttribute(`aria-valuenow`,e),s.textContent=e+`%`,n.style.setProperty(`--progress`,e+`%`))}let b=new Worker(new URL(new URL(`decode.worker-B48KuH-s.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),x=new Map,C=0,w=!1;b.onerror=()=>{w=!0;for(let e of x.values())e.reject(Error(`City decoder stopped`));x.clear()},b.onmessage=({data:{id:e,error:t,buffer:n,bitmaps:r}})=>{let i=x.get(e);x.delete(e),t?i.reject(Error(t)):i.resolve({...v(n),bitmaps:r})};function T(e,t){return new Promise((n,r)=>{if(w)throw Error(`City decoder unavailable`);let i=C++;x.set(i,{resolve:n,reject:r}),b.postMessage({id:i,stream:e,key:t},[e])})}async function E(t,n=!1){let[r,a]=l[t],o=n&&!!crypto.subtle,s=await(i.get(t)??fetch(e+t+`.pcz`,{integrity:a,signal:AbortSignal.timeout(12e3)}));if(i.delete(t),!s.ok)throw Error(t+` unavailable`);let c=s.body;if(o){let e=new Uint8Array(r),n=0;for await(let t of c)e.set(t,n),n+=t.length,f+=t.length,y(Math.min(99,Math.floor(100*f/d)));let i=await crypto.subtle.digest(`SHA-256`,e);if(n!==r||`sha256-`+btoa(String.fromCharCode(...new Uint8Array(i)))!==a)throw Error(t+` damaged`);c=new Blob([e]).stream()}let u=await T(c,t);return n&&!o&&(f+=r,y(Math.min(99,Math.floor(100*f/d)))),u}let D=(e,t)=>E(e,t).catch(t=>{if(e.startsWith(`far-`)){if(g.fallback.push(e),u)throw t;return null}if(e===`trees-junction`)return g.fallback.push(e),E(`far-junction`);if(!l[`far-`+e])throw t;return g.fallback.push(e),E(`far-`+e)}),O=r.map(e=>D(e,!0)),k=j(o);async function A(e,t){let n=!!g.load,r=n?`maxDrivingUpload`:`maxOpeningUpload`,i=k.upload(e,t,u?(n?64:128)*1024:(n?128:256)*1024),a=(n?384:768)*1024/(u?2:1),o=u&&n&&g.front&&!g.frontInstalled&&[`route`,`extensions`,u.front,u.second,`rest-`+u.front].includes(e),s=!1,c=0;for(;!s;){let t=performance.now(),l=0,u=!1;do{let e=i.next();if(s=e.done,typeof e.value==`number`)l+=e.value;else if(e.value){u=!0;break}}while(!s&&l<a&&performance.now()-t<1);let d=!o||s||u||++c>=12;d&&(c=0);let f=d?k.present(!0):k.turn(),p=performance.now()-t;p>(g[r]||0)&&(g[r]=p,n?g.slowestUpload=e:g.slowestOpening=e),await f}p=!0}let M=Promise.resolve(),N=(e,t)=>t?M=M.then(()=>A(e,t)):M,P=await Promise.all(O.map(async(e,t)=>{let n=await e,i=r[t];if(i.startsWith(`area-`)||await N(i===`trees-junction`?`far-junction`:i,n),!t||i.startsWith(`area-`)||i.startsWith(`player-`))return n})),te=[`rest-2_0`,`rest-1_0`];async function F(e){let t=e.slice(5);if(!g.fallback.includes(t))try{await N(e,await E(e))}catch{g.fallback.push(e),await N(t,await D(`far-`+t))}}let I=innerWidth/innerHeight>.68;a&&I&&await Promise.all(te.map(F));let L=S(P[0]),R=()=>{p=!0};u&&(L.returns=c.returns,L.extend(P[2],!0),L.select(u.kind===`look`?`auto`:u.kind,P[3]),L.place(u),L.looking=u.kind===`look`,L.named=u.named,g.area=r[2]);let z=0,B=e=>[e===`auto`?`cabin`:`cabin-`+e,`passengers-`+e].filter(e=>l[e]);async function V(e,t){for(let n of B(e)){if(t!==z)return;if(!k.has(n))try{let r=await E(n);if(t!==z)return;await N(n,r),e!==L.kind&&k.drop(n)}catch{g.fallback.push(n)}}}async function ne(e){let t=++z;if(e===`look`||e===L.kind){W.controls.cancel(),L.me.v=0,L.looking=e===`look`,k.changeMode(),R(),V(L.kind,t);return}let r=`player-`+e;W.hint(e===`walk`?`Getting ready to walk…`:`Loading vehicle…`);try{let n=await E(r);if(t!==z)return;if(await N(r,n),t!==z){L.kind!==e&&k.drop(r);return}for(let e of[`player-`+L.kind,...B(L.kind)])k.drop(e);W.controls.cancel(),L.select(e,n),k.changeMode(),R(),V(e,t)}catch(e){t===z&&n.unavailable(e)}}let H=null,U=null,{ui:W,race:G,update:re,clear:K}=ee({choose:ne,openMap:async function(){if(q&&!U)try{U=m(()=>import(`./map-DaukQ4Lm.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]),import.meta.url);let{cityMap:e}=await U;(H??=e({play:L,view:k,choose:ne,share:(e,t)=>L.share?.(e,t)??0,refresh:R,leaveRace(){(L.racing||L.race)&&G.toggle()},pause(){q=!1,K(),W.show(!1)},resume(){q=!0,W.show(!0),R(),J=Y=performance.now(),X=0,ie=J+1200,requestAnimationFrame(ae)}})).show(!0);let t=performance.now();requestAnimationFrame(function e(n){H.on&&(H.frame(Math.min(.05,Math.max(0,n-t)*.001)),t=n,requestAnimationFrame(e))})}catch(e){console.error(e),W.hint(`The map needs a connection`)}finally{U=null}},screen:n,canvas:o,play:L,view:k,world:P[0].data.world,stats:g,refresh:R}),q=!1,J=0,Y=0,X=0,ie=0;document.addEventListener(`visibilitychange`,()=>{document.hidden||(J=Y=performance.now(),X=0,p=!0)});function ae(e){if(!q)return;let t=Math.max(0,e-J),n=Math.min(.05,t*.001);if(!document.hidden){J&&(g.maxGap=Math.max(g.maxGap,t));let{e:r,n:i,h:a,steer:o,lift:s}=L.me;re(n,t*.001),L.traffic?.step(n),L.people?.step(n),(r!==L.me.e||i!==L.me.n||a!==L.me.h||s!==L.me.lift||o!==L.me.steer)&&(ie=e+1200),(p||k.hooked||L.traffic||e<ie)&&(k.draw(L,n),g.frames++,X++,p=!1,g.frontInstalled&&!g.frontDraw&&(g.frontDraw=Math.round(performance.now()),g.bareMs=g.frontDraw-g.entered)),e-Y>=1e3&&(g.fps=Math.round(X*1e3/(e-Y)),X=0,Y=e)}J=e,requestAnimationFrame(ae)}L.looking&&(k.draw({...L,looking:!1},0),await k.present()),k.draw({...L,racing:a},0),p=!1,await k.present(),y(100),n.querySelector(`[role=status]`).textContent=`Ready to drive`,n.enter=()=>{q||(clearTimeout(n.timer),n.querySelector(`output`).hidden=!0,g.entered=Math.round(performance.now()),q=!0,n.hidden=!0,W.show(!0),a&&G.begin(n.left?.()),J=Y=performance.now(),ie=J+1e3,requestAnimationFrame(ae))},n.requested&&n.enter(),g.load=Math.round(performance.now()),window.__drive={stats:g,play:L,get race(){return L.race},renderer:k,ui:W};async function Z(){I||await Promise.all(te.map(F));for(let e of[`far-town`,`cabin`,`2_1`,`3_0`,`far-0_-1`,`far-2_-1`,`far-3_1`,`far-3_-1`])try{await N(e,await D(e,!1))}catch{g.fallback.push(e)}g.complete=!0}try{let{follow:t}=await m(async()=>{let{follow:e}=await import(`./route-DMclBoXx.js`);return{follow:e}},[],import.meta.url);await t({local:u,path:e,files:l,fetchPiece:E,put:N,play:L,view:k,stats:g,finishSquare:F,surroundings:Z,refresh:R,unavailable:n.unavailable})}catch(e){return g.fallback.push(`route`),n.unavailable(e)}if(u){z||V(L.kind,z);try{await N(`far-town`,await D(`far-town`))}catch{g.fallback.push(`far-town`)}g.complete=!0}try{let[{traffic:e},t]=await Promise.all([m(()=>import(`./traffic-0HNaRaPN.js`),__vite__mapDeps([15,16,3]),import.meta.url),E(`traffic`)]);await N(`traffic`,t),L.traffic=e(t,L)}catch(e){return g.fallback.push(`traffic`),n.unavailable(e)}try{let[{people:e},t]=await Promise.all([m(()=>import(`./people-M2mF5qGR.js`),__vite__mapDeps([17,3,16]),import.meta.url),E(`people`)]);await N(`people`,t),L.people=e(t,L)}catch(e){g.fallback.push(`people`),n.unavailable(e)}}export{N as start};