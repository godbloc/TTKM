'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),W=require('../engine/packages/world'),B=require('./building-contract.cjs');
function remote(){
 const base=process.env.TTKM_WORLD_URL,secret=process.env.TTKM_WORLD_SECRET;
 return async function call(route,v,params){if(!base||!secret)throw new W.WorldError('WORLD_UNAVAILABLE','Start Studio World Runtime through Hub',503);let r;
 try{r=await fetch(base+'/api/world/'+route+(params?'?'+new URLSearchParams(params):''),{method:v===undefined?'GET':'POST',headers:{'X-TTKM-World-Secret':secret,...(v===undefined?{}:{'Content-Type':'application/json'})},...(v===undefined?{}:{body:JSON.stringify(v)}),signal:AbortSignal.timeout(10000)})}catch(e){throw new W.WorldError('WORLD_UNAVAILABLE','World Runtime unavailable: '+e.message,503)}
 const out=await r.json();if(!r.ok||!out.ok)throw new W.WorldError(out.code||'WORLD_SERVICE',out.error||'World request failed',r.status);return out.data
 }
}
function author(store){
 const call=remote();
 const A=(b,m,status=400)=>{if(!b)throw new W.WorldError('BUILDING_INVALID',m,status)};
 function dir(project,type){store.getProject(project);A(W.idOK(project),'Invalid project');return path.join(store.root,'projects',project,'worlds',type)}
 function file(project,id,type){A(W.idOK(id),'Invalid world ID');return path.join(dir(project,type),id+'.json')}
 function read(project,id){const f=file(project,id,'building');return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null}
 function save(project,id,pkg,expected){A(pkg.project===project&&pkg.world===id,'Project/world mismatch');const revision=B.validate(pkg),f=file(project,id,'building'),prior=read(project,id);A((prior?.revision??null)===(expected??null),'Design revision conflict',409);fs.mkdirSync(path.dirname(f),{recursive:true});const result={revision,package:pkg},temp=f+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(temp,JSON.stringify(result,null,2)+'\n',{flag:'wx'});fs.renameSync(temp,f)}finally{fs.rmSync(temp,{force:true})}return result}
 async function deploy(project,id,revision){const d=read(project,id);A(d&&d.revision===revision,'Design revision mismatch',409);return call('building/deploy',{project,id,revision,package:d.package})}
 function legacy(project){const d=dir(project,'runtime');if(!fs.existsSync(d))return [];return fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.json')&&W.idOK(e.name.slice(0,-5))).map(e=>({id:e.name.slice(0,-5)}))}
 async function importLegacy(project,id){const f=file(project,id,'runtime'),st=fs.lstatSync(f);A(st.isFile()&&!st.isSymbolicLink()&&st.size<=W.MAX_BYTES,'Invalid legacy file');const s=JSON.parse(fs.readFileSync(f,'utf8'));A(s.graph?.id===id,'Legacy world ID mismatch');return call('legacy/import',{project,snapshot:s})}
 return {call,read,save,deploy,legacy,importLegacy}
}
module.exports={author};
