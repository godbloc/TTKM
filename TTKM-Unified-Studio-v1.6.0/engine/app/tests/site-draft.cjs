'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
;(async()=>{
 const base='chan-nhan/atlas',endpoint='ai/site-draft'
 let output,prompt
 const mock=require('node:http').createServer(async(req,res)=>{
  let s='';for await(const chunk of req)s+=chunk
  prompt=JSON.parse(s).messages[0].content
  res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(output)}}]}))
 })
 mock.listen(0,'127.0.0.1');await once(mock,'listening')
 try{
 await start()
 const cat=await api(base)
 const v={place:cat.places[0].id,uan:1,kind:'Tàn Cổ Động',field:'all',name:'Phong Nguyệt U Minh Động',action:'preview'}
 const preview=await api(base+'/draft',v)
 A.deepEqual(preview.glossary.map(x=>x.term),['Phong Nguyệt','U Minh','Động'])
 for(const kind of ['Tàn Cổ Động','Thiên Các','Địa Khố','Di tích']){
 const r=await api(base+'/draft',{...v,kind,name:'',action:'native'})
 A.ok(r.name&&r.values.history.includes(r.name)&&r.values.c!==r.values.v)
 }
 output='OK';const provider=await api('ai/providers/save',{name:'local',type:'openai',endpoint:'http://127.0.0.1:'+mock.address().port,model:'test',allowNoKey:true})
 v.action='ai';v.providerId=provider.id
 await api(base+'/draft',v,403)
 output={history:'Trăng hiện trên vách đá.',v:'Đi theo bóng trăng.',c:'Tìm nơi ánh trăng chiếu vào.',result:'Tìm ra cửa động.'}
 const r=await api(endpoint,v);A.deepEqual(r.values,output);A.equal(prompt,preview.prompt)
 output={result:'Đã hiểu nguồn sáng.'}
 const part=await api(endpoint,{...v,...r.values,field:'result'})
 A.deepEqual(part.values,output);A.ok(prompt.includes(r.values.history))
 output={...output,uan:30}
 const bad=await fetch(url+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...v,field:'result'})})
 A.ok(!bad.ok)
 A.equal((await api(base)).sites.length,cat.sites.length)
 const saved=await api(base+'/add',{...v,...r.values,...part.values})
 await stop();await start()
 A.equal((await api(base)).sites.find(x=>x.id===saved.id).result,part.values.result)
 console.log('PASS preview, native, AI, scoped update, validation, explicit save and restart')
 }finally{mock.close();await stop();fs.rmSync(root,{recursive:true,force:true})}
})()
