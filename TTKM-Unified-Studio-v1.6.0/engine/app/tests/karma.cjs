'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const K=require('../core/karma.cjs'),s=K.sample,p='chan-nhan/karma'
;(async()=>{try{
 const r=K.run(s)
 A.deepEqual(r.events.map(e=>e.day),[15,23])
 A.deepEqual(r.events[1].causes,[r.events[0].id])
 A.equal(r.threads.length,6)
 A.equal(r.rejected[0].why,'Không kịp')
 A.equal(K.run(s,[],false).events.length,0)
 A.equal(K.run({...s,capacity:1}).threads.length,3)
 A.equal(K.run({...s,until:36500}).threads.length,0)
 A.equal(K.run({...s,links:[]}).events.length,0)
 A.equal(K.run({...s,links:s.links.slice(0,1)}).threads.length,0)
 const auto={...s,links:[],auto:true,anchors:[{...s.anchors[0],kind:'Nhân',host:'lan'}]}
 A.deepEqual(K.run(auto).events[0].members,['lan','yen'])
 const parallel=structuredClone(s)
 parallel.links=[s.links[0],s.links[1],s.links[4]]
 parallel.anchors[1].x=0;parallel.anchors[1].y=0;parallel.anchors[1].radius=500
 A.ok(K.run(parallel).routes.some(r=>r.from==='hai'&&r.depart<15&&r.meet===22))
 const host=structuredClone(s);Object.assign(host.anchors[0],{kind:'Nhân',host:'khach'})
 A.ok(!K.run(host).events.some(e=>e.anchor==='thu'))
 A.throws(()=>K.run({...s,links:[s.links[0],s.links[0]]}))
 const b=K.pair(s.actors[0].board,s.actors[1].board)
 A.equal(b.words.length,19);A.equal(b.scores[7].repeats,5)
 await start()
 A.equal((await fetch(url+'/karma/')).status,200)
 const cfg=await api(p)
 A.equal(cfg.revision,0)
 const npc=await api('chan-nhan/save',{preset:'lan'})
 A.ok((await api(p)).actors.find(t=>t.id===npc.id))
 const v={scenario:s,revision:0}
 A.deepEqual((await api(p,v)).events,r.events)
 const one=await api(p+'/save',v)
 A.equal(one.id,1)
 const duplicate=await fetch(url+'/api/'+p+'/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)})
 A.ok(!duplicate.ok)
 await stop();await start()
 A.equal((await api(p)).revision,1)
 A.deepEqual((await api(p+'/history?run=1')).out.events,r.events)
 const next=one.next
 next.until=36500
 const two=await api(p+'/save',{revision:1,resume:true,scenario:next})
 A.equal(two.out.archive.length,6)
 A.equal((await api(p+'/history?person=lan')).length,2)
 A.equal((await api(p+'/history?run=2')).parent,1)
 console.log('PASS Karma')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message.slice(0,350),e.stack.split('\n').filter(x=>x.includes(' at ')).slice(-3));process.exitCode=1})
