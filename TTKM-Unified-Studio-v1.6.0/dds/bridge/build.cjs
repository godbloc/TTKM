'use strict';
// DDS build tooling only. No Engine implementations are copied into the knowledge repository.
const fs=require('node:fs'),p=require('node:path'),{createHash,randomUUID}=require('node:crypto'),{spawnSync}=require('node:child_process');
const base=p.resolve(__dirname,'..'),data=p.join(base,'bridge-data'),snapshots=p.join(data,'snapshots');
const hash=b=>createHash('sha256').update(b).digest('hex'), json=o=>JSON.stringify(o,null,2)+'\n';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,b)=>{fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
function atomic(f,o){let temp=f+'.'+randomUUID()+'.tmp';write(temp,json(o));try{fs.renameSync(temp,f)}finally{if(fs.existsSync(temp))fs.unlinkSync(temp)}}
function assertion(cond,msg){if(!cond)throw Error(msg)}
const segment=s=>typeof s==='string'&&/^[A-Za-z0-9_-]+$/.test(s)&&!['__proto__','constructor','prototype'].includes(s);
const idOK=s=>typeof s==='string'&&/^[A-Za-z0-9_.-]+$/.test(s)&&!s.split('.').some(x=>['__proto__','constructor','prototype'].includes(x));
const digestOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
function safe(root,rel){assertion(typeof rel==='string'&&!rel.includes('\\')&&!p.isAbsolute(rel)&&!rel.includes(':')&&!rel.split('/').includes('..'),'Unsafe path '+rel);const f=p.resolve(root,rel);assertion(f.startsWith(p.resolve(root)+p.sep),'Path outside DDS '+rel);return f}
function walkValue(o,fn){if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){assertion(!['__proto__','constructor','prototype'].includes(k),'Unsafe JSON key '+k);fn(k,v);walkValue(v,fn)}}
function validateCatalog(c){
 assertion(c?.format==='TTKM.sdk.registry'&&c.contractVersion==='1.0.0','Unsupported catalog format/contract version; use an adapter for new contracts');
 assertion(Array.isArray(c.nodes)&&c.$defs&&typeof c.$defs==='object'&&!Array.isArray(c.$defs),'Missing nodes/$defs');
 assertion(c.functionCount===c.nodes.length&&c.nodes.length>0,'Function count mismatch');
 for(let k of ['engineVersion','sdkVersion'])assertion(typeof c[k]==='string'&&c[k].length>0,'Missing '+k);
 assertion(digestOK(c.engineHash)&&digestOK(c.catalogHash),'Invalid engine/catalog hash');
 const {catalogHash,...payload}=c;assertion(hash(JSON.stringify(payload))===catalogHash,'Catalog hash does not match SDK canonical JSON payload');
 const ids=new Set(),names=new Set(Object.keys(c.$defs)),fileKeys=new Set();
 for(const k of names){assertion(segment(k),'Invalid type name '+k);assertion(!fileKeys.has(k.toLowerCase()),'Case collision '+k);fileKeys.add(k.toLowerCase());ids.add('ttkm.type.'+k)}
 for(const n of c.nodes){
   assertion(idOK(n.id)&&!ids.has(n.id),'Duplicate/invalid function ID '+n.id);ids.add(n.id);
   assertion(segment(n.category)&&Number.isInteger(n.version)&&n.version>=1,'Invalid category/version '+n.id);
   assertion(Array.isArray(n.inputs)&&Array.isArray(n.outputs)&&n.inputSchema&&n.outputSchema&&n.execution&&n.context,'Incomplete descriptor '+n.id);
   for(const ports of [n.inputs,n.outputs]){let seen=new Set();for(let port of ports){assertion(typeof port.id==='string'&&!seen.has(port.id)&&typeof port.typeId==='string'&&port.schema&&(typeof port.required==='boolean'),'Invalid port '+n.id);seen.add(port.id)}}
   // These exports are public declaration objects, not runtime implementations.
   assertion(typeof n.title==='string'&&typeof n.description==='string','Missing title/description '+n.id);
 }
 walkValue(c,(k,v)=>{if(k==='$ref'){assertion(typeof v==='string'&&v.startsWith('#/$defs/')&&names.has(v.slice(8)),'Unsupported/missing schema reference '+v)}});
 return c;
}
function sourceTree(root){
 const h=createHash('sha256');const files=[];
 function visit(rel){const f=safe(root,rel),s=fs.lstatSync(f);assertion(!s.isSymbolicLink(),'Symlink not supported in monitored source '+rel);if(s.isDirectory()){for(let n of fs.readdirSync(f).sort()){if(['node_modules','.git','coverage','dist','build'].includes(n))continue;visit(rel+'/'+n)}}else if(s.isFile())files.push(rel)}
 for(let rel of ['packages/engine','packages/sdk'])visit(rel);
 for(let rel of files){h.update(JSON.stringify([rel,hash(fs.readFileSync(safe(root,rel)))]));h.update('\n')}
 return h.digest('hex');
}
function sourceSignature(root){const result=[];function visit(rel){const f=safe(root,rel),s=fs.lstatSync(f);if(s.isSymbolicLink())throw Error('Symlink in watched source');if(s.isDirectory()){for(const n of fs.readdirSync(f).sort())if(!['node_modules','.git','coverage','dist','build'].includes(n))visit(rel+'/'+n)}else if(s.isFile())result.push([rel,s.size,s.mtimeMs])}for(const rel of ['packages/engine','packages/sdk',...(fs.existsSync(p.join(root,'packages','world'))?['packages/world','packages/platform']:[]),...(fs.existsSync(p.join(root,'plugins'))?['plugins']:[])])visit(rel);return hash(JSON.stringify(result))}
function catalogFromEngine(engine){
 const exportScript=p.join(engine,'architecture','phase3','export-catalog.cjs');assertion(fs.existsSync(exportScript),'Missing Phase 3 export-catalog.cjs. Export via your SDK and use --catalog instead.');
 const sourceHash=sourceTree(engine),tmp=p.join(data,'export-'+randomUUID()+'.json');fs.mkdirSync(data,{recursive:true});
 try{const result=spawnSync(process.execPath,[exportScript,tmp],{cwd:engine,encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});assertion(result.status===0,'SDK export failed: '+String(result.error||result.stderr||result.status).slice(0,1000));const c=read(tmp);assertion(sourceTree(engine)===sourceHash,'Engine/SDK changed during export; retry after build is stable');return {catalog:c,sourceHash}}finally{fs.rmSync(tmp,{force:true})}
}
// Separate extension declaration catalog. Preserve native SDK contract/hash.
function extensionFromEngine(engine){
 const script=p.join(engine,'plugins','export-catalog.cjs');if(!fs.existsSync(script))return null;
 const tmp=p.join(data,'extension-'+randomUUID()+'.json');try{
  const r=spawnSync(process.execPath,[script,tmp],{cwd:engine,encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});
  assertion(r.status===0,'Extension registry export failed: '+String(r.error||r.stderr).slice(0,1000));const v=read(tmp),{catalogHash,...payload}=v;
  assertion(v.format==='TTKM.ExtensionCatalog'&&v.extensionApi==='1.0.0'&&digestOK(catalogHash)&&hash(JSON.stringify(payload))===catalogHash&&Array.isArray(v.packages)&&Array.isArray(v.functions)&&Array.isArray(v.rules),'Invalid extension catalog');
  walkValue(v,(k)=>assertion(!['expressions','when','implementation','sourceCode'].includes(k),'Extension export contains implementation'));
  return v;
 }finally{fs.rmSync(tmp,{force:true})}
}
function worldFromEngine(engine,c,ext){
 const script=p.join(engine,'packages','world','export-catalog.cjs');if(!fs.existsSync(script))return null;
 const tmp=p.join(data,'world-'+randomUUID()+'.json');try{
  const r=spawnSync(process.execPath,[script,tmp],{cwd:engine,encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});
  assertion(r.status===0,'World catalog export failed: '+String(r.error||r.stderr).slice(0,1000));const v=read(tmp),{catalogHash,...payload}=v;
  const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
  assertion(v.format==='TTKM.WorldNodeCatalog'&&v.graphVersion===1&&digestOK(catalogHash)&&hash(JSON.stringify(canonical(payload)))===catalogHash&&v.nativeCatalogHash===c.catalogHash&&v.extensionCatalogHash===ext?.catalogHash&&Array.isArray(v.nodeKinds),'World catalog invalid or contracts changed during build');
  walkValue(v,k=>assertion(!['expressions','implementation','sourceCode','state','ledger','trace'].includes(k),'Unexpected implementation or runtime content in World Catalog'));
  return v;
 }finally{fs.rmSync(tmp,{force:true})}
}
function emitWorld(stage,world,old){
 if(!world)return;
 const dir='reference/world',parentRel='reference/registry.json',parent=read(safe(stage,parentRel)),r=reg('dds.registry.reference.world','World Event Engine — Runtime contracts');
 parent.children.push({id:r.id,title:r.title,path:'world/registry.json',summary:'World Graph, Event and Node contracts, no runtime state'});write(safe(stage,parentRel),json(parent));
 function entry(id,title,kind,filename,v,refs=[]){const body=json(v),sha256=hash(body),prior=old.entries.get(id);write(safe(stage,dir+'/'+filename),body);r.entries.push({id,title,kind,summary:v.description||title,path:filename,revision:prior?prior.e.revision+(prior.e.sha256===sha256?0:1):1,documentationStatus:'declared',implementationStatus:'implemented',references:refs.map(id=>({id,relation:'requires'})),provenance:'Generated World Runtime public declaration, not runtime logs or source code.',sha256})}
 const {nodeKinds,...meta}=world;entry('dds.world.catalog','World Node Catalog','world.catalog','catalog.json',meta,[]);
 for(const n of nodeKinds){assertion(idOK(n.id),'Invalid world node ID');entry('dds.world.node.'+n.id,n.title,'world.node','node-'+n.id.replaceAll('.','-')+'.json',n,['dds.world.catalog'])}
 write(safe(stage,dir+'/registry.json'),json(r));
}
function emitExtensions(stage,ext,old){
 if(!ext)return null;
 const delta={added:[],changed:[],removed:[],unchanged:[]},seen=new Set();
 const parentRel='reference/registry.json',parent=read(safe(stage,parentRel)),rootRel='reference/extensions/registry.json',rootReg=reg('dds.registry.reference.extensions','Extensions • public contracts');
 parent.children.push({id:rootReg.id,title:rootReg.title,path:'extensions/registry.json',summary:'Active plugin functions and addon event rules'});write(safe(stage,parentRel),json(parent));
 function entry(r,id,title,kind,rel,v,refs=[]){
  const body=json(v),sha256=hash(body),prior=old.entries.get(id);seen.add(id);delta[!prior?'added':prior.e.sha256===sha256?'unchanged':'changed'].push(id);write(safe(stage,rel),body);r.entries.push({id,title,kind,summary:v.description||title,path:p.posix.basename(rel),revision:prior?prior.e.revision+(prior.e.sha256===sha256?0:1):1,documentationStatus:'declared',implementationStatus:'implemented',references:refs.map(id=>({id,relation:'dependency'})),provenance:'Generated active Extension Catalog; declarations only, not approved gameplay or test evidence.',sha256:hash(body)});
 }
 for(const m of ext.packages){
  assertion(idOK(m.id)&&m.id.startsWith('ext.'),'Extension id');const key=m.id.replaceAll('.','_'),dir='reference/extensions/'+key,rr=reg('dds.registry.extension.'+m.id,m.title),pkgId='dds.extension.package.'+m.id;
  rootReg.children.push({id:rr.id,title:rr.title,path:key+'/registry.json',summary:m.description});
  entry(rr,pkgId,m.title,'extension.package',dir+'/package.json',m,m.dependencies.map(d=>'dds.extension.package.'+d.id));
  for(const f of ext.functions.filter(x=>x.packageId===m.id)){assertion(idOK(f.id),'Bad extension function');entry(rr,'dds.extension.function.'+f.id,f.title,'extension.function',dir+'/fn-'+f.id.split('.').at(-1)+'.json',f,[pkgId])}
  for(const f of ext.rules.filter(x=>x.packageId===m.id)){assertion(idOK(f.id),'Bad extension rule');entry(rr,'dds.extension.rule.'+f.id,f.title,'extension.rule',dir+'/rule-'+f.id.split('.').at(-1)+'.json',f,[pkgId])}
  write(safe(stage,dir+'/registry.json'),json(rr));
 }
 entry(rootReg,'dds.extension.catalog','Active Extension Catalog','extension.catalog','reference/extensions/catalog.json',{format:ext.format,extensionApi:ext.extensionApi,catalogHash:ext.catalogHash,engineVersion:ext.engineVersion,sdkVersion:ext.sdkVersion,packageCount:ext.packages.length,functionCount:ext.functions.length,ruleCount:ext.rules.length},ext.packages.map(m=>'dds.extension.package.'+m.id));
 write(safe(stage,rootRel),json(rootReg));
 for(const id of old.entries.keys())if(id.startsWith('dds.extension.')&&!seen.has(id))delta.removed.push(id);return delta;
}
function scanTree(root){
 const regs=new Map(),entries=new Map(),paths=new Set(),allIDs=new Set();
 function scan(rel,expected){
   assertion(!paths.has(rel),'Duplicate file/registry '+rel);paths.add(rel);
   const raw=fs.readFileSync(safe(root,rel));const r=JSON.parse(raw);
   assertion(r.format==='TTKM.dds.registry'&&r.schemaVersion==='2.0.0'&&Array.isArray(r.children)&&Array.isArray(r.entries),'Invalid DDS registry '+rel);
   assertion(idOK(r.id)&&(!expected||r.id===expected)&&!allIDs.has(r.id),'Invalid/duplicate registry ID '+r.id);allIDs.add(r.id);
   const folder=p.posix.dirname(rel)==='.'?'':p.posix.dirname(rel)+'/';
   regs.set(rel,{r,raw});
   for(const e of r.entries){
     assertion(idOK(e.id)&&!allIDs.has(e.id)&&typeof e.path==='string'&&/^[A-Za-z0-9_.-]+\.(json|md)$/.test(e.path)&&Array.isArray(e.references)&&Number.isInteger(e.revision)&&e.revision>0,'Invalid/duplicate entry '+e.id);allIDs.add(e.id);
     const file=folder+e.path;assertion(!paths.has(file),'Duplicate file '+file);paths.add(file);const b=fs.readFileSync(safe(root,file));assertion(hash(b)===e.sha256,'Document hash mismatch '+e.id);
     if(file.endsWith('.json'))JSON.parse(b);
     entries.set(e.id,{e,file,b});
   }
   for(const c of r.children){assertion(typeof c.path==='string'&&/^[A-Za-z0-9_-]+\/registry\.json$/.test(c.path),'Unsafe child '+c.path);scan(folder+c.path,c.id)}
 }
 scan('registry.json');return {regs,entries}
}
function reg(id,title){return {format:'TTKM.dds.registry',schemaVersion:'2.0.0',id,title,summary:'Generated from public SDK Catalog',children:[],entries:[]}}
function rewrite(o,rel,names,refs){if(Array.isArray(o))return o.map(v=>rewrite(v,rel,names,refs));if(!o||typeof o!=='object')return o;return Object.fromEntries(Object.entries(o).map(([k,v])=>{if(k==='$ref'){let n=v.slice(8);assertion(names.has(n),'Missing schema '+n);refs.add('ttkm.type.'+n);return [k,p.posix.relative(p.posix.dirname(rel),'reference/sdk/types/'+n+'.json')]}return [k,rewrite(v,rel,names,refs)]}))}
function previous(){
 const f=p.join(data,'current.json');if(!fs.existsSync(f))return null;
 const c=read(f);assertion(digestOK(c.releaseId),'Invalid live release ID');
 const root=p.join(snapshots,c.releaseId);return {pointer:c,tree:scanTree(root),manifest:read(p.join(root,'manifest.json'))}
}
function build(options){
 fs.mkdirSync(snapshots,{recursive:true});
 const lease=require('./lease.cjs'),lock=p.join(data,'build.lock'),guard=lease.acquire(lock+'.lease.sqlite');lease.cleanLegacy(lock)
 let stage=null;
 try{
   const {catalog:c0,sourceHash}=options.engine?catalogFromEngine(options.engine):{catalog:read(options.catalog),sourceHash:null};
   const c=validateCatalog(c0),baseTree=scanTree(base),baseManifest=read(p.join(base,'manifest.json')),prev=previous(),old=prev?.tree||baseTree,oldManifest=prev?.manifest||baseManifest;
   // Content-addressed release identity. Canonical leaves compare independently; research/base files remain unchanged.
   const baseHash=hash(JSON.stringify([...baseTree.regs].map(([k,v])=>[k,hash(v.raw)]).concat([...baseTree.entries].map(([id,v])=>[id,v.e.sha256]),[['baseManifest',hash(fs.readFileSync(p.join(base,'manifest.json')))]])));
   const ext=options.engine?extensionFromEngine(options.engine):null;
   const extensionCatalogHash=ext?.catalogHash||null;
   const world=options.engine?worldFromEngine(options.engine,c,ext):null,worldCatalogHash=world?.catalogHash||null;
   const releaseId=hash(JSON.stringify({bridgeVersion:'1.2.0',catalog:c.catalogHash,sourceHash,baseHash,extensionCatalogHash,worldCatalogHash}));
   const ptr=p.join(data,'current.json'),statusPath=p.join(data,'status.json'),target=p.join(snapshots,releaseId);
   if(prev?.pointer.releaseId===releaseId){
     atomic(statusPath,{status:'unchanged',releaseId,checkedAt:new Date().toISOString(),message:'Catalog và tài liệu gốc không đổi.'});return {status:'unchanged',releaseId};
   }
   if(fs.existsSync(target)){
     const validated=scanTree(target),m=read(p.join(target,'manifest.json'));assertion(m.releaseId===releaseId&&m.catalogHash===c.catalogHash,'Existing snapshot mismatch');
     validateRefs(validated);
     atomic(ptr,{releaseId,engineVersion:c.engineVersion,sdkVersion:c.sdkVersion,catalogHash:c.catalogHash,sourceHash,extensionCatalogHash,worldCatalogHash});
     atomic(statusPath,{status:'published',releaseId,checkedAt:new Date().toISOString(),message:'Đã chọn lại snapshot đã kiểm tra.'});
     return {status:'published',releaseId,reused:true}
   }
   stage=p.join(data,'.staging-'+randomUUID());fs.mkdirSync(stage,{recursive:true});
   const exclude=rel=>rel.startsWith('reference/sdk/functions/')||rel.startsWith('reference/sdk/types/');
   // Preserve original Markdown / manually authored JSON. Never mutate base.
   for(const [rel,v] of baseTree.regs)if(!exclude(rel))write(safe(stage,rel),v.raw);
   for(const [,v] of baseTree.entries)if(!exclude(v.file))write(safe(stage,v.file),v.b);
   const baseMismatch=c.catalogHash!==baseManifest.catalogHash;
   if(baseMismatch){
     // Original API/Platform/domain references are historical baseline, not automatically revalidated.
     for(const [rel,v] of baseTree.regs)if(!exclude(rel)&&rel.startsWith('reference/')&&rel!=='reference/sdk/registry.json'){
       const r=structuredClone(v.r);
       for(const e of r.entries){e.documentationStatus='review';e.provenance+=' | Historical Phase 4.1 prose; NOT revalidated against active SDK catalog.'}
       write(safe(stage,rel),json(r))
     }
   }
   const fReg=reg('dds.registry.reference.sdk.functions','Function Categories'),tReg=reg('dds.registry.reference.sdk.types','Type Definitions'),groups=new Map(),names=new Set(Object.keys(c.$defs)),current=new Map(),fileKeys=new Set();
   const delta={added:[],changed:[],removed:[],unchanged:[],versionWarnings:[],reviewRequired:[]};
   function emit(id,title,kind,rel,o,summary){
     const refs=new Set(),body=json(rewrite(o,rel,names,refs)),sha256=hash(body),before=old.entries.get(id),same=before?.e.sha256===sha256;
     const low=rel.toLowerCase();assertion(!fileKeys.has(low),'File path collision '+rel);fileKeys.add(low);
     const e={id,title,kind,summary,path:p.posix.basename(rel),revision:before?(same?before.e.revision:before.e.revision+1):1,documentationStatus:'declared',implementationStatus:'implemented',references:[...refs].sort().map(id=>({id,relation:'schema-ref'})),provenance:'Generated from SDK public catalog; active catalog hash in dds.release.live-sdk. Not runtime verified.',sha256};
     current.set(id,{e,rel,body});
     if(!before)delta.added.push(id);else if(same)delta.unchanged.push(id);else {delta.changed.push(id);if(kind==='sdk.function'){const prior=JSON.parse(before.b);if(prior.version===o.version){const contract=x=>JSON.stringify(Object.fromEntries(['inputs','outputs','context','effect','execution','inputSchema','outputSchema'].map(k=>[k,x[k]])));if(contract(prior)!==contract(JSON.parse(body)))delta.versionWarnings.push(id+' changed contract without function version bump; review compatibility.')}}}
     write(safe(stage,rel),body);return e
   }
   for(const [name,o] of Object.entries(c.$defs)){let rel='reference/sdk/types/'+name+'.json';tReg.entries.push(emit('ttkm.type.'+name,name,'sdk.type',rel,o,'JSON Schema: '+name))}
   for(const n of c.nodes){
     if(!groups.has(n.category)){
       const id='dds.registry.reference.sdk.functions.'+n.category,r=reg(id,n.category+' Functions');groups.set(n.category,r);fReg.children.push({id,title:r.title,path:n.category+'/registry.json',summary:r.summary})
     }
     let suffix=n.id.split('.').at(-1);assertion(segment(suffix),'Invalid function suffix '+suffix);
     let rel='reference/sdk/functions/'+n.category+'/fn-'+suffix+'.json';
     groups.get(n.category).entries.push(emit(n.id,n.title,'sdk.function',rel,n,n.description))
   }
   for(const [cat,r] of groups)write(safe(stage,'reference/sdk/functions/'+cat+'/registry.json'),json(r));
   write(safe(stage,'reference/sdk/functions/registry.json'),json(fReg));write(safe(stage,'reference/sdk/types/registry.json'),json(tReg));
   for(const [id,v] of old.entries)if(['sdk.function','sdk.type'].includes(v.e.kind)&&!current.has(id))delta.removed.push(id);
   const changed=new Set([...delta.added,...delta.changed,...delta.removed]);
   let progress=true;
   while(progress){progress=false;for(const [id,v] of old.entries)if(!changed.has(id)&&v.e.references.some(r=>changed.has(r.id))){changed.add(id);progress=true}}
   delta.reviewRequired=[...changed].filter(id=>!delta.added.includes(id)&&!delta.changed.includes(id)&&!delta.removed.includes(id)).sort();
   const manifest={...baseManifest,version:'2.1.0',releaseId,baseline:'Generated SDK public contract; manual docs retain Phase 4.1 provenance',engineVersion:c.engineVersion,sdkVersion:c.sdkVersion,contractVersion:c.contractVersion,engineHash:c.engineHash,catalogHash:c.catalogHash,sourceHash,baseHash,functionCount:c.nodes.length,typeCount:names.size,softwareTests:'not run by bridge',documentationStatus:'declared',baseMismatch,sourceDrift:Boolean(sourceHash&&oldManifest.sourceHash&&sourceHash!==oldManifest.sourceHash&&oldManifest.catalogHash===c.catalogHash)};
   const metadata={releaseId,engineVersion:c.engineVersion,sdkVersion:c.sdkVersion,contractVersion:c.contractVersion,engineHash:c.engineHash,catalogHash:c.catalogHash,sourceHash,baseHash,functionCount:c.nodes.length,typeCount:names.size,sourceDrift:manifest.sourceDrift,baseMismatch,verification:'not run',delta,notes:['Only public SDK contract extracted; no Engine source packaged.','Function version warning is structural comparison, not a complete compatibility verdict.','Manual Reference/API/Platform/Domain requires review when SDK baseline changes.','Research, Decisions, Canon and Specifications unchanged.']};
   const reportBody=json(metadata),reportId='dds.release.live-sdk',previousReport=old.entries.get(reportId);
   const releaseRegistry=read(safe(stage,'releases/registry.json'));releaseRegistry.entries.push({id:reportId,title:'Build Bridge — active SDK release',kind:'release',summary:'Catalog hash, nguồn, thay đổi và phạm vi cần rà soát.',path:'live-sdk.json',revision:previousReport?previousReport.e.revision+1:1,documentationStatus:'declared',implementationStatus:'unknown',references:[],provenance:'Generated automatically by DDS Build Bridge; runtime not tested.',sha256:hash(reportBody)});
   write(safe(stage,'releases/live-sdk.json'),reportBody);write(safe(stage,'releases/registry.json'),json(releaseRegistry));
   manifest.extensionDelta=emitExtensions(stage,ext,old);
   emitWorld(stage,world,old);manifest.worldCatalogHash=worldCatalogHash;manifest.worldNodeCount=world?.nodeKinds.length||0;manifest.bridgeVersion='1.2.0';manifest.extensionCatalogHash=extensionCatalogHash;manifest.extensionPackageCount=ext?.packages.length||0;manifest.extensionFunctionCount=ext?.functions.length||0;manifest.extensionRuleCount=ext?.rules.length||0;
   let result=scanTree(stage);
   validateRefs(result);
   manifest.registryCount=result.regs.size;manifest.documentCount=result.entries.size;
   write(safe(stage,'manifest.json'),json(manifest));
   fs.renameSync(stage,target);stage=null;
   atomic(ptr,{releaseId,engineVersion:c.engineVersion,sdkVersion:c.sdkVersion,catalogHash:c.catalogHash,sourceHash,extensionCatalogHash,worldCatalogHash});
   atomic(statusPath,{status:'published',releaseId,checkedAt:new Date().toISOString(),message:'Đã phát hành snapshot khai báo.',added:delta.added.length,changed:delta.changed.length,removed:delta.removed.length,reviewRequired:delta.reviewRequired.length,versionWarnings:delta.versionWarnings.length,sourceDrift:manifest.sourceDrift});
   return {status:'published',releaseId,delta};
 }catch(e){atomic(p.join(data,'status.json'),{status:'failed',checkedAt:new Date().toISOString(),message:String(e.message).slice(0,3000)});throw e}finally{if(stage)fs.rmSync(stage,{recursive:true,force:true});lease.release(guard)}
}
function validateRefs(tree){
 const missing=[];
 for(const [id,v] of tree.entries)for(const r of v.e.references)if(!tree.entries.has(r.id))missing.push(id+' → '+r.id);
 assertion(!missing.length,'Unresolved document references; last valid publication retained: '+missing.slice(0,12).join('; '));
}
function parse(argv){
 const o={watch:false};for(let i=0;i<argv.length;i++){
   const a=argv[i];if(a==='--watch')o.watch=true;else if(['--engine','--catalog'].includes(a)){assertion(argv[i+1]&&!argv[i+1].startsWith('--'),'Missing '+a+' path');o[a.slice(2)]=p.resolve(argv[++i])}else throw Error('Unknown argument '+a)
 }
 assertion(Boolean(o.engine)!==Boolean(o.catalog),'Use exactly one: --engine <trusted extracted repo> OR --catalog <public SDK JSON>');
 return o
}
function main(){
 const options=parse(process.argv.slice(2)),run=()=>{try{const r=build(options);console.log(JSON.stringify(r));return true}catch(e){console.error(e.message);return false}};
 if(!options.watch){if(!run())process.exitCode=1;return}
 console.log('Watching '+(options.engine?'trusted Engine/SDK source (auto-export)':'public Catalog (post-build)')+'; Ctrl+C to stop.');
 let observed=null,stable=0,applied=null;
 const tick=()=>{try{
   const sig=options.engine?sourceSignature(options.engine):hash(fs.readFileSync(options.catalog));
   if(sig!==observed){observed=sig;stable=0;return}if(++stable<2||sig===applied)return;
   // Debounce: stable for at least two intervals. Failure retried on next change.
   run();applied=sig;
 }catch(e){console.error(e.message)}};
 tick();setInterval(tick,1000);
}
if(require.main===module){try{main()}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={build,validateCatalog,scanTree,sourceTree};
