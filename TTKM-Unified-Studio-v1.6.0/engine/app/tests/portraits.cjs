'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/assets/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const crypto=require('node:crypto');const actionId=()=>Date.now()+'_'+crypto.randomUUID();
const call=(p,v,code)=>api(p,{...v,actionId:actionId()},code);
function publish(route,data,{host='ttkm.xnest.info',origin='https://ttkm.xnest.info',type='application/json',code=200}={}){
 return new Promise((resolve,reject)=>{
 const req=require('node:http').request(url+route,{method:'POST',headers:{Host:host,Origin:origin,'Content-Type':type}},r=>{
 let s='';r.setEncoding('utf8');r.on('data',x=>s+=x);r.on('end',()=>{try{A.equal(r.statusCode,code,s.slice(0,300));resolve(JSON.parse(s))}catch(e){reject(e)}})})
 req.on('error',reject);req.end(JSON.stringify(data))
 })
}
;(async()=>{try{
 await start()
 const get=async p=>(await fetch(url+p)).json()
 const page=async p=>(await fetch(url+p)).text()
 A.equal(await page('/character-engine/'),await page('/danh-nhan/'))
 A.match(await page('/chan-nhan/'),/familyHistory/)
 const v={autoIdentity:true,autoBirth:true,seed:21,group:'DAO',rank:'D',level:48,cultivationTarget:24,biography:'Hành trình\nđầu đời',familyHistory:'Gia phả',career:'618 · Thành lập',note:'Bản thảo',notes:'Bản thảo'}
 const npc='/api/chan-nhan/save',pl='/api/portraits/save'
 await publish(npc,v,{origin:'https://other.invalid',code:403})
 await publish(npc,v,{type:'text/plain',code:403})
 await publish(npc,v,{host:'other.invalid',code:403})
 await publish('/api/assets/economy',v,{code:403})
 const n=await publish(npc,v)
 A.equal(n.biography,v.biography)
 const ex={id:n.id,revision:n.revision,notesOnly:true,career:'Cập nhật'}
 const edit=await publish(npc,ex,{host:new URL(url).host})
 A.deepEqual(edit.ttkm,n.ttkm)
 await publish(npc,ex,{code:400})
 A.equal((await get('/api/portraits')).length,0)
 const player=await publish(pl,v)
 A.equal(player.familyHistory,v.familyHistory)
 const update={id:player.id,revision:1,life:player.life,biography:'Đã bổ sung'}
 const r=await publish(pl,update)
 A.deepEqual(r.ttkm.state,player.ttkm.state)
 await publish(pl,update,{code:400})
 await publish(pl,{...v,career:'x'.repeat(16001)},{code:400})
 A.equal((await get('/api/portraits')).length,1)
 await stop();await start()
 const saved=await get('/api/portraits?id='+player.id)
 A.equal(saved.biography,update.biography);A.equal(saved.career,v.career)
 A.equal((await get('/api/chan-nhan')).npcs.find(x=>x.id===n.id).career,'Cập nhật')
 console.log('PASS published host, rejected origins, player + NPC, revision, rollback and restart')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
