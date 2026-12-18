'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),net=require('node:net'),{spawn}=require('node:child_process');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aKOcAAAAASUVORK5CYII=','base64');
(async()=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-media-test-'));const l=net.createServer();await new Promise(r=>l.listen(0,'127.0.0.1',r));const port=l.address().port;await new Promise(r=>l.close(r));const base='http://127.0.0.1:'+port;let child;
async function start(){child=spawn(process.execPath,['start-platform.cjs','--port',String(port),'--no-browser'],{cwd:path.join(__dirname,'../..'),env:{...process.env,TTKM_PLATFORM_ROOT:root,TTKM_OPEN_BROWSER:'0'},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let b='';const t=setTimeout(()=>reject(Error(b)),10000);child.stdout.on('data',x=>{b+=x;if(b.includes('TTKM_PLATFORM_READY')){clearTimeout(t);resolve()}});child.stderr.on('data',x=>b+=x);child.once('exit',n=>{clearTimeout(t);reject(Error('Exit '+n+' '+b))})})}
async function stop(){if(child?.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}}
async function req(route,data,code=200,extra={}){const r=await fetch(base+route,data===undefined?{}:{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...extra},body:JSON.stringify(data)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j.ok?j.data:j}
async function upload(project,name,buf,code=201,origin=base){const r=await fetch(base+'/api/platform/media/upload?'+new URLSearchParams({project,name}),{method:'POST',headers:{Origin:origin,'Content-Type':'application/octet-stream'},body:buf});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j.ok?j.data:j}
const content=(project,id)=>'/api/platform/media/content?'+new URLSearchParams({project,id});
try{
 await start();const project='ttkm-demo';A.equal((await req('/api/platform/templates')).templates.length,6);A.equal((await req('/api/platform/media/list?project='+project)).length,0);
 const m=await upload(project,'avatar.png',PNG);A.equal(m.mime,'image/png');A.equal(m.size,PNG.length);
 const dup=await upload(project,'duplicate.png',PNG);A.equal(dup.assetId,m.assetId);A.equal(dup.name,'avatar.png');
 A.equal((await req('/api/platform/media/list?project='+project)).length,1);
 const r=await fetch(base+content(project,m.assetId));A.equal(r.status,200);A.equal(r.headers.get('content-type'),'image/png');A.equal(r.headers.get('cross-origin-resource-policy'),'same-origin');A.deepEqual(Buffer.from(await r.arrayBuffer()),PNG);
 const range=await fetch(base+content(project,m.assetId),{headers:{Range:'bytes=0-7'}});A.equal(range.status,206);A.deepEqual(Buffer.from(await range.arrayBuffer()),PNG.subarray(0,8));
 A.equal((await upload(project,'bad.svg',Buffer.from('<svg></svg>'),415)).code,'MEDIA_TYPE');
 A.equal((await upload(project,'../bad.png',PNG,400)).code,'MEDIA_NAME');
 A.equal((await upload(project,'test.png',PNG,403,'https://other.example')).code,'ORIGIN');
 await req('/api/platform/project/create',{id:'other',name:'Other'},201);
 A.equal((await fetch(base+content('other',m.assetId))).status,404);
 const g=(await req('/api/platform/templates')).templates.find(t=>t.id==='tpl-character-media').graph;
 const ref={format:m.format,projectId:m.projectId,assetId:m.assetId,name:m.name,mime:m.mime};g.nodes.find(n=>n.id==='asset').inputs.asset=ref;
 A.equal((await req('/api/platform/compile',{graph:g})).valid,true);
 const result=await req('/api/platform/run',{project,graph:g});A.deepEqual(result.outputs.character.avatar,ref);
 A.equal((await req('/api/platform/run',{project:'other',graph:g},422)).code,'MEDIA_PROJECT');
 const saved=await req('/api/platform/graph/save',{project,graph:g});A.ok(saved.revision);A.equal((await req('/api/platform/graph/save',{project:'other',graph:g},422)).code,'MEDIA_PROJECT');
 const custom=await req('/api/platform/template/save',{project,id:'custom-character',name:'Custom avatar template',graph:g},201);A.equal(custom.projectId,project);
 A.equal((await req('/api/platform/templates?project='+project)).templates.length,7);A.equal((await req('/api/platform/templates?project=other')).templates.length,6);
 for(const route of ['/','/game-nodes.js','/content-preview.js','/preview.html'])A.equal((await fetch(base+route)).status,200);
 await stop();await start();const restored=await req('/api/runtime/graph/run',{project,id:g.id});A.deepEqual(restored.outputs.character.avatar,ref);A.equal((await req('/api/platform/templates?project='+project)).templates.length,7);const again=await fetch(base+content(project,m.assetId));A.deepEqual(Buffer.from(await again.arrayBuffer()),PNG);A.ok(!fs.existsSync(path.join(root,'data')));
 console.log('PASS media upload/dedup/list/byte identity/range, reject SVG/path/cross-origin/cross-project, project template save and restart, graph avatar ref and runtime output, isolated storage.');
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
