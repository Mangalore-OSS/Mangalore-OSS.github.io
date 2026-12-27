// The map of the whole city over the fast street of a phone. Fetched when
// somebody first presses the round map. It has a canvas of its own, which
// shrinks to one point while the map is shut, so the street keeps the memory.
import { buildMap3D } from '../map3d/index.js';
import { buildArrival } from '../map3d/arrive.js';

export function cityMap({play,view,choose,share,pause,resume,leaveRace,refresh}) {
  const controls={target:{set(){}},update(){}};
  let before=null, moving=null;
  // Who only looked arrives on foot, whoever was moving keeps the vehicle.
  const how=()=>play.looking?'walk':play.kind;
  const arrival=buildArrival({
    camera:view.camera,controls,height:play.height,mode:()=>'play',look(){},go(){},
    lens:()=>view.mode==='in'?72:56,
    play:()=>({me:play.me,kind:how(),view:view.mode,onLane:()=>null,arrive(list){
      const to=list.find(play.free)||list[0];
      play.place(to);play.looking=false;view.reset();refresh();
      return to;
    }}),
    share:(e,n)=>Math.min(moving?.9:1,share(e,n)),
    hook:f=>{view.hook(f);refresh();},
    address(at){
      const url=new URL(location.href);
      for(const key of ['race','route','view','place'])url.searchParams.delete(key);
      url.searchParams.set('at',at);
      history.replaceState(null,'',url);
    }
  });
  const {start,stay}=arrival;
  // The streamer follows play.me, so the street arrives while the map flies.
  arrival.start=to=>{
    leaveRace();
    before={...play.me,looking:play.looking,named:play.named,kind:play.kind};
    if(to.kind!==play.kind){
      const mine=moving=Promise.resolve(choose(to.kind)).finally(()=>{if(moving===mine)moving=null;});
    }
    play.place(to);play.named=false;start(to);
  };
  arrival.stay=()=>{
    if(!before)return;
    const {kind,looking,named,...me}=before;
    if(kind!==play.kind)choose(kind);
    play.place(me);play.looking=looking;play.named=named;before=null;stay();
  };
  return buildMap3D({me:()=>play.me,go:arrival,onClose:resume,onOpen:pause});
}
