'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const D=require('../core/dialogue.cjs'),p='chan-nhan/dialogue',go=(steps,v={})=>D.play(null,{steps,...v})
;(async()=>{try{
 const has=(r,k)=>r.events.some(e=>e.key===k)
 A.equal(go(['tri']).s.promise,'Chưa hứa')
 A.equal(go(['van']).s.gap,12)
 A.ok(has(go(['cong','day']),'joint'))
 A.ok(has(go(['ung','day','day','go:shop','pay']),'kept'))
 A.ok(has(go(['ung','day','day','day','go:shop','pay']),'broken'))
 A.ok(has(go(['xa','day','day','day','day']),'sold'))
 A.ok(has(go(['uy','go:shop','credit']),'refuse'))
 A.equal(go(['uy','go:shop','credit','repay'],{trust:40}).s.debt,0)
 const r=go(['tri','go:shop','hanh','go:an','recall'])
 A.equal(r.s.gap,0);A.equal(r.threads.an.an,0);A.ok(!has({events:r.memories},'hanh'))
 A.ok(!has(go(['origin']),'story'))
 const deal=['dich','go:shop','pay','go:an','origin','go:lan','share']
 A.ok(has(go([...deal,'go:an','ask','go:lan','intro']),'intro'))
 A.ok(has(go([...deal,'betray']),'betray'))
 A.throws(()=>go([...deal,'intro']))
 A.throws(()=>go(['go:shop','pay'],{budget:0}))
 A.throws(()=>go(['go:shop','pay','pay']))
 A.equal(go([],{query:'Miếng ngọc này của ai?'}).suggestion,'origin')
 await start()
 A.equal((await fetch(url+'/dialogue/')).status,200)
 const npc=await api('chan-nhan/save',{preset:'lan'})
 A.ok((await api(p)).find(n=>n.id===npc.id))
 const k=await api('chan-nhan/karma/save',{scenario:require('../core/karma.cjs').sample,revision:0})
 const result=await api(p,{steps:['go:guest','past','next','meet'],run:k.id})
 A.match(result.lines.at(-1).text,/Trường An/)
 A.equal((await api(p,{steps:deal})).s.money,6)
 console.log('PASS Dialogue · eight approaches, disclosure, debts, deadlines, NPC and Karma')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e.message.slice(0,300),e.stack.split('\n').filter(x=>x.includes(' at ')).slice(-3));process.exitCode=1})
