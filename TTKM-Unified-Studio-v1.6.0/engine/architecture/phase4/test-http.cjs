'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),net=require('node:net'),{spawn}=require('node:child_process'),{samples}=require('../../packages/platform/samples.cjs'),P=require('../../packages/platform');
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-platform-http-'));
const listener=net.createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));const origin='http://127.0.0.1:'+port;
let child;
async function begin(setPort){child=spawn(process.execPath,['start-platform.cjs',...(setPort?['--port',String(port)]:[]),'--no-browser'],{cwd:path.join(__dirname,'../..'),env:{...process.env,TTKM_PLATFORM_ROOT:root,TTKM_OPEN_BROWSER:'0'},stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{let b='';const timer=setTimeout(()=>reject(Error('Startup timeout '+b)),10000);child.stdout.on('data',x=>{b+=x;if(b.includes('TTKM_PLATFORM_READY '+origin)){clearTimeout(timer);resolve()}});child.stderr.on('data',x=>b+=x);child.once('exit',code=>{clearTimeout(timer);reject(Error('Exit '+code+' '+b))})})
}
async function end(){if(child?.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}}
async function request(route,body,expect=200,headers={}){const r=await fetch(origin+route,body===undefined?{headers}:{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(body)});A.equal(r.status,expect,route);const v=await r.json();A.equal(v.ok,expect<400);return v.ok?v.data:v}
try{
 await begin(true);const info=await request('/api/platform/info');A.equal(info.activePort,port);A.equal(info.storageRoot,root);
 const c=await request('/api/platform/catalog');A.deepEqual(c,P.catalog());
 for(const route of ['/','/style.css','/app.js','/graph-core.js','/preview.html','/preview.js']){const r=await fetch(origin+route);A.equal(r.status,200,route);A.ok((await r.text()).length>50)}
 const list=await request('/api/platform/projects');A.equal(list.length,1);
 A.equal((await request('/api/platform/graphs?project=ttkm-demo')).length,2);
 const demo=await request('/api/platform/graph?project=ttkm-demo&id=elemental-damage');
 const plan=await request('/api/platform/compile',{graph:demo.graph});A.equal(plan.valid,true);A.equal(plan.order.length,7);
 const result=await request('/api/platform/run',{graph:demo.graph,parameters:{power:120}});A.equal(result.outputs.damage,80);A.equal(result.trace.length,7);A.ok(result.trace[0].outputs);
 const play=await request('/api/runtime/graph/run',{project:'ttkm-demo',id:'elemental-damage',parameters:{power:60}});A.equal(play.outputs.damage,40);A.ok(!Object.hasOwn(play.trace[0],'outputs'));
 const p=await request('/api/platform/project/create',{name:'My Game',id:'my-game'},201);
 const graph=samples()[0];let saved=await request('/api/platform/graph/save',{project:p.id,graph});
 let changed={...graph,name:'My character graph'};
 const conflict=await request('/api/platform/graph/save',{project:p.id,graph:changed,expectedRevision:'wrong'},409);A.equal(conflict.code,'REVISION_CONFLICT');
 saved=await request('/api/platform/graph/save',{project:p.id,graph:changed,expectedRevision:saved.revision});
 const blocked=await request('/api/platform/run',{graph},403,{Origin:'https://not-platform.example'});A.equal(blocked.code,'ORIGIN');
 const old={...demo.graph,catalogHash:'0'.repeat(64)};A.equal((await request('/api/platform/compile',{graph:old})).valid,false);A.equal((await request('/api/platform/run',{graph:old},422)).code,'GRAPH_INVALID');
 const bad=await request('/api/runtime/graph/run',{project:'ttkm-demo',id:'elemental-damage',parameters:{power:'wrong'}},422);A.equal(bad.code,'BAD_PARAMETERS');
 A.equal((await request('/api/platform/project/create',{id:'../escape',name:'bad'},400)).code,'BAD_ID');
 await request('/api/platform/settings',{port});await end();await begin(false);
 A.deepEqual(await request('/api/platform/graph?project=my-game&id='+graph.id),saved);
 const after=await request('/api/runtime/graph/run',{project:'my-game',id:graph.id});A.equal(after.outputs.health,20);
 A.ok(!fs.existsSync(path.join(root,'data')));A.ok(!fs.existsSync(path.join(root,'core.sqlite')));
 console.log('PASS HTTP static UI, catalog, compile/run/preview runtime, sample projects, save/reopen, same-origin guard, errors, persistent port, no Engine database.');
}finally{await end();fs.rmSync(root,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
