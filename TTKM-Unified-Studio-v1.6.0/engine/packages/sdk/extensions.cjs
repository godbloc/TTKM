'use strict';
// Extension SDK: package validation, immutable install, dependency graph, catalog, execution.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),X=require('../engine/extensions.cjs');
const root=path.resolve(__dirname,'../../plugins'), E=require('../engine/package.json').version, S=require('./package.json').version;
const api='1.0.0',hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex'),own=(o,k)=>Object.hasOwn(o,k);
const fail=m=>{throw Error(m)}, assert=(b,m)=>{if(!b)fail(m)}, label=s=>typeof s==='string'&&s.trim().length>0&&s.length<=180;
function parseFile(f){let st=fs.lstatSync(f);assert(st.isFile()&&!st.isSymbolicLink()&&st.size<=65536,'Invalid package file');return JSON.parse(fs.readFileSync(f,'utf8'))}
function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v}
function validatePackage(p){X.jsonGuard(p,6000);X.exact(p,['format','manifest','functions','rules']);assert(p.format==='TTKM.ExtensionPackage','Wrong format');
 const m=p.manifest;X.exact(m,['id','version','kind','title','description','extensionApi','engineVersion','sdkVersion','dependencies']);
 assert(X.fullId(m.id)&&m.id.startsWith('ext.')&&X.version(m.version)&&['plugin','addon'].includes(m.kind)&&label(m.title)&&label(m.description),'Invalid manifest');
 assert(m.extensionApi===api&&m.engineVersion===E&&m.sdkVersion===S,'Incompatible Engine / SDK / extension API');
 assert(Array.isArray(m.dependencies)&&m.dependencies.length<=12,'Invalid dependencies');const ids=new Set();
 for(const d of m.dependencies){X.exact(d,['id','version']);assert(X.fullId(d.id)&&d.id.startsWith('ext.')&&d.id!==m.id&&X.version(d.version)&&!ids.has(d.id),'Invalid dependency');ids.add(d.id)}
 assert(Array.isArray(p.functions)&&Array.isArray(p.rules)&&p.functions.length+p.rules.length>=1&&p.functions.length+p.rules.length<=24,'Invalid declaration count');
 assert(m.kind==='plugin'?p.functions.length>0&&!p.rules.length:p.rules.length>0&&!p.functions.length,'Plugin defines functions; addon defines rules');
 const names=new Set();
 for(const f of p.functions){X.exact(f,['id','title','description','inputs','outputs','expressions']);assert(X.key(f.id)&&!names.has(f.id)&&label(f.title)&&label(f.description),'Invalid function declaration');names.add(f.id);X.schemaMap(f.inputs);X.schemaMap(f.outputs);assert(Object.keys(f.outputs).length>0,'No outputs');X.exact(f.expressions,Object.keys(f.outputs))}
 for(const r of p.rules){X.exact(r,['id','title','description','topic','emits','inputs','outputs','when','expressions']);assert(X.key(r.id)&&!names.has(r.id)&&label(r.title)&&label(r.description)&&X.fullId(r.topic)&&X.fullId(r.emits),'Invalid rule declaration');names.add(r.id);X.schemaMap(r.inputs);X.schemaMap(r.outputs);X.exact(r.expressions,Object.keys(r.outputs))}
 return canonical(p)}
function createManager(folder=root){
 const dir=path.resolve(folder),installed=path.join(dir,'packages'),state=path.join(dir,'active.json'),lock=path.join(dir,'.registry.lock');
 function ensureDir(p){fs.mkdirSync(p,{recursive:true});const st=fs.lstatSync(p);assert(st.isDirectory()&&!st.isSymbolicLink(),'Invalid registry directory')}
 function readState(){const s=parseFile(state);X.jsonGuard(s);X.exact(s,['format','active']);assert(s.format==='TTKM.ExtensionSelection'&&Array.isArray(s.active)&&s.active.length<=48,'Invalid active selection');let ids=new Set();for(const e of s.active){X.exact(e,['id','version','packageHash']);assert(X.fullId(e.id)&&X.version(e.version)&&/^[a-f0-9]{64}$/.test(e.packageHash)&&!ids.has(e.id),'Bad active record');ids.add(e.id)}return s}
 function pkgPath(id,v){assert(X.fullId(id)&&id.startsWith('ext.')&&X.version(v),'Bad package path');return path.join(installed,id,v+'.json')}
 function get(id,v){const f=pkgPath(id,v);assert(!fs.lstatSync(path.dirname(f)).isSymbolicLink()&&!fs.lstatSync(installed).isSymbolicLink(),'Symlink package path');const p=validatePackage(parseFile(f));assert(p.manifest.id===id&&p.manifest.version===v,'Package identity mismatch');return {p,packageHash:hash(p)}}
 function writeState(s){const tmp=state+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(tmp,JSON.stringify(s,null,2)+'\n',{flag:'wx'});fs.renameSync(tmp,state)}finally{fs.rmSync(tmp,{force:true})}}
 function mutate(fn){ensureDir(dir);let fd;try{fd=fs.openSync(lock,'wx');return fn()}finally{if(fd!==undefined){fs.closeSync(fd);fs.unlinkSync(lock)}}}
 function load(selection=readState()){const packs=new Map(),functions=new Map(),rules=new Map(),topics=new Map();
 for(const a of selection.active){const {p,packageHash}=get(a.id,a.version);assert(packageHash===a.packageHash,'Active package content changed: '+a.id);packs.set(a.id,{p,packageHash})}
 const visiting=new Set(),visited=new Set();
 function walk(id){assert(!visiting.has(id),'Dependency cycle: '+id);if(visited.has(id))return;visiting.add(id);const p=packs.get(id).p;for(const d of p.manifest.dependencies){assert(packs.get(d.id)?.p.manifest.version===d.version,'Missing active dependency: '+d.id+' '+d.version);walk(d.id)}visiting.delete(id);visited.add(id)}
 for(const id of packs.keys())walk(id);
 for(const [id,{p}] of packs){for(const f of p.functions)functions.set(id+'.'+f.id,{...f,id:id+'.'+f.id,packageId:id,packageVersion:p.manifest.version});for(const r of p.rules){const rr={...r,id:id+'.'+r.id,packageId:id,packageVersion:p.manifest.version};rules.set(rr.id,rr);if(topics.has(r.topic))assert(X.schemasMatch(topics.get(r.topic),r.inputs),'Topic input contract mismatch: '+r.topic);else topics.set(r.topic,r.inputs)}}
 const find=f=>functions.get(f), edges=new Map();
 for(const f of [...functions.values(),...rules.values()]){
  const deps=new Set([f.packageId,...packs.get(f.packageId).p.manifest.dependencies.map(x=>x.id)]), calls=new Set();
  const resolve=id=>{calls.add(id);return find(id)};
  for(const [k,v] of Object.entries(f.expressions))assert(X.infer(v,f.inputs,resolve,deps)===f.outputs[k].type,'Output expression type mismatch '+f.id+'.'+k);
  if(own(f,'when'))assert(X.infer(f.when,f.inputs,resolve,deps)==='boolean','Rule condition must be boolean');
  edges.set(f.id,calls)
 }
 visiting.clear();visited.clear();function callWalk(id){assert(!visiting.has(id),'Recursive function: '+id);if(visited.has(id))return;visiting.add(id);for(const d of edges.get(id)||[])callWalk(d);visiting.delete(id);visited.add(id)}for(const id of edges.keys())callWalk(id);
 const sorted=items=>[...items].sort((a,b)=>a.id.localeCompare(b.id));
 const descriptors=items=>sorted(items).map(({expressions,when,...f})=>({...f,execution:{deterministic:true,stateWrites:false,transport:'TTKM.extension.v1'}}));
 const manifest={format:'TTKM.ExtensionCatalog',extensionApi:api,engineVersion:E,sdkVersion:S,packages:sorted([...packs.values()].map(({p,packageHash})=>({...p.manifest,packageHash}))),functions:descriptors(functions.values()),rules:descriptors(rules.values())};
 return {functions,rules,topics,catalog:{...manifest,catalogHash:hash(manifest)}}
 }
 function catalog(){return load().catalog}
 function install(input){return mutate(()=>{const p=validatePackage(input),m=p.manifest;ensureDir(installed);ensureDir(path.join(installed,m.id));const f=pkgPath(m.id,m.version),h=hash(p);if(fs.existsSync(f)){assert(get(m.id,m.version).packageHash===h,'Immutable version conflict; bump version');return {id:m.id,version:m.version,packageHash:h,existing:true}}const serialized=JSON.stringify(p,null,2)+'\n';assert(Buffer.byteLength(serialized)<=65536,'Serialized package exceeds 64 KiB');let tmp=f+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(tmp,serialized,{flag:'wx'});fs.renameSync(tmp,f)}finally{fs.rmSync(tmp,{force:true})}return {id:m.id,version:m.version,packageHash:h,existing:false}})}
 function activate(id,v){return mutate(()=>{const {packageHash}=get(id,v),s=readState();const existing=s.active.find(a=>a.id===id&&a.version===v);assert(!existing||existing.packageHash===packageHash,'Active version integrity mismatch; restore original bytes');s.active=s.active.filter(a=>a.id!==id);s.active.push({id,version:v,packageHash});assert(s.active.length<=48,'Active package limit');s.active.sort((a,b)=>a.id.localeCompare(b.id));const l=load(s);writeState(s);return l.catalog})}
 function disable(id){return mutate(()=>{const s=readState();assert(s.active.some(a=>a.id===id),'Package not active');s.active=s.active.filter(a=>a.id!==id);const l=load(s);writeState(s);return l.catalog})}
 function inventory(){const s=readState(),items=[];for(const n of fs.readdirSync(installed,{withFileTypes:true})){if(!n.isDirectory()||!X.fullId(n.name))continue;for(const f of fs.readdirSync(path.join(installed,n.name),{withFileTypes:true})){if(!f.isFile()||!f.name.endsWith('.json'))continue;const v=f.name.slice(0,-5);if(!X.version(v))continue;try{const {p,packageHash}=get(n.name,v);items.push({...p.manifest,packageHash,active:s.active.some(a=>a.id===n.name&&a.version===v&&a.packageHash===packageHash)})}catch(e){items.push({id:n.name,version:v,error:e.message,active:false})}}}return {items:items.sort((a,b)=>(a.id+a.version).localeCompare(b.id+b.version)),selection:s.active}}
 function context(c){X.exact(c,['now','seed']);assert(typeof c.now==='string'&&Number.isFinite(Date.parse(c.now))&&new Date(c.now).toISOString()===c.now&&Number.isInteger(c.seed)&&c.seed>=0&&c.seed<=0xffffffff,'Explicit UTC now and uint32 seed required')}
 function execute(req){X.jsonGuard(req);X.exact(req,['catalogHash','functionId','packageVersion','inputs','context']);context(req.context);const l=load();assert(req.catalogHash===l.catalog.catalogHash,'Extension catalog mismatch');const f=l.functions.get(req.functionId);assert(f&&f.packageVersion===req.packageVersion,'Function/version unavailable');const call=(id,values,budget)=>{const t=l.functions.get(id);assert(t,'Unknown function');X.values(t.inputs,values);return X.outputs(t.expressions,t.outputs,values,call,budget)};return {catalogHash:l.catalog.catalogHash,functionId:f.id,packageVersion:f.packageVersion,outputs:call(f.id,req.inputs,{left:10000})}}
 function dispatch(req){X.jsonGuard(req);X.exact(req,['catalogHash','topic','eventId','inputs','context']);context(req.context);assert(X.fullId(req.topic)&&typeof req.eventId==='string'&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(req.eventId),'Invalid event');const l=load();assert(req.catalogHash===l.catalog.catalogHash,'Extension catalog mismatch');const schema=l.topics.get(req.topic);assert(schema,'No active topic');X.values(schema,req.inputs);const call=(id,values,budget)=>{const t=l.functions.get(id);assert(t,'Unknown function');X.values(t.inputs,values);return X.outputs(t.expressions,t.outputs,values,call,budget)};const budget={left:10000},proposals=[];for(const r of [...l.rules.values()].sort((a,b)=>a.id.localeCompare(b.id))){if(r.topic!==req.topic)continue;if(X.evaluate(r.when,req.inputs,call,budget)){proposals.push({id:hash([req.eventId,canonical(req.context),canonical(req.inputs),l.catalog.catalogHash,r.id]),causeEventId:req.eventId,sourceInputHash:hash(canonical(req.inputs)),ruleId:r.id,topic:r.emits,payload:X.outputs(r.expressions,r.outputs,req.inputs,call,budget),stateWrites:false})}}return {catalogHash:l.catalog.catalogHash,eventId:req.eventId,proposals}}
 return Object.freeze({catalog,inventory,install,activate,disable,execute,dispatch})}
module.exports=Object.freeze({createManager,validatePackage,defaultManager:createManager()});
