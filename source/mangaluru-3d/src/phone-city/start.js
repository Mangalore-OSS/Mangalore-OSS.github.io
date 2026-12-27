import { opening } from './opening.js';
import { read } from './format.js';
import { driver } from './drive.js';
import { renderer } from './draw.js';
import { drivingUI } from './controls.js';

export async function start({path,manifest,screen,initial,pending,race:timed}) {
  const canvas=document.querySelector('#view'), pct=screen.querySelector('.pct');
  const index=await manifest, files=timed?index:index.files;
  const local=!timed&&opening(index,new URLSearchParams(location.search));
  if(!timed){
    if(!local){
      const url=new URL(location.href);
      url.searchParams.delete('fast');url.searchParams.set('slow','');
      location.replace(url);return;
    }
    initial=local.keys;
    if(local.named)screen.querySelector('h1').textContent=local.label;
  }
  const total=initial.reduce((sum,key)=>sum+files[key][0],0);
  let bytes=0, refresh=true;
  addEventListener('resize',()=>{refresh=true;});
  const stats={fallback:[],fps:0,load:0,frames:0,maxGap:0};
  let shown=0;
  function progress(n){
    if(n===shown)return;
    shown=n;
    pct.setAttribute('aria-valuenow',n);pct.textContent=n+'%';
    screen.style.setProperty('--progress',n+'%');
  }
  const decoder=new Worker(new URL('./decode.worker.js',import.meta.url),{type:'module'});
  const work=new Map();
  let next=0,broken=false;
  decoder.onerror=()=>{
    broken=true;
    for(const job of work.values())job.reject(Error('City decoder stopped'));
    work.clear();
  };
  decoder.onmessage=({data:{id,error,buffer,bitmaps}})=>{
    const job=work.get(id);
    work.delete(id);
    if(error)job.reject(Error(error));
    else job.resolve({...read(buffer),bitmaps});
  };
  function decode(stream,key){
    return new Promise((resolve,reject)=>{
      if(broken)throw Error('City decoder unavailable');
      const id=next++;
      work.set(id,{resolve,reject});
      decoder.postMessage({id,stream,key},[stream]);
    });
  }
  async function fetchPiece(key,first=false) {
    const [length,integrity]=files[key];
    const streamed=first && !!crypto.subtle;
    const response=await (pending.get(key)??fetch(path+key+'.pcz',{integrity,signal:AbortSignal.timeout(12000)}));
    pending.delete(key);
    if(!response.ok)throw Error(key+' unavailable');
    let body=response.body;
    if(streamed) {
      // SRI buffers a whole file. On secure origins count the bytes as they
      // arrive and verify the same digest before decoding or using anything.
      const packed=new Uint8Array(length);
      let offset=0;
      for await(const chunk of body) {
        packed.set(chunk,offset); offset+=chunk.length;
        bytes+=chunk.length;
        progress(Math.min(99,Math.floor(100*bytes/total)));
      }
      const hash=await crypto.subtle.digest('SHA-256',packed);
      if(offset!==length||'sha256-'+btoa(String.fromCharCode(...new Uint8Array(hash)))!==integrity)throw Error(key+' damaged');
      body=new Blob([packed]).stream();
    }
    const piece=await decode(body,key);
    if(first&&!streamed){bytes+=length;progress(Math.min(99,Math.floor(100*bytes/total)));}
    return piece;
  }
  const load=(key,first)=>fetchPiece(key,first).catch(err=>{
    if(key.startsWith('far-')){
      stats.fallback.push(key);
      if(local)throw err;
      return null;
    }
    if(key==='trees-junction'){stats.fallback.push(key);return fetchPiece('far-junction');}
    if(!files['far-'+key])throw err;
    stats.fallback.push(key);
    return fetchPiece('far-'+key);
  });
  const ready=initial.map(key=>load(key,true));
  const view=renderer(canvas);
  // One queue for all uploads. A square replaces its fallback only after
  // its last attribute and both picture sheets are on the graphics chip.
  async function install(key,piece) {
    const driving=!!stats.load;
    const metric=driving?'maxDrivingUpload':'maxOpeningUpload';
    const upload=view.upload(key,piece,local?(driving?64:128)*1024:(driving?128:256)*1024);
    const budget=(driving?384:768)*1024/(local?2:1);
    // When the car moves, a GPU fence can wait behind an entire frame.
    // Yield to input after every slice, but let up to twelve slices of the
    // opening street share a fence. Always drain before swapping a square.
    const ahead=local&&driving&&stats.front&&!stats.frontInstalled&&
      ['route','extensions',local.front,local.second,'rest-'+local.front].includes(key);
    let done=false,queued=0;
    while(!done){
      const start=performance.now();
      let sent=0,drain=false;
      do {
        const part=upload.next();
        done=part.done;
        if(typeof part.value==='number')sent+=part.value;
        else if(part.value){drain=true;break;} // allocation or mipmaps
      }while(!done&&sent<budget&&performance.now()-start<1);
      // Include command submission in the upload time. While the GPU
      // finishes this batch the main thread is free to draw or take input.
      const wait=!ahead||done||drain||++queued>=12;
      if(wait)queued=0;
      const presented=wait?view.present(true):view.turn();
      const slice=performance.now()-start;
      if(slice>(stats[metric]||0)){
        stats[metric]=slice;
        if(driving)stats.slowestUpload=key;
        else stats.slowestOpening=key;
      }
      await presented;
    }
    refresh=true;
  }
  let queue=Promise.resolve();
  const put=(key,piece)=>piece?(queue=queue.then(()=>install(key,piece))):queue;
  const pieces=await Promise.all(ready.map(async(p,i)=>{
    const part=await p;
    const key=initial[i];
    if(!key.startsWith('area-'))await put(key==='trees-junction'?'far-junction':key,part);
    if(!i||key.startsWith('area-')||key.startsWith('player-'))return part;
  }));
  const remainder=['rest-2_0','rest-1_0'];
  async function finishSquare(key) {
    const parent=key.slice(5);
    if(stats.fallback.includes(parent))return;
    try { await put(key,await fetchPiece(key)); }
    catch {
      stats.fallback.push(key);
      await put(parent,await load('far-'+parent));
    }
  }
  // Landscape sees beyond the wedge that a portrait phone starts in.
  const wide=innerWidth/innerHeight>.68;
  if(timed&&wide)await Promise.all(remainder.map(finishSquare));
  const play=driver(pieces[0]),refreshView=()=>{refresh=true;};
  if(local){
    play.returns=index.returns;
    play.extend(pieces[2],true);
    play.select(local.kind==='look'?'auto':local.kind,pieces[3]);
    play.place(local);
    play.looking=local.kind==='look';
    play.named=local.named;
    stats.area=initial[2];
  }
  // Choose a body first. Keep the current one usable until its replacement
  // has finished uploading. A late cabin must never cover a different car.
  let selection=0;
  const extras=kind=>[kind==='auto'?'cabin':'cabin-'+kind,'passengers-'+kind].filter(k=>files[k]);
  async function interior(kind,token){
    for(const key of extras(kind)){
      if(token!==selection)return;
      if(view.has(key))continue;
      try{
        const part=await fetchPiece(key);
        if(token!==selection)return;
        await put(key,part);
        if(kind!==play.kind)view.drop(key);
      }catch{stats.fallback.push(key);}
    }
  }
  async function choose(kind){
    const token=++selection;
    if(kind==='look'||kind===play.kind){
      ui.controls.cancel();play.me.v=0;
      play.looking=kind==='look';view.changeMode();refreshView();
      interior(play.kind,token);return;
    }
    const key='player-'+kind;
    ui.hint(kind==='walk'?'Getting ready to walk…':'Loading vehicle…');
    try{
      const part=await fetchPiece(key);
      if(token!==selection)return;
      await put(key,part);
      if(token!==selection){if(play.kind!==kind)view.drop(key);return;}
      for(const k of ['player-'+play.kind,...extras(play.kind)])view.drop(k);
      ui.controls.cancel();play.select(kind,part);view.changeMode();refreshView();
      interior(kind,token);
    }catch(error){if(token===selection)screen.unavailable(error);}
  }
  // The map of the whole city takes over the picture. The street stands
  // still meanwhile, but its files go on arriving.
  let city=null, asked=null;
  async function openMap(){
    if(!active||asked)return;
    try{
      asked=import('./map.js');
      const {cityMap}=await asked;
      city??=cityMap({play,view,choose,share:(e,n)=>play.share?.(e,n)??0,refresh:refreshView,
        leaveRace(){if(play.racing||play.race)race.toggle();},
        pause(){active=false;clear();ui.show(false);},
        resume(){active=true;ui.show(true);refreshView();last=since=performance.now();count=0;movingUntil=last+1200;requestAnimationFrame(loop);}});
      city.show(true);
      let t=performance.now();
      requestAnimationFrame(function turn(ms){
        if(!city.on)return;
        city.frame(Math.min(.05,Math.max(0,ms-t)*.001));t=ms;
        requestAnimationFrame(turn);
      });
    }catch(error){console.error(error);ui.hint('The map needs a connection');}
    finally{asked=null;}
  }
  const {ui,race,update,clear}=drivingUI({choose,openMap,screen,canvas,play,view,world:pieces[0].data.world,stats,refresh:refreshView});
  let active=false, last=0, since=0, count=0, movingUntil=0;
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){last=since=performance.now();count=0;refresh=true;}
  });
  function loop(ms) {
    if(!active)return;
    const gap=Math.max(0,ms-last),dt=Math.min(.05,gap*.001);
    if(!document.hidden){
      if(last)stats.maxGap=Math.max(stats.maxGap,gap);
      const {e,n,h,steer,lift}=play.me;
      update(dt,gap*.001);
      play.traffic?.step(dt);
      play.people?.step(dt);
      if(e!==play.me.e || n!==play.me.n || h!==play.me.h || lift!==play.me.lift || steer!==play.me.steer)movingUntil=ms+1200;
      if(refresh || view.hooked || play.traffic || ms<movingUntil) {
        view.draw(play,dt);stats.frames++;count++;refresh=false;
        if(stats.frontInstalled&&!stats.frontDraw){
          stats.frontDraw=Math.round(performance.now());
          stats.bareMs=stats.frontDraw-stats.entered;
        }
      }
      if(ms-since>=1000){stats.fps=Math.round(count*1000/(ms-since));count=0;since=ms;}
    }
    last=ms;requestAnimationFrame(loop);
  }
  // The first visible frame includes the race. Let its banner, lines and
  // shadow map reach the GPU while the poster is still covering the canvas.
  if(play.looking){
    view.draw({...play,looking:false},0);
    await view.present();
  }
  view.draw({...play,racing:timed},0);refresh=false;
  await view.present();
  progress(100);
  screen.querySelector('[role=status]').textContent='Ready to drive';
  screen.enter=()=>{
    if(active)return;
    clearTimeout(screen.timer);
    screen.querySelector('output').hidden=true;
    stats.entered=Math.round(performance.now());
    active=true;screen.hidden=true;ui.show(true);if(timed)race.begin(screen.left?.());
    last=since=performance.now();movingUntil=last+1000;requestAnimationFrame(loop);
  };
  if(screen.requested)screen.enter();
  stats.load=Math.round(performance.now());
  window.__drive={stats,play,get race(){return play.race;},renderer:view,ui};
  async function surroundings(){
    if(!wide)await Promise.all(remainder.map(finishSquare));
    for(const key of ['far-town','cabin','2_1','3_0','far-0_-1','far-2_-1','far-3_1','far-3_-1']){
      try { await put(key,await load(key,false)); }
      catch { stats.fallback.push(key); }
    }
    stats.complete=true;
  }
  try {
    const {follow}=await import('./route.js');
    await follow({local,path,files,fetchPiece,put,play,view,stats,finishSquare,surroundings,refresh:refreshView,unavailable:screen.unavailable});
  }catch(error){
    stats.fallback.push('route');
    return screen.unavailable(error);
  }
  if(local){
    if(!selection)interior(play.kind,selection);
    try{await put('far-town',await load('far-town'));}catch{stats.fallback.push('far-town');}
    stats.complete=true;
  }
  try {
    const [{traffic},fleet]=await Promise.all([import('./traffic.js'),fetchPiece('traffic')]);
    await put('traffic',fleet);
    play.traffic=traffic(fleet,play);
  }catch(error){
    stats.fallback.push('traffic');
    return screen.unavailable(error);
  }
  try {
    const [{people},walkers]=await Promise.all([import('./people.js'),fetchPiece('people')]);
    await put('people',walkers);
    play.people=people(walkers,play);
  }catch(error){
    stats.fallback.push('people');
    screen.unavailable(error);
  }
}
