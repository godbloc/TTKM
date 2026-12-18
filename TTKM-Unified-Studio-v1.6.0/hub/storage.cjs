'use strict';
// Stable per-user binding, never copies or merges game data. Validation happens before starting services.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const bundle=path.resolve(__dirname,'..'),workspace=path.join(bundle,'workspace-data');
const defaultProfile=path.join(process.platform==='win32'?(process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local')):(process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config')),'TTKM-Unified-Studio','storage.json');
const profile=process.env.TTKM_STORAGE_CONFIG?path.resolve(process.env.TTKM_STORAGE_CONFIG):defaultProfile;
const defaultData=process.platform==='win32'?(process.env.ProgramData||'C:\\ProgramData'):(process.env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share'));
const defaults=()=>({format:'TTKM.StorageBinding',version:1,engine:{mode:'isolated'},platform:{mode:'isolated'}});
const defaultWorld=()=>path.resolve(process.env.TTKM_WORLD_ROOT||(process.env.TTKM_STORAGE_CONFIG?path.join(path.dirname(profile),'world-data'):path.join(defaultData,'TTKM-World')));
const suggested={world:defaultWorld(),engine:path.join(defaultData,'TTKM'),platform:path.join(defaultData,'TTKM-Platform')};
const files={main:'characters.sqlite',coredefs:'engine-core.sqlite',gear:'equipment.sqlite',builder:'builder.sqlite',settings:'settings.sqlite',npcstore:'chan-nhan.sqlite',assets:'assets.sqlite',effects:'effects.sqlite'};
const fail=m=>{throw Error(m)},assert=(b,m)=>{if(!b)fail(m)};
function isDir(f){return fs.existsSync(f)&&fs.statSync(f).isDirectory()}
function isFile(f){return fs.existsSync(f)&&fs.statSync(f).isFile()}
function read(f){return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}
const norm=p=>process.platform==='win32'?path.resolve(p).toLowerCase():path.resolve(p);
function within(a,b){a=norm(a);b=norm(b);return a===b||a.startsWith(b+path.sep)}
function same(a,b){return norm(a)===norm(b)}
function expand(p){p=p.trim().replace(/^"(.*)"$/,'$1');return p.replace(/%([A-Za-z_][A-Za-z0-9_]*)%/g,(m,k)=>process.env[k]||m)}
function existingRoot(p){assert(typeof p==='string'&&path.isAbsolute(p),'Use an absolute data directory, not a database file');assert(isDir(p),'Data directory not found: '+p);const r=fs.realpathSync(p);
 for(const x of ['engine','dds','hub'])assert(!within(r,path.join(bundle,x)),'Do not bind to shipped program/seed files: '+r);
 assert(!within(bundle,r),'Select the data directory, not the Studio folder or its parent');fs.accessSync(r,fs.constants.R_OK|fs.constants.W_OK);return r}
function sqlite(f){assert(isFile(f),'Missing database: '+f);fs.accessSync(f,fs.constants.R_OK|fs.constants.W_OK);const db=new DatabaseSync(f,{readOnly:true});try{const checks=db.prepare('PRAGMA quick_check').all();assert(checks.every(row=>Object.values(row)[0]==='ok'),'SQLite integrity check failed: '+f);const version=db.prepare('PRAGMA user_version').get().user_version;const has=t=>!!db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name=?").get(t);const hash=has('metadata')?db.prepare("SELECT value FROM metadata WHERE key='engineHash'").get()?.value:null;const characters=has('character_drafts')?db.prepare('SELECT count(*) n FROM character_drafts').get().n:null;return {version,hash,characters}}finally{db.close()}}
function validateEngine(r){
 const legacy=path.join(r,'core.sqlite'),split=path.join(r,'databases'),marker=path.join(r,'database-layout.json');
 assert(!isFile(path.join(r,'data','core.sqlite'))||isFile(legacy)||isDir(split),'Select the inner data directory (data/core.sqlite found)');
 const E=require('../engine/app/core/engine.cjs'),supported=new Set([E.engineHash,E.previousHash,...E.priorHashes]);
 function known(h){assert(typeof h==='string'&&supported.has(h),'Unknown/newer Engine database hash; do not downgrade. Use a matching Engine or restore/review a copy.')}
 if(isDir(split)){
  const present=Object.keys(files).filter(k=>isFile(path.join(split,files[k])));
  const mark=isFile(marker)?read(marker):null;if(mark){assert(mark.layoutVersion===1&&Array.isArray(mark.savedDomains)&&mark.savedDomains.every(k=>Object.hasOwn(files,k)),'Unsupported database layout');known(mark.engineHash);for(const k of mark.savedDomains)assert(present.includes(k),'Saved domain missing: '+files[k]+'; restore matching backup first')}
  if(!present.length){assert(mark&&mark.savedDomains.length===0&&!isFile(legacy)&&fs.readdirSync(split).length===0,'Empty split database without a valid seed-only marker; restore from backup');return {layout:'split-seed-only',characters:null,domains:[],engineHash:mark.engineHash}}
  assert(mark||present.includes('coredefs'),'Cannot establish compatibility of this split database without database-layout.json or engine-core.sqlite');
  const checked={};for(const k of present){const x=sqlite(path.join(split,files[k]));assert(x.version===1,'Unsupported database schema: '+files[k]);checked[k]=x}if(checked.coredefs)known(checked.coredefs.hash);
  assert(!isFile(legacy)||present.includes('main'),'Legacy core.sqlite and split data coexist but characters.sqlite is missing. Manual recovery required.');
  // A store can hold only non-character domains under lazy persistence.
  return {layout:'split',characters:checked.main?.characters??null,domains:present,engineHash:mark?.engineHash||checked.coredefs?.hash,legacyAlsoPresent:isFile(legacy)}
 }
 assert(!isFile(marker),'Layout marker exists but databases directory is missing; restore from backup first');
 assert(isFile(legacy),'No core.sqlite or persisted split database found: '+r);
 const x=sqlite(legacy);known(x.hash);assert(x.characters!==null,'Legacy database lacks character_drafts');return {layout:'legacy',characters:x.characters,engineHash:x.hash,domains:['legacy'],migrationMayRun:true}
}
function validatePlatform(r){
 const p=path.join(r,'projects'),f=path.join(r,'settings.json');assert(isDir(p),'Platform existing directory must contain projects/');assert(isFile(f),'Platform settings.json not found');const cfg=read(f);
 assert(cfg.schema===1&&Number.isInteger(cfg.port)&&cfg.port>=1024&&cfg.port<=65535,'Unsupported Platform settings');
 const projects=fs.readdirSync(p,{withFileTypes:true}).filter(x=>x.isDirectory()&&isFile(path.join(p,x.name,'project.json'))).map(x=>x.name);assert(projects.length>0,'No existing projects found; choose isolated mode instead');return {projects,layout:'platform-projects'}
}
function load(){if(!fs.existsSync(profile))return defaults();const v=read(profile);assert(v.format==='TTKM.StorageBinding'&&v.version===1,'Unsupported storage.json format');return v}
function resolveWorld(v=load()){
 const selected=v.world?.root,raw=selected||defaultWorld();
 assert(typeof raw==='string'&&path.isAbsolute(raw),'World data root must be absolute');
 if(selected){assert(v.world.mode==='persistent','Invalid World storage mode');assert(isDir(raw),'Configured World root missing: '+raw);assert(isFile(path.join(raw,'world.sqlite')),'Configured World database missing: '+raw)}
 const r=isDir(raw)?fs.realpathSync(raw):path.resolve(raw);
 assert(!within(r,bundle)&&!within(bundle,r),'World data must be outside the program bundle');
 return {mode:'persistent',root:r,inspection:selected?require('../world-runtime/store.cjs').inspect(r):null}
}
function resolve(v=load()){
 const result={profile,engine:null,platform:null,world:resolveWorld(v)};
 for(const k of ['engine','platform']){const s=v[k];assert(s&&['isolated','existing'].includes(s.mode),'Invalid storage mode: '+k);if(s.mode==='isolated'){result[k]={mode:'isolated',root:path.join(workspace,k),inspection:null};continue}const r=existingRoot(s.root);result[k]={mode:'existing',root:r,inspection:k==='engine'?validateEngine(r):validatePlatform(r)}}
 const a=result.engine.root,b=result.platform.root;assert(!within(a,b)&&!within(b,a),'Engine and Platform data directories must be separate, not nested');for(const r of [a,b])assert(!within(r,result.world.root)&&!within(result.world.root,r),'World data must be separate from Engine and Platform');
 return result
}
const sessionLocks=require('./session-lock.cjs');
function lockProfile(options={}){fs.mkdirSync(path.dirname(profile),{recursive:true});return sessionLocks.acquire(profile+'.lock',{...options,kind:'profile'})}
function lockExisting(binding,held=[],options={}){
 const locks=[],added=[];try{for(const k of ['engine','platform','world']){if(!binding[k])continue;if(binding[k].mode==='isolated'||k==='world')fs.mkdirSync(binding[k].root,{recursive:true});const f=path.join(binding[k].root,'.ttkm-unified-storage.lock');let l=held.find(x=>same(x.f,f));if(!l){l=sessionLocks.acquire(f,{...options,kind:'root'});added.push(l)}locks.push(l)}return locks}catch(e){added.reverse().forEach(sessionLocks.release);throw e}
}
const release=sessionLocks.release;
function save(v){const b=resolve(v),out={format:'TTKM.StorageBinding',version:1,engine:{mode:b.engine.mode,...(b.engine.mode==='existing'?{root:b.engine.root}:{})},platform:{mode:b.platform.mode,...(b.platform.mode==='existing'?{root:b.platform.root}:{})},...(fs.existsSync(path.join(b.world.root,'world.sqlite'))?{world:{mode:'persistent',root:b.world.root}}:{})};const t=profile+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(t,JSON.stringify(out,null,2)+'\n',{flag:'wx'});fs.renameSync(t,profile)}finally{fs.rmSync(t,{force:true})}return b}
module.exports={profile,suggested,defaults,load,resolve,resolveWorld,save,expand,lockProfile,lockExisting,release,same,within,checkPlatform:validatePlatform,checkEngine:validateEngine,existingRoot};
