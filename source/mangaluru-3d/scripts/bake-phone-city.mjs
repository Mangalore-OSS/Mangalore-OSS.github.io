// TMPDIR="$PWD/film-out/tmp" node scripts/bake-phone-city.mjs
import { readFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync, statfsSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { hidden, root } from './hidden.mjs';
import { starts, separate } from './phone-starts.mjs';
import { sight } from './phone-sight.mjs';
import { driver } from '../src/phone-city/drive.js';
import { split } from './phone-opening.mjs';
import { compress } from './phone-compress.mjs';
import { distance, backup } from './phone-distance.mjs';
import { read } from '../src/phone-city/format.js';
const out=root+'film-out/phone-city/';
const tmp=root+'film-out/tmp/';
mkdirSync(tmp,{recursive:true});
process.env.TMPDIR=tmp;
const stage=mkdtempSync(tmp+'phone-city-')+'/';
process.on('exit',()=>rmSync(stage,{recursive:true,force:true}));
const player=process.argv.find(a=>a.startsWith('--player='))?.slice(9);
if(player!==undefined&&!['car','bus','truck','ace','ape','bike','scooter','walk'].includes(player))
  throw Error('Use --player=<kind> for one vehicle or walker');
const manifest={},city=process.argv.includes('--city'),route=city||process.argv.includes('--route');
const previous=city&&Object.assign({},...['bunts','court'].map(k=>JSON.parse(readFileSync(out+k+'.json'))));
const covered=city&&read(Uint8Array.from(gunzipSync(readFileSync(out+'route.pcz'))).buffer).data.cells.map(([i,j])=>i+','+j);
let areas;
let places;
// turn.sh watches the disk every other second and stops the run at LOW; under it, its limits (DISK to start, LOW while running, in MB) count here too.
function disk(min=2) {
  const mb=process.env[min>2?'DISK':'LOW']; if(mb)min=mb/1024;
  const {bavail,bsize}=statfsSync('/');
  if(bavail*bsize<=min*1024**3)throw Error('Need more than '+min+' GiB free on the system disk');
}
function save(name,bytes) {
  const hash=createHash('sha256').update(bytes).digest('base64');
  manifest[name]=[bytes.length,'sha256-'+hash];
  writeFileSync(stage+name+'.pcz',bytes);
}
let browser,spawn,views;
try {
  disk(3);
  process.env.FLAGS=(process.env.FLAGS||'--use-angle=metal')+' --disable-gpu-shader-disk-cache';
  browser=await hidden({input:root+'scripts/phone-city.html',ready:'!!window.nextPiece'});
  await browser.open('scripts/phone-city.html?detail=phone&bake=phone-city'+(route||player?'&route':''));
  await browser.js('prepare('+JSON.stringify(player?{player}:city&&{files:Object.keys(previous),cells:covered})+')');
  for(;;) {
    disk();
    const result=await browser.js('nextPiece()');
    if(!result)break;
    const [name,length]=result;
    let encoded='';
    for(let i=0;i<length;i+=512*1024)encoded+=await browser.js(`pieceBytes.slice(${i},${i+512*1024})`);
    const bytes=Uint8Array.from(Buffer.from(encoded,'base64'));
    const {data}=read(bytes.buffer);
    if(data.places)places=data.places;
    if(data.areas)areas=data.areas;
    if(data.world){
      spawn=data.world.spawn;
      views=sight(spawn,driver(read(bytes.buffer)).height(spawn.e,spawn.n)+3);
    }
    if(name.startsWith('floor-')||name==='crossing'||name==='junction'){
      save('far-'+name,gzipSync(compress(backup(bytes)),{level:9}));
    }
    const parts=['2_0','1_0'].includes(name)?split(bytes,spawn,views):[bytes];
    for(const [i,part] of parts.entries()){
      const key=i?'rest-'+name:name;
      const packed=compress(part), info=read(packed.buffer).data;
      save(key,gzipSync(packed,{level:9}));
      console.log(key,manifest[key][0],'bytes',info.triangles,'triangles',info.error*1000,'mm');
    }
  }
  if(!route&&!player){
    await browser.cmd('Emulation.setDeviceMetricsOverride',{width:392,height:665,mobile:false,deviceScaleFactor:1});
    const poster=Buffer.from(await browser.js('poster()'),'base64');
    if(poster.length<3000)throw Error('Empty poster');
    writeFileSync(stage+'bunts.webp',poster);
  }
} finally { await browser?.end(); }
if(player){
  disk();
  const index=JSON.parse(readFileSync(out+'city.json'));
  if(!manifest['player-'+player])throw Error('No player exported');
  Object.assign(index.files,manifest);
  writeFileSync(stage+'city.json',JSON.stringify(index));
  for(const k of Object.keys(manifest))renameSync(stage+k+'.pcz',out+k+'.pcz');
  renameSync(stage+'city.json',out+'city.json');
}else await publishStreets();
async function publishStreets(){
const far=route?places.filter(a=>['far','street'].includes(a[4])).map(a=>a[0])
  :['2_0','1_0','2_1','3_0','0_0','0_-1','1_-1','2_-1','3_1','3_-1'];
for(const id of far){
  if(previous?.['far-'+id])continue;
  const source=root+'src/places/light/street/'+id+'.bin';
  if(existsSync(source))save('far-'+id,gzipSync(compress(await distance(source)),{level:9}));
}
// A failed browser or missing far file leaves the last successful bake intact.
disk();
const index=city?'city.json':route?'court.json':'bunts.json';
if(city){
  starts(out,stage,areas,save);
  separate(out,save);
  places.push(['floor-bunts',280,80,120,'floor']);
  for(const name of ['1_0','2_0','2_1','3_0']){
    const [i,j]=name.split('_').map(Number);
    places.push([name,i*120+60,j*120+60,60,'opening']);
  }
  places=places.filter(([k])=>manifest[k]||previous[k]||manifest['far-'+k]||previous['far-'+k]);
}
writeFileSync(stage+index,JSON.stringify(city?{...areas,places,files:{...previous,...manifest}}:manifest));
mkdirSync(out,{recursive:true});
for(const f of [...Object.keys(manifest).map(name=>name+'.pcz'),...(route?[]:['bunts.webp']),index])
  renameSync(stage+f,out+f);
}
