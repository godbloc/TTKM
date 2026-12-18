'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),P=require('./package.cjs'),Z=require('./zip.cjs'),C=require('./contract.cjs');
const A=(b,m)=>{if(!b)throw Error(m)},read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function atomic(file,bytes){const tmp=file+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(tmp,bytes,{flag:'wx'});fs.renameSync(tmp,file)}finally{fs.rmSync(tmp,{force:true})}}
function mkdir(d){fs.mkdirSync(d,{recursive:true});const s=fs.lstatSync(d);A(s.isDirectory()&&!s.isSymbolicLink(),'Unsafe module repository directory: '+d)}
function manager(root){
 root=path.resolve(root);const packages=path.join(root,'packages'),registry=path.join(root,'active.json');
 function initDirs(){mkdir(root);mkdir(packages)}
 function config(){if(!fs.existsSync(registry))return {format:'TTKM.ModuleRegistry',version:1,active:{},history:[]};const s=fs.lstatSync(registry);A(s.isFile()&&!s.isSymbolicLink()&&s.size<=256*1024,'Invalid module registry');const r=read(registry);A(r.format==='TTKM.ModuleRegistry'&&r.version===1&&r.active&&typeof r.active==='object'&&!Array.isArray(r.active)&&Array.isArray(r.history)&&r.history.length<=100&&Object.entries(r.active).every(([id,v])=>P.idOK(id)&&(v===null||P.verOK(v))),'Invalid module selection');return r}
 function save(r){atomic(registry,Buffer.from(JSON.stringify(r,null,2)+'\n'))}
 function file(id,ver){A(P.idOK(id)&&P.verOK(ver),'Invalid module ID/release');return path.join(packages,id,ver+'.ttkm-module.zip')}
 function load(id,ver){const f=file(id,ver),d=fs.lstatSync(path.dirname(f)),s=fs.lstatSync(f);A(d.isDirectory()&&!d.isSymbolicLink()&&s.isFile()&&!s.isSymbolicLink()&&s.size<=Z.MAX,'Unsafe module package');const bytes=fs.readFileSync(f),v=P.parse(bytes);A(v.manifest.id===id&&v.manifest.release===ver,'Package path/manifest mismatch');return {...v,bytes}}
 function index(){if(!fs.existsSync(packages))return [];const out=[];for(const d of fs.readdirSync(packages,{withFileTypes:true})){if(!d.isDirectory()||!P.idOK(d.name))continue;for(const f of fs.readdirSync(path.join(packages,d.name),{withFileTypes:true})){if(!f.isFile()||!f.name.endsWith('.ttkm-module.zip'))continue;const ver=f.name.slice(0,-16);if(P.verOK(ver))out.push([d.name,ver]);A(out.length<=100,'Module package count limit')}}return out.sort((a,b)=>a.join('/').localeCompare(b.join('/')))}
 function install(buf){initDirs();const v=P.parse(buf),m=v.manifest,f=file(m.id,m.release);mkdir(path.dirname(f));if(fs.existsSync(f)){const existing=load(m.id,m.release);A(existing.packageHash===v.packageHash,'Release is immutable; increment release version');return m}A(index().length<100,'Module package count limit');atomic(f,buf);return m}
 function select(id,ver){initDirs();A(P.idOK(id),'Invalid module ID');if(ver!==null)load(id,ver);const r=config(),prev=r.active[id]??null;A(ver!==null||Object.hasOwn(r.active,id)||index().some(x=>x[0]===id),'Unknown module');if(prev===ver&&Object.hasOwn(r.active,id))return r; r.active[id]=ver;r.history.push({id,from:prev,to:ver,at:new Date().toISOString()});r.history=r.history.slice(-100);save(r);return r}
 function rollback(id){const r=config(),last=[...r.history].reverse().find(h=>h.id===id&&h.to===(r.active[id]??null));A(last&&last.from!==last.to,'No previous module release');return select(id,last.from)}
 function list(){const r=config(),groups=new Map();for(const [id,ver] of index()){let g=groups.get(id);if(!g){g={id,title:id,active:r.active[id]??null,releases:[]};groups.set(id,g)}try{const p=load(id,ver),m=p.manifest;g.title=m.title;g.releases.push({release:ver,compatible:true,packageHash:p.packageHash,description:m.description,entry:m.entry,requires:m.requires,apis:m.apis,assets:m.files.length});if(g.active===ver)g.entry=m.entry}catch(e){g.releases.push({release:ver,compatible:false,error:e.message})}}
  for(const [id,ver] of Object.entries(r.active))if(!groups.has(id))groups.set(id,{id,title:id,active:ver,releases:[],error:'Selected package missing'});
  return {root,contract:C.contract(),items:[...groups.values()],history:r.history}
 }
 function bootstrap(builtin){initDirs();const r=config();for(const n of fs.readdirSync(builtin).sort())if(n.endsWith('.ttkm-module.zip')){const m=install(fs.readFileSync(path.join(builtin,n)));if(!Object.hasOwn(r.active,m.id))r.active[m.id]=m.release}save(r);return list()}
 function active(id){A(P.idOK(id),'Invalid module ID');const v=config().active[id];return v?load(id,v):null}
 return {root,install,select,rollback,list,bootstrap,active,load,config}
}
module.exports={manager,atomic};
