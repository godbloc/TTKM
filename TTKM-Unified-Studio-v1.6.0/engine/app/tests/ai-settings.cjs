'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
;(async()=>{
 const mock=require('node:http').createServer(async(req,res)=>{
  let s='';for await(const chunk of req)s+=chunk
  const valid=req.headers.authorization==='Bearer mock-secret-37'&&JSON.parse(s).model==='live'
  res.writeHead(valid?200:401);res.end(JSON.stringify({choices:[{message:{content:'OK'}}]}))
 })
 mock.listen(0,'127.0.0.1');await once(mock,'listening')
 try{
 await start()
 const base='ai/providers',v={name:'test',model:'live',apiKey:'mock-secret-37',endpoint:'http://127.0.0.1:'+mock.address().port+'/test'}
 const p=await api(base+'/save',v)
 A.ok(p.verifiedAt&&p.keyReady)
 A.ok(!JSON.stringify(p).includes(v.apiKey))
 const f=path.join(root,'settings','ai','provider-'+p.id+'.json')
 A.ok(!fs.readFileSync(f,'utf8').includes(v.apiKey))
 for(const edit of [{model:'offline'},{apiKey:'invalid'},{endpoint:v.endpoint+'2',apiKey:''}]){
 const r=await fetch(url+'/api/'+base+'/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...v,id:p.id,...edit})})
 A.ok(!r.ok)
 }
 await stop();await start()
 const list=await api(base)
 A.ok(list[0].keyReady&&!JSON.stringify(list).includes(v.apiKey))
 await api(base+'/test',{id:p.id})
 await api(base+'/save',{...v,id:p.id,apiKey:''})
 await api(base+'/remove',{id:p.id});A.ok(!fs.existsSync(f))
 console.log('PASS save, encrypted restart, invalid model/key, endpoint binding, deletion')
 }finally{mock.close();await stop();fs.rmSync(root,{recursive:true,force:true})}
})()
