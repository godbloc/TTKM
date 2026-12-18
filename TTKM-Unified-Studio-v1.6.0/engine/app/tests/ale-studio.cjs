'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
;(async()=>{try{
 await start()
 const base='language/ale',cat=await api(base)
 A.equal(cat.places.length,24)
 for(const p of ['/ale/','/ale-studio.js','/du-dia-chi/','/danh-nhan/','/narrative/']){
 const r=await fetch(url+p);A.equal(r.status,200,p);const html=await r.text()
 if(p==='/ale/')new Function(html.split('<script>')[1].split('</script>')[0])
 else if(!p.endsWith('.js'))A.match(html,/ale-studio.js/)
 }
 for(const mode of Object.keys(cat.modes)){
 const v={mode,seed:'42'},a=await api(base,v); A.deepEqual(a,await api(base,v)); A.ok(a.suggestions.length,mode)
 }
 for(const t of cat.places){
 const a=await api(base,{placeId:t.id,kind:'Thiên Các'})
 A.equal(a.suggestions.length,3)
 for(const x of a.suggestions){A.ok(x.name.endsWith('Thiên Các'));A.ok(x.text.includes(t.name))}
 }
 console.log('ALE OK')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})()
