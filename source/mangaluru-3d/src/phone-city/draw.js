// WebGL 2 consumes the packed attributes directly. One daylight program,
// with the same alpha cuts for the sun's depth pass and the driver's view.
import { Frustum, Sphere, Box3, Matrix4, Vector3, PerspectiveCamera, OrthographicCamera, Euler } from 'three';
import { VEHICLES } from '../game/handling.js';

const vertex=`#version 300 es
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
}`;
const fragment=`#version 300 es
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
}`;

const kinds=['solid','cut','body','window','blend','ground','facade'];
const unit=new Matrix4(), direction=new Vector3(), zero=[0,0,0], blank=[0,0,0,0];
function program(gl) {
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const s=gl.createShader(type);
    gl.shaderSource(s,src); gl.compileShader(s); gl.attachShader(p,s); gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  return new Proxy({}, {get:(cache,k)=>cache[k]??=gl.getUniformLocation(p,k)});
}

export function renderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2 unavailable');
  const u=program(gl), camera=new PerspectiveCamera(56,1,.08,1550), light=new OrthographicCamera(-55,55,48,-48,5,300);
  const model=new Matrix4(), vp=new Matrix4(), sunVP=new Matrix4(), spin=new Matrix4(), steer=new Matrix4(), offset=new Matrix4();
  const mat=(key,m)=>gl.uniformMatrix4fv(u[key],false,m.elements);
  const size=1024, map=gl.createTexture(), fb=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,map,0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow map unavailable');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.uniform1i(u.shade,2); gl.uniform1i(u.tiles,1); gl.uniform1i(u.atlas,0);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0,0,0,0);
  const bind=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);};
  // Same small noise tile as reveal.js, two adjacent planes in RG.
  const noise=new Uint8Array(128*128*2);
  let seed=20261222;
  for(let i=0;i<noise.length;i+=2)noise[i]=(seed=Math.imul(seed,1664525)+1013904223)>>>24;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++)noise[2*(128*y+x)+1]=noise[2*(128*((y+71)%128)+(x+37)%128)];
  bind(3,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,128,128,0,gl.RG,gl.UNSIGNED_BYTE,noise);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.uniform1i(u.dice,3);
  const rays=new Matrix4(),emptyZebras=new Float32Array(16),plain=[0,0,1,0];
  let skyTexture;
  let resolution=1, mode='back', yaw=0, pitch=0, zoom=1, idle=0, heading, shadows=true;
  const reset=()=>{orbit=undefined;yaw=pitch=idle=0;zoom=1;};
  function resize(){
    // When the browser bars slide away, keep the same pixel budget as
    // a 1:1.7 portrait view. Only the 3D canvas changes, never the HUD.
    const scale=resolution*Math.min(1,Math.sqrt(1.7*innerWidth/innerHeight));
    canvas.width=Math.round(innerWidth*scale); canvas.height=Math.round(innerHeight*scale);
    camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize',resize);
  function* texture(bitmap,step){
    const t=gl.createTexture(); bind(0,t);
    if(bitmap.pixels){
      const {width,height,used,pixels}=bitmap;
      gl.texStorage2D(gl.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(width,height))),gl.RGBA8,width,height);
      yield 'allocate';
      const rows=Math.max(1,Math.floor(step/(4*width)));
      for(let y=0;y<used;y+=rows){
        bind(0,t);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,width,Math.min(rows,used-y),gl.RGBA,gl.UNSIGNED_BYTE,pixels,4*y*width);
        yield 4*width*Math.min(rows,used-y);
      }
      bind(0,t);
    }else{
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
      bitmap.close();
    }
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    yield 'mipmap';
    return t;
  }
  const parts=new Map(), shared=[], leaves={}, visible=new Frustum();
  let world, axle, dirty=true, lastX=Infinity,lastZ=Infinity, orbit;
  function* upload(name,{data,get,bitmaps},step=256*1024) {
    const images=name.startsWith('rest-')?parts.get(name.slice(5)).images:[], draws=[], buffers=[];
    for(const bitmap of bitmaps){images.push(yield* texture(bitmap,step));yield;}
    if(name==='surfaces'||name==='route'||name==='extensions'){
      const offset=name==='surfaces'?0:name==='route'?1:3;
      images.forEach((image,i)=>{shared[offset+i]=image;});
      Object.assign(leaves,data.leaves);
    }
    if(data.world){
      const l=data.light;
      skyTexture=images.at(-1);
      bind(0,skyTexture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform3fv(u['sky[0]'],l.sky); gl.uniform3fv(u.sunlight,l.sun);
      gl.uniform3fv(u.fog,l.fog);gl.uniform3fv(u.glow,l.glow);
      gl.uniform2f(u.haze,l.dense,l.day);
      world=data.world; axle=data.axle;
      gl.uniform3fv(u.sun,world.sun);
      gl.uniform4fv(u['ground[0]'],['concrete','asphalt','soil','verge','cobble'].flatMap(k=>data.maps[k].slice(1)));
    }
    const sent=new Map();
    for(const g of data.groups){
      const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
      function* send(ref,target=gl.ARRAY_BUFFER) {
        const a=get(ref),id=ref[1]+':'+target;
        let buf=sent.get(id);
        if(buf)gl.bindBuffer(target,buf);
        else {
          buf=gl.createBuffer(); buffers.push(buf); gl.bindBuffer(target,buf);
          sent.set(id,buf);
          // A single intersection mesh can be several megabytes. Other
          // draws may have rebound the VAO and the buffer after each yield.
          if(a.byteLength<=step)gl.bufferData(target,a,gl.STATIC_DRAW);
          else {
            gl.bufferData(target,a.byteLength,gl.STATIC_DRAW);
            for(let i=0;i<a.byteLength;i+=step){
              const n=Math.min(step,a.byteLength-i);
              gl.bufferSubData(target,i,new Uint8Array(a.buffer,a.byteOffset+i,n));
              yield n;
              gl.bindVertexArray(vao);gl.bindBuffer(target,buf);
            }
            return a;
          }
          yield a.byteLength;
          gl.bindVertexArray(vao);gl.bindBuffer(target,buf);
        }
        return a;
      }
      for(const [i,ref,type,n,norm] of [[0,g.p,gl.SHORT,3,false],[1,g.n,gl.BYTE,3,true],[2,g.c,gl.UNSIGNED_BYTE,3,true],[3,g.uv,gl.SHORT,2,true],[8,g.tag,gl.UNSIGNED_BYTE,2,true]]) {
        if(!ref)continue;
        yield* send(ref); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,type,norm,0,0);
      }
      if(g.instances) {
        yield* send(g.instances);
        for(let i=0;i<4;i++){
          gl.enableVertexAttribArray(4+i); gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,64,i*16); gl.vertexAttribDivisor(4+i,1);
        }
      }
      if(g.leaves) {
        const {centre,turn,size,shade}=g.leaves;
        for(const [i,ref,type,n] of [[4,centre,gl.SHORT,3],[5,turn,gl.BYTE,4],[6,size,gl.UNSIGNED_BYTE,1],[7,shade,gl.UNSIGNED_BYTE,1]]){
          yield* send(ref);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,false,0,0);gl.vertexAttribDivisor(i,1);
        }
      }
      const idx=yield* send(g.i,gl.ELEMENT_ARRAY_BUFFER);
      const own=(name==='drive'||name.startsWith('cabin')||name.startsWith('player-')||name==='passengers-bus')&&g.mode!=='ground';
      const bounds=g.bounds?new Box3(new Vector3().fromArray(g.bounds),new Vector3().fromArray(g.bounds,3)):
        !own&&!g.instances&&!g.leaves&&new Box3().setFromCenterAndSize(new Vector3(...g.origin),new Vector3(...g.scale).multiplyScalar(65534));
      draws.push({g,vao,images,own,bounds,part:name,mode:kinds.indexOf(g.mode),type:idx.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,
        count:idx.length,copies:g.instances?g.instances[2]/16:(g.leaves?.count??1)});
      yield;
    }
    gl.bindVertexArray(null);
    drop(name);
    parts.set(name,{draws,buffers,images,race:name==='race'});
    if(draws.some(d=>d.g.cast&&!d.own))dirty=true;
  }
  function drop(name){
    const old=parts.get(name);
    if(!old)return false;
    for(const d of old.draws)gl.deleteVertexArray(d.vao);
    for(const b of old.buffers)gl.deleteBuffer(b);
    if(!name.startsWith('rest-'))for(const t of old.images)gl.deleteTexture(t);
    if(old.draws.some(d=>d.g.cast&&!d.own))dirty=true;
    parts.delete(name);
    return true;
  }
  // With the instance arrays disabled these are an identity pose with a white tint.
  for(let i=0;i<4;i++)gl.vertexAttrib4f(4+i,+(i===0),+(i===1),+(i===2),1);
  const actorBounds=new Sphere(new Vector3(),3.4);
  function pass(shadow,blend,me,fixed) {
    // Most draws share the same model matrix, sheet and surface mode.
    // Re-sending these was the hottest part of the Pixel CPU profile.
    const modeOfView=finished?'back':mode;
    let prev,pose,bound;
    for(const {draws,race} of parts.values())for(const {g,mode,own,bounds,part,vao,images,count,type,copies} of draws) {
      if(race&&(!racing||fixed))continue;
      if(own&&part!=='drive'&&part!==playerKey&&part!==cabinKey&&part!==passengerKey)continue;
      if(own&&walking&&(modeOfView==='in'||g.actor!==poseKey))continue;
      const actors=!own&&g.actor&&poses?.[g.actor];
      if(!own&&g.actor&&(!actors?.length||shadow||fixed))continue;
      if(g.driver&&g.driver!==(modeOfView==='in'?'in':'out'))continue;
      if((fixed||looking) && own || shadow && (!g.cast||own) || blend!==(mode===3||mode===4))continue;
      if(!actors&&bounds&&!visible.intersectsBox(bounds))continue;
      if(g.side!==prev?.side){
        if(g.side===2)gl.disable(gl.CULL_FACE);
        else {gl.enable(gl.CULL_FACE);gl.cullFace(g.side===1?gl.FRONT:gl.BACK);}
      }
      const picture=g.leaves?(leaves[g.leaves.kind]||leaves.broad):g.picture;
      if(!prev||g.leaves||prev.leaves)gl.uniform3fv(u.leafUnits,g.leaves?.units||zero);
      if(g.leaves)gl.uniform3fv(u.leafOrigin,g.leaves.origin);
      const page=picture?.[0]??-1;
      const texture=page<0?shared[-page-1]:images[page];
      if(texture!==bound){bind(0,texture);bound=texture;}
      if(picture||!prev||prev.picture||prev.leaves)gl.uniform4fv(u.rect,picture?picture.slice(1):blank);
      if(g.decal)gl.uniform4fv(u.decal,g.decal.slice(1));
      if(g.tile)gl.uniform4fv(u['zebras[0]'],g.zebras?g.zebras.flat().concat(...emptyZebras).slice(0,16):emptyZebras);
      gl.uniform4fv(u.look,g.look||plain);
      if(!prev||g.glow!==prev.glow)gl.uniform1f(u.emission,g.glow||0);
      if(!prev||g.turn!==prev.turn)gl.uniform1i(u.billboard,!!g.turn);
      gl.uniform1i(u.leaf,!!(g.leaf||g.leaves||g.turn));
      if(g.mode!==prev?.mode)gl.uniform1i(u.kind,mode);
      if(!prev||g.repeat!==prev.repeat)gl.uniform1i(u.tiled,!!g.repeat);
      if(g.opacity!==prev?.opacity)gl.uniform1f(u.opacity,g.opacity);
      if(g.extent!==prev?.extent)gl.uniform1f(u.extent,g.extent);
      if(!prev||g.tile||prev.tile)gl.uniform3fv(u.tile,g.tile||zero);
      gl.uniform3fv(u.origin,g.origin); gl.uniform3fv(u.scale,g.scale);
      if(actors){
        gl.bindVertexArray(vao);
        for(const actor of actors){
          actorBounds.center.setFromMatrixPosition(actor);
          if(!visible.intersectsSphere(actorBounds))continue;
          mat('model',actor);
          gl.drawElements(gl.TRIANGLES,count,type,0);
        }
        pose=null;prev=g;continue;
      }
      if(g.wheel) {
        const {at,r,front}=g.wheel;
        spin.makeRotationX(-me.roll/r);
        steer.makeRotationY(front?-me.steer:0).multiply(spin).setPosition(...at);
        offset.makeTranslation(-at[0],-at[1],-at[2]);
        mat('model',steer.multiply(offset).premultiply(model));
        pose=null;
      }else if(pose!==(own?model:unit)){
        pose=own?model:unit;
        mat('model',pose);
      }
      prev=g;
      gl.bindVertexArray(vao); gl.drawElementsInstanced(gl.TRIANGLES,count,type,0,copies);
    }
  }
  // Set while the picture comes down from the map of the whole city.
  let hook=null;
  let racing=false,finished=false,looking=false,poses,walking=false,poseKey,playerKey,cabinKey,passengerKey;
  function draw({me,height,traffic,kind='auto',body,racing:on=false,race,looking:inspect,named},dt,fixed) {
    walking=kind==='walk';
    playerKey='player-'+kind;
    cabinKey=kind==='auto'?'cabin':'cabin-'+kind;
    passengerKey='passengers-'+kind;
    if(walking)poseKey='walk-0-'+Math.floor((me.roll/body.models[0].stride%1)*body.frames);
    const vehicle=walking?{L:.44,W:.44,back:[mode==='far'?6:3,2],top:8}:VEHICLES[kind];
    const wheels=body?.axle||axle;
    looking=inspect&&!fixed;
    finished=race?.state==='done'&&!fixed;
    poses=traffic?.poses;
    if(racing!==on){racing=on;dirty=true;}
    const {e,n,h,v}=me,fx=Math.sin(h),fy=Math.cos(h),a=-wheels[0],b=-wheels[1],w=vehicle.W*.42;
    const front=height(e+fx*a,n+fy*a),rear=height(e+fx*b,n+fy*b);
    const roll=Math.atan2(height(e+fy*w,n-fx*w)-height(e-fy*w,n+fx*w),2*w);
    model.makeRotationFromEuler(new Euler(Math.atan2(front-rear,a-b),-h,roll,'YXZ')).setPosition(e,(front*-b+rear*a)/(a-b)+.012,-n);
    if(walking)model.makeRotationY(-(me.dir??h)).setPosition(e,height(e,n)+me.lift+.012,-n);
    if(vehicle.two)model.multiply(steer.makeRotationZ(-Math.atan(v*v*Math.tan(me.steer)/vehicle.wb/9.8)));
    orbit??=h; orbit+=Math.atan2(Math.sin(h-orbit),Math.cos(h-orbit))*(1-Math.exp(-4.2*dt));
    const [back,lift]=vehicle.back, d=zoom*back*(1+.16*Math.min(1,Math.abs(v)/14)), y=height(e,n);
    heading=(mode==='in'||walking?h:orbit)+yaw;
    const x=Math.sin(heading),z=Math.cos(heading),s=me.slope;
    const elevation=Math.min(1.35,Math.max(.06,.27-pitch));
    camera.position.set(e-x*d*Math.cos(elevation),y+lift*.5+d*Math.sin(elevation)-s*d*.55,-n+z*d*Math.cos(elevation));
    camera.lookAt(e+x*3.41,y+lift*.53+s*3.41,-n-z*3.41);
    if(looking){
      heading=h+yaw;
      camera.position.set(e,y+2.1,-n);
      camera.rotation.set(pitch+(named?.087:0),-heading,0,'YXZ');
    }else if(finished){
      // Frame the gate from the course centre even after a sideways
      // arrival, a pinched zoom or a finish seen through the windscreen.
      const gate=race.C.finish;
      heading=gate.h;
      const distance=Math.max(8.3,3.8/camera.aspect);
      const ground=height(gate.e,gate.n);
      camera.position.set(gate.e-Math.sin(heading)*distance,ground+3.45,-gate.n+Math.cos(heading)*distance);
      camera.lookAt(gate.e,ground+1.8,-gate.n);
    }else if(mode==='top'){
      const lift=vehicle.top*zoom;
      camera.position.set(e-x*lift*.42,y+lift,-n+z*lift*.42);
      camera.lookAt(e+x*2.2,y,-n-z*2.2);
    }else if(mode==='in'){
      camera.position.fromArray(body?.eye||world.eye).applyMatrix4(model);
      camera.rotation.set(walking?pitch:pitch+Math.atan(s)-.07,-heading-me.steer*.2,walking?0:roll,'YXZ');
    }
    if(fixed) {
      const {e,n,h}=fixed;
      camera.position.set(e,height(e,n)+2.1,-n);
      camera.lookAt(e+Math.sin(h),camera.position.y,-n-Math.cos(h));
    }
    camera.fov=fixed?70:looking?(named?80:70)/zoom:!finished&&mode==='in'?72/zoom:56; camera.updateProjectionMatrix();
    if(hook&&!fixed)hook();
    gl.uniform2f(u.footprintSize,vehicle.L*.5,vehicle.W*.5);
    gl.uniform4f(u.car,fixed||looking?1e5:e,-n,fx,-fy);
    camera.updateMatrixWorld();gl.uniform3fv(u.eye,camera.position.toArray());
    bind(1,shared[0]);
    if(dirty||Math.hypot(e-lastX,n-lastZ)>24){
      lastX=e;lastZ=n;dirty=false;
      light.position.set(e,y,-n).addScaledVector(direction.fromArray(world.sun),160);
      light.lookAt(e,y,-n); light.updateMatrixWorld();
      sunVP.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
      mat('light',sunVP);mat('vp',sunVP);gl.uniform1i(u.depthOnly,1);
      bind(2,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,size,size);
      visible.setFromProjectionMatrix(sunVP);
      gl.clear(gl.DEPTH_BUFFER_BIT);if(shadows)pass(true,false,me);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);bind(2,map);
    }
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    mat('vp',vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    visible.setFromProjectionMatrix(vp);
    gl.uniform1i(u.depthOnly,0); pass(false,false,me,fixed);
    gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);
    gl.depthFunc(gl.LEQUAL);gl.uniform1i(u.kind,7);bind(0,skyTexture);
    mat('rays',rays.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse));
    gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.depthMask(false);pass(false,true,me,fixed);
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  // The upload queue is serial. Give the browser a task boundary without
  // incurring nested timer delays on every small transfer.
  const wake=new MessageChannel();
  function turn(){
    return new Promise(resolve=>{
      wake.port1.onmessage=resolve;
      wake.port2.postMessage(0);
    });
  }
  async function present(quick=false){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
    if(quick)await turn();
    else await new Promise(requestAnimationFrame);
    while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
      await new Promise(resolve=>setTimeout(resolve,1));
    }
    gl.deleteSync(fence);
    if(gl.isContextLost())throw Error('Graphics unavailable');
  }
  return {draw,present,turn,upload,drop,camera,reset,hook(f){hook=f;},get hooked(){return !!hook;},has:k=>parts.has(k),count:()=>parts.size,list:()=>[...parts.keys()],getPixelRatio:()=>canvas.width/innerWidth,
    get mode(){return mode;},get heading(){return heading;},
    changeMode(){mode='back';reset();},
    nextView(){
      if(walking)mode=mode==='back'?'far':mode==='far'?'in':'back';
      else mode=mode==='back'?'top':mode==='top'&&parts.has(cabinKey)?'in':'back';
      reset();
    },
    detail(preset){resolution={phone:1,balanced:1.2,full:1.5}[preset];resize();},
    shadows(on){shadows=on;dirty=true;},
    look({look:{dx,dy},zoom:wheel},dt,speed){
      if(dx||dy||wheel){
        idle=0;yaw+=dx;pitch=Math.max(-1,Math.min(1,pitch+dy));
        zoom=Math.max(.72,Math.min(1.7,zoom*Math.exp(wheel*(mode==='in'?-.001:.001))));
        return true;
      }
      idle+=dt;
      if(idle>3&&Math.abs(speed)>1&&Math.abs(yaw)+Math.abs(pitch)>.001){
        yaw*=Math.exp(-1.5*dt);pitch*=Math.exp(-1.5*dt);return true;
      }
      return false;
    }};
}
