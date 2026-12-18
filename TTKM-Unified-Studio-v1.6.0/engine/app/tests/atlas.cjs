'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const T=require('../core/atlas.cjs'),p='chan-nhan/atlas',db=require('../core/database.cjs').open(':memory:')
;(async()=>{try{
 const {places,sites,uan,paths,estates,sects}=T.data
 A.equal(places.length,24);A.equal(new Set(sites.map(t=>t.place)).size,24)
 A.equal(uan.length,30);A.equal(new Set(sites.map(t=>t.uan)).size,30)
 A.equal(sects.length,8);A.equal(estates.length,5)
 for(const t of places)A.ok(estates.find(e=>e.names.includes(t.estate)))
 for(const site of sites)for(const path of Object.keys(paths)){
 const run=steps=>T.trial(db,{site:site.id,path,steps})
 A.equal(run(['ask','shortcut']).points,0)
 A.equal(run(['observe','practice','rush']).points,0)
 A.throws(()=>run(['reflect']))
 const r=run(['ask','practice','verify','reflect'])
 A.equal(r.points,1);A.equal(r.gift,paths[path].gift);A.equal(r.uan,site.uan)
 }
 await start()
 A.equal((await fetch(url+'/du-dia-chi/')).status,200)
 const t=(await api(p)).places[11]
 A.equal(t.name,'Lưu Ly Trấn')
 const n=await api('chan-nhan/save',{atlasPlace:t.id})
 A.equal(n.locationId,t.id)
 const v={place:t.id,kind:'Địa Khố',name:'Kho thử',history:'Dữ liệu thử',c:'Giữ',v:'Bỏ',result:'Xong',uan:1}
 await api(p+'/bind',{npc:n.id,place:places[0].id,link:true})
 const created=await api(p+'/add',v)
 await stop();await start()
 const d=await api(p)
 A.ok(d.places[0].residents.some(a=>a.id===n.id))
 await api(p+'/bind',{npc:n.id,place:places[0].id,link:false})
 A.ok(!(await api(p)).places[0].residents.some(a=>a.id===n.id))
 A.ok(d.sites.find(a=>a.id===created.id))
 A.ok(d.places[11].residents.some(a=>a.id===n.id))
 A.equal((await api(p+'/trial',{site:created.id,path:'VĂN',npc:n.id,steps:['ask','practice','verify','reflect']})).points,1)
 console.log('PASS 150 routes, 24 places, SQLite custom site and NPC after restart')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message.slice(0,300),e.stack.split('\n').filter(x=>x.includes(' at ')).slice(-3));process.exitCode=1})
