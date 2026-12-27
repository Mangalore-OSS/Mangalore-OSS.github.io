// Request floors before scenery. Keep a light square until every draw of
// the detailed version can replace it. Reconsider priorities after each file.
export async function follow({local,path,files,fetchPiece,put,play,view,stats,finishSquare,refresh,unavailable,surroundings}) {
  if(!local){
    const response=await fetch(path+'court.json',{cache:'no-cache'});
    if(!response.ok)throw Error('Court Road unavailable');
    Object.assign(files,await response.json());
  }
  const tasks=new Set(), failed=new Set();
  // The loading picture sees these five tiles all the way to the bend.
  // Start them right after ready and give them priority again on retry.
  const approach=local?[]:['floor-1_0','floor-1_-1','floor-0_-1','floor-2_-1','floor-3_-1'];
  for(let i=0;i<approach.length;i+=2)await Promise.all(approach.slice(i,i+2).map(key=>get(key)));
  if(!local)await surroundings();
  // The forward square goes first. Only the shared paint it needs may
  // compete with it. Split Bunts squares use the opening sheet alone.
  const front=local?.front;
  async function extend(key){
    const data=await fetchPiece(key);
    await put(key,data);
    play.extend(data);
    return data;
  }
  let road;
  if(front){
    stats.front=front;
    const openingSheet=local.places.some(([k,,,,type])=>k===front&&type==='opening');
    const first=fetchPiece(front).catch(()=>null);
    if(!openingSheet)road=await extend('route');
    const piece=await first;
    const extra=piece?.data.groups.some(g=>g.picture?.[0]<=-4);
    if(extra)await extend('extensions');
    await get(front,piece);
    if(local.second)await get(local.second);
    if(!failed.has(front)&&!failed.has(local.second)&&!stats.fallback.includes('rest-'+front)){
      stats.frontInstalled=true;
      refresh();
    }
    if(!road)road=await extend('route');
    if(!extra)await extend('extensions');
  }else{
    road=await extend('route');
    if(local)await extend('extensions');
  }
  let places=local?local.places:road.data.places.slice();
  if(!local)for(const name of ['1_0','2_0','2_1','3_0']){
    const [i,j]=name.split('_').map(Number);
    places.push([name,i*120+60,j*120+60,60,'opening']);
  }
  // A race does not pay for the side streets until the driver leaves it.
  if(!local){
    let opening;
    play.openRoads=()=>opening??=(async()=>{
      const index=await fetch(path+'city.json',{cache:'no-cache'}).then(r=>r.json());
      Object.assign(files,index.files);
      const extra=await fetchPiece('extensions');
      await put('extensions',extra);
      play.extend(extra);play.returns=index.returns;
      places=index.places.filter(([k])=>k!=='floor-bunts');
      refresh();
    })().catch(unavailable);
    if(play.racing===false)play.openRoads();
  }
  // Reserve ground, barriers, the light city and actors first. For a
  // long free drive stop replacing light squares once the rest is spent.
  const paid=new Set();
  let remaining=0;
  if(local){
    const keep=new Set([...local.keys,'traffic','people','route','extensions','far-town','junction',...Object.keys(files).filter(k=>/^(player-|cabin|passengers-)/.test(k))]);
    for(const [k,,,,kind] of places){
      if(kind==='floor')keep.add(k);
      else if(k!=='junction'||front!=='junction')keep.add('far-'+k);
      if(files['bars-'+k])keep.add('bars-'+k);
    }
    remaining=29500000-[...keep].reduce((s,k)=>s+(files[k]?.[0]||0),0);
  }
  function fits(k){
    if(!local||paid.has(k)||!/^[-0-9]+_-?\d+$/.test(k))return true;
    const bytes=files[k][0]+(files['rest-'+k]?.[0]||0);
    if(bytes>remaining)return false;
    remaining-=bytes;paid.add(k);
    return true;
  }
  if(front)fits(front);
  if(local?.second)fits(local.second);
  async function get(name,request){
    tasks.add(name);
    try {
      const piece=request===undefined?await fetchPiece(name):request;
      if(!piece)throw Error(name+' unavailable');
      await put(name,piece);
      if(name==='1_0'||name==='2_0')await finishSquare('rest-'+name);
      if(name.startsWith('bars-')&&view.has(name.slice(5)))view.drop(name);
      view.drop('bars-'+name);
      if(view.has('far-'+name)){view.drop('far-'+name);refresh();}
    }catch{
      failed.add(name);
      stats.fallback.push(name);
      const far='far-'+name;
      if(files[far]&&!view.has(far)&&!tasks.has(far)&&!failed.has(far))await get(far);
      if(name.startsWith('bars-'))return;
      if(!name.startsWith('far-')&&(!files[far]||failed.has(far)))unavailable(Error(name+' and fallback unavailable'));
      if(name.startsWith('far-')&&failed.has(name.slice(4)))unavailable(Error(name+' unavailable'));
    }finally{
      tasks.delete(name);
    }
  }
  // How much of the ground and the houses within 60 m of a place is there,
  // near or far version, 0 to 1. The map of the whole city waits for it.
  play.share=(e,n)=>{
    let all=0,there=0;
    for(const [name,E,N,r,kind] of places){
      if(Math.hypot(Math.max(0,Math.abs(E-e)-r),Math.max(0,Math.abs(N-n)-r))>60)continue;
      const far='far-'+name;
      if(kind==='floor'?!files[name]:!files[name]&&!files[far])continue;
      all++;
      if(view.has(name)||view.has(far)||failed.has(name)&&(!files[far]||failed.has(far)))there++;
    }
    return all?there/all:1;
  };
  function tick(){
    if(document.hidden)return;
    const {e,n,h}=play.me,x=Math.sin(h),y=Math.cos(h);
    const jobs=[];
    for(const [name,E,N,r,kind] of places){
      const dx=E-e,dy=N-n;
      const d=Math.hypot(Math.max(0,Math.abs(dx)-r),Math.max(0,Math.abs(dy)-r));
      const far='far-'+name, behind=dx*x+dy*y < -r;
      const bend=approach.includes(name);
      if(d>(bend?260:225)||behind&&d>145){
        if(!tasks.has(name)&&!tasks.has(far)){
          for(const key of ['rest-'+name,name,far,'bars-'+name])if(view.drop(key))refresh();
        }
        continue;
      }
      if(view.has(name)||tasks.has(name))continue;
      const bars='bars-'+name;
      if(!play.racing&&files[bars]&&!view.has(bars)&&d<90)jobs.push([d-100,bars]);
      if(failed.has(name)){
        if(files[far]&&!view.has(far)&&d<160)jobs.push([d-85,far]);
        continue;
      }
      const distance=d+(behind?50:0);
      if(kind==='floor'){
        if(distance<(bend?260:130)&&files[name])jobs.push([distance-(bend?320:85),name]);
        continue;
      }
      if((local||kind!=='model')&&!view.has(far)&&files[far]&&distance<160&&!failed.has(far)){
        jobs.push([distance-30,far]);
      }else if(kind!=='far'&&distance<(local?65:105)&&files[name]){
        jobs.push([distance+(kind==='opening'?-40:0),name]);
      }
    }
    jobs.sort((a,b)=>a[0]-b[0]);
    for(const [,key] of jobs){
      if(tasks.size>=2)break;
      if(!tasks.has(key)&&!failed.has(key)&&fits(key))get(key);
    }
    stats.waiting=tasks.size;
    stats.resident=view.count();
  }
  tick();
  setInterval(tick,180);
}
