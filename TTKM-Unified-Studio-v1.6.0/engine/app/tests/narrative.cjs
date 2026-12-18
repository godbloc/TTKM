'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const S=require('../core/narrative.cjs'),n='chan-nhan/narrative',save='chan-nhan/save'
;(async()=>{try{
 await start()
 A.match(await (await fetch(url+'/narrative/')).text(),/Xưởng cốt truyện/)
 A.equal((await fetch(url+'/html/sdk/ui.css')).status,200)
 const {sample,layers}=await api(n)
 A.equal(layers.length,13)
 const r=await api(save,{preset:'lan'})
 A.equal(r.id,sample.id)
 const build=sim=>api(n,{id:r.id,sim})
 const a=await build({})
 A.equal(a.facts.identity.age,52)
 A.equal(a.facts.combat.level,72)
 A.equal(a.facts.cultivation.inner_power,36)
 A.equal(a.player.chapter.id,'chapter_2')
 A.equal((await build({reputation:40})).unlocked,false)
 const quests=['quest_moon_03']
 A.equal((await build({quests})).unlocked,false)
 A.equal((await build({quests,reputation:40})).player.revealed.length,2)
 A.equal((await build({choices:['ally']})).player.chapter.id,'chapter_3')
 A.equal((await build({choices:['solo']})).player.chapter.id,'chapter_4')
 const end1=await build({choices:['solo','ally']}),end2=await build({choices:['ally','solo','solo']})
 A.equal(end1.player.chapter,null)
 A.equal(end2.player.chapter,null)
 A.notEqual(end1.player.log.at(-1).result,end2.player.log.at(-1).result)
 A.ok(!JSON.stringify(end1.player).includes('Biết vị trí'))
 const epic={...r.epic,story_arc:a.scenes}
 epic.story_arc[1].solo_next='END'
 epic.story_arc[1].quest_id='test'
 A.throws(()=>S.build(r,epic,{choices:['ally']}))
 A.equal(S.build(r,epic,{choices:['solo'],quests:['test']}).player.chapter,null)
 A.throws(()=>S.clean({...epic,story_arc:[epic.story_arc[1]]}))
 const v={id:r.id,notesOnly:true,revision:r.revision,epic}
 const b=await api(save,v)
 A.deepEqual(b.ttkm,r.ttkm)
 const conflict=await fetch(url+'/api/'+save,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)})
 A.ok(!conflict.ok)
 const p=await api('portraits/save',{autoIdentity:true,autoBirth:true,seed:21,group:'DAO',rank:'D',level:48,cultivationTarget:24})
 delete epic.identity.as_of
 const q=await api('portraits/save',{id:p.id,life:p.life,revision:p.revision,epic})
 A.deepEqual(q.ttkm,p.ttkm)
 await stop();await start()
 A.equal((await build({})).player.blocked,'test')
 A.equal((await api(n,{id:p.id,player:true})).player.blocked,'test')
 console.log('Narrative OK')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message.slice(0,250),e.stack.split('\n').filter(x=>x.includes(' at ')).slice(-3));process.exitCode=1})
