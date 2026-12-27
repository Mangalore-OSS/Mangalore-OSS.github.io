import { createUI } from '../ui/index.js';

import { phoneRace } from './race.js';

export function drivingUI({choose,openMap,canvas,play,view,world,stats,screen,refresh}){
  const keys=new Set(), quality={preset:'phone',shadow:true};
  const regular=new URL(location.href);
  regular.searchParams.delete('fast');regular.searchParams.set('slow','');
  const race=phoneRace({play,world,view,screen,refresh,cancel(){keys.clear();ui.controls.cancel();}});
  const ui=createUI({surface:canvas,state:{
    modes:stats.area?['walk','car','auto','bus','truck','ace','ape','bike','scooter','look']:null,
    map:world.map,quality,presets:['phone','balanced','full'],
    knobs:[['shadow','Sun shadows','switch',true]],
    settings:['detail','controls','about'],
    shortcuts:[['W A S D','move'],['Shift','run'],['Space','brake or jump'],['C','next view'],['R','back on the road'],['Drag','look'],['Scroll','zoom']],
  },actions:{
    openMap,
    setMode:choose,
    race:()=>{
      if(!stats.area)return race.toggle();
      if(['car','walk','bus'].includes(play.kind))location.assign('?slow&race='+play.kind);
      else location.assign(screen.querySelector('a').href);
    },respawn:race.back,
    nextView(){if(play.looking)play.looking=false;else view.nextView();refresh();},
    setPreset(preset){
      quality.preset=preset;
      view.detail(preset);
      refresh();
    },
    setKnob(key,value){
      quality[key]=value;
      view.shadows(value);
      refresh();
    },
  }});
  ui.el.id='pedals';
  // Keep the regular game within reach for features such as weather.
  const link=document.createElement('a');
  link.href=regular.href;link.textContent='Open the regular drive';
  link.className='regular-drive';
  ui.el.querySelector('.u-pop.settings').append(link);
  ui.show(false);
  const {controls}=ui;
  const sync=dt=>ui.update({mode:play.kind,view:view.mode,heading:view.heading??play.me.h,e:play.me.e,n:play.me.n,
    speed:play.me.v,fps:stats.fps,fov:view.mode==='in'?72:56,racing:!!play.racing},dt);
  sync(0);
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.target.matches?.('input,button,a'))return;
    if(e.code==='KeyC'&&!e.repeat){view.nextView();refresh();}
    if(e.code==='KeyR'&&!e.repeat)ui.el.querySelector('.back-b').click();
    keys.add(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();controls.cancel();});
  return {ui,race,clear(){keys.clear();ui.controls.cancel();},update(dt,elapsed){
    const input=controls.read(dt);
    if(keys.has('ArrowUp')||keys.has('KeyW'))input.y=1;
    if(keys.has('ArrowDown')||keys.has('KeyS'))input.y=-1;
    if(keys.has('ArrowLeft')||keys.has('KeyA'))input.x=-1;
    if(keys.has('ArrowRight')||keys.has('KeyD'))input.x=1;
    if(keys.has('Space'))input.stop=true;
    if(play.kind==='walk'){
      input.run||=keys.has('ShiftLeft')||keys.has('ShiftRight');
      input.turn=keys.has('KeyA')||keys.has('KeyD')||keys.has('ArrowRight')||keys.has('ArrowLeft')?input.x:0;
      if(view.look({...input,look:{dx:0,dy:input.look.dy}},dt,0))refresh();
    }else if(view.look(input,dt,play.me.v))refresh();
    if(!race.paused)play.step(input,dt);
    race.tick(elapsed);
    sync(dt);
  }};
}
