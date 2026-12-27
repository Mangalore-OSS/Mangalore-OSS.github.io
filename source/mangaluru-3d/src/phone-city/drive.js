// The same handling integrator as play.js, without importing traffic or road builders.
import { drive, VEHICLES } from '../game/handling.js';
const auto=VEHICLES.auto;
const box=(e,n,h,L=auto.L,W=auto.W)=>({e,n,c:Math.sin(h),s:Math.cos(h),l:L/2,w:W/2});
function overlap(a,b) {
  const x=b.e-a.e,y=b.n-a.n;
  if(Math.abs(x)>a.l+a.w+b.l+b.w || Math.abs(y)>a.l+a.w+b.l+b.w)return false;
  const separates=(u,v)=>{
    const radius=q=>q.l*Math.abs(q.c*u+q.s*v)+q.w*Math.abs(q.s*u-q.c*v);
    return Math.abs(x*u+y*v)>radius(a)+radius(b);
  };
  return !(separates(a.c,a.s)||separates(a.s,-a.c)||separates(b.c,b.s)||separates(b.s,-b.c));
}

export function driver({data:{world},get}) {
  const {w,h,x0,y0,spawn,guide}=world, heights=world.heights&&get(world.heights), closed=world.closed&&get(world.closed);
  const blocks=new Map(world.blocks.map(([i,j,a])=>[i*65536+j,get(a)]));
  const parked=world.parked.map(p=>box(...p));
  const bars=(world.bars||[]).map(b=>box(...b));
  const me={},cells=new Map();
  let masks=new Map();
  const own=(e,n,h)=>box(e,n,h,api.size.L,api.size.W);
  let directions=guide, route=null, nearby=[];
  function extend({data,get},local=false) {
    for(const [i,j,values,mask,block] of data.cells){
      const id=i*65536+j;
      cells.set(id,{id,heights:get(values),closed:get(mask),x0:i*32,y0:j*32,w:65,h:65});
      if(block)blocks.set(id,get(block));
    }
    if(local){nearby=data.parked.map(p=>box(...p));return;}
    parked.push(...data.parked.map(p=>box(...p)));
    if(data.areas)nearby=[];
    directions=data.guide;
    route={guide:directions,marks:data.marks};
  }
  const first={heights,closed,x0,y0,w,h};
  function cell(e,n){
    return cells.get(Math.floor(e/32)*65536+Math.floor(n/32))||first;
  }
  function reset() { Object.assign(me,spawn,{v:0,turn:0,steer:0,gear:0,roll:0,dir:undefined,up:0,lift:0,jumping:false,gas:0,slope:0,shifting:0}); }
  reset();
  function height(e,n) {
    const {w,h,x0,y0,heights}=cell(e,n);
    if(!heights)return 0;
    const x=Math.min(w-1,Math.max(0,2*(e-x0))),y=Math.min(h-1,Math.max(0,2*(n-y0)));
    const i=Math.min(w-2,Math.floor(x)),j=Math.min(h-2,Math.floor(y)),k=i+w*j,u=x-i,v=y-j;
    return ((heights[k]*(1-u)+heights[k+1]*u)*(1-v)+(heights[k+w]*(1-u)+heights[k+w+1]*u)*v)/1000;
  }
  function wall(e,n) {
    const i=Math.floor(e/32),j=Math.floor(n/32),a=blocks.get(i*65536+j);
    const obstacle=a?.[Math.floor((e-i*32)*5)+160*Math.floor((n-j*32)*5)]||0;
    return obstacle>=36&&!(api.kind==='walk'&&me.lift+.12>=obstacle/100);
  }
  function hits(b,dir=0) {
    const at=(u,v)=>u*dir>=(dir ? .2 : 0)&&wall(b.e+u*b.c*b.l+v*b.s*b.w,b.n+u*b.s*b.l-v*b.c*b.w);
    for(let i=0;i<=14;i++)if(at(i/7-1,-1)||at(i/7-1,1))return true;
    for(let i=0;i<=7;i++)if(at(-1,2*i/7-1)||at(1,2*i/7-1))return true;
    return false;
  }
  const limits={
    height,box:own,
    steep:(x,y,e,n)=>Math.abs(height(x,y)-height(e,n))>.3,
    hit(a,b,dir) {
      const area=cell(b.e,b.n), {x0,y0,w,h,closed}=area;
      const i=Math.round((b.e-x0)*2),j=Math.round((b.n-y0)*2);
      if(area===first&&(!closed||i<6||j<6||i>=w-6||j>=h-6))return true;
      if((masks.get(area.id)||closed)[i+w*j]||api.traffic?.hit(b)||api.people?.hit(b)||api.racing&&bars.some(q=>overlap(q,b)))return true;
      return (hits(b)&&(!hits(a)||hits(b,dir))) || (nearby.length?parked.concat(nearby):parked).some(q=>overlap(q,b)&&
        (!overlap(q,a)||Math.hypot(b.e-q.e,b.n-q.n)<=Math.hypot(a.e-q.e,a.n-q.n)));
    },
    guide(e,n) {
      let dist=64,heading=null;
      for(const [x,y,a] of directions) {
        const d=(x-e)**2+(y-n)**2;
        if(d<dist){dist=d;heading=a;}
      }
      return heading;
    }
  };
  function recover(){
    // Prefer a clear point on this road. Near a barricade point into town.
    let best=Infinity,spot;
    for(const [x,y,angle,away] of api.returns||directions){
      if((x-me.e)**2+(y-me.n)**2>60**2)continue;
      const flip=away?away<0:Math.cos(angle-me.h)<0;
      const h=angle+(flip?Math.PI:0);
      // The centre line may be a raised median. Try the left lane first.
      for(const offset of [-2.4,-3.6,-1.4,0,2.4,3.6]){
        const e=x+Math.cos(h)*offset,n=y-Math.sin(h)*offset;
        const d=(e-me.e)**2+(n-me.n)**2+(offset>=0?25:0);
        if(d>=best)continue;
        const b=own(e,n,h);
        if(wall(e,n)||hits(b)||limits.hit(b,b)||parked.some(q=>overlap(q,b))||nearby.some(q=>overlap(q,b)))continue;
        spot={e,n,h};best=d;
      }
    }
    if(!spot)return false;
    api.place(spot);api.looking=false;
    return true;
  }
  function walk(input,dt){
    if(input.stop&&!me.jumping&&!me.lift)me.up=4.4;
    me.jumping=input.stop;
    me.lift=Math.max(0,me.lift+me.up*dt-4.9*dt*dt);
    me.up=me.lift?me.up-9.8*dt:0;
    const turn=input.y?input.turn||0:0;
    me.h+=(input.look?.dx||0)+turn*(1.9-.12*me.v)*Math.sign(input.y)*dt;
    const side=input.x-turn,angle=me.h+Math.atan2(side,input.y);
    const x=Math.sin(angle),y=Math.cos(angle);
    const grade=(height(me.e+x,me.n+y)-height(me.e-x,me.n-y))/2;
    const speed=Math.min(1,Math.hypot(side,input.y))*(input.run?4.2:1.45)*(1-Math.max(-.08,Math.min(.4,grade*2.2)));
    me.v+=(speed-me.v)*(1-Math.exp(-7*dt));
    if(me.v<.001&&!speed){me.v=0;return;}
    if(speed)me.dir=angle;
    const step=me.v*dt,dx=Math.sin(me.dir??me.h)*step,dy=Math.cos(me.dir??me.h)*step;
    const from=own(me.e,me.n,0);
    function move(a,b){
      const e=me.e+a,n=me.n+b;
      if(limits.hit(from,own(e,n,0))||Math.abs(height(e,n)-height(me.e,me.n))>.45)return false;
      me.roll+=Math.hypot(a,b);me.e=e;me.n=n;return true;
    }
    if(!move(dx,dy)&&!(dx&&move(dx,0))&&!(dy&&move(0,dy)))me.v*=.5;
  }
  let checkStart=false;
  const api={me,height,reset,recover,kind:'auto',size:auto,wall,extend,
    select(kind,{data,get}){
      api.kind=kind;
      api.size=kind==='walk'?{L:.44,W:.44}:VEHICLES[kind];
      api.body=data;
      masks=new Map((data.masks||[]).map(([id,ref])=>[id,get(ref)]));
      api.place(me);
      api.looking=false;
    },
    get route(){return route;},
    // Could one stand here without touching a wall, a vehicle or a person?
    free({e,n,h}){
      const b=own(e,n,h);
      return !(wall(e,n)||hits(b)||limits.hit(b,b)||parked.some(q=>overlap(q,b))||nearby.some(q=>overlap(q,b)));
    },
    place({e,n,h}){reset();Object.assign(me,{e,n,h});checkStart=true;},
    step(input,dt){
      if(api.looking&&!input.x&&!input.y)return;
      if(checkStart&&input.y){
        const b=own(me.e,me.n,me.h);
        if(limits.hit(b,b)||hits(b)||wall(me.e,me.n)||parked.some(q=>overlap(q,b))||nearby.some(q=>overlap(q,b)))recover();
        checkStart=false;
      }
      api.looking=false;
      if(api.kind==='walk')walk(input,dt);
      else drive(me,input,dt,api.racing&&auto.race||api.size,limits);
    }
  };
  return api;
}
