'use strict';
// Lazy persistence: packaged SQLite files are immutable. Unmaterialized domains
// use private disposable copies. Only explicit write routes materialize them.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),L=require('./db-layout.cjs'),D=require('./database.cjs');
const routes={
 '/api/chan-nhan/atlas/bind':['main'],'/api/chan-nhan/atlas/add':['main'],
 '/api/chan-nhan/karma/save':['main'],
 '/api/portraits/save':['main'],'/api/assets/awakening':['main'],
 '/api/chan-nhan/save':['npcstore'],
 '/api/assets/economy':['builder'],'/api/assets/save':['builder'],'/api/assets/genesis':['builder'],'/api/assets/action':['builder'],'/api/assets/expire':['builder'],'/api/assets/market':['builder'],
 '/api/character-engine/create':['main'],'/api/character-engine/inherit':['main'],'/api/character-engine/rebirth':['main'],
 '/api/characters/rename':['main'],'/api/drafts/create':['main'],'/api/drafts/save':['main'],'/api/characters/import':['main'],'/api/destiny/seal':['main'],
 '/api/huyen/cancel':['main'],'/api/huyen/claim':['main'],'/api/koan/resolve':['main'],'/api/karma/affinity':['main'],
 '/api/ai/batches/save':['main'],'/api/ai/batches/create':['main'],'/api/ai/providers/save':['settings'],'/api/ai/providers/remove':['settings'],
 '/api/equipment/save':['main','gear'],'/api/equipment/transfer':['main','gear'],'/api/forge/save':['gear'],'/api/forge/reforge':['gear'],'/api/forge/issue':['main','gear'],
 '/api/huyen-editor/save':['builder'],'/api/skill-profiles/save':['builder'],'/api/skill-profiles/publish':['builder'],'/api/content':['builder'],'/api/build':['builder'],
 '/api/effects/save':['effects'],'/api/effects/bind':['effects'],'/api/effects/compile':['builder'],
 '/api/database-manager/asset-import':['assets']
};
function open(root,legacy){
 L.seedInfo();const dir=L.folder(root),marker=path.join(root,'database-layout.json'),ids=Object.keys(L.domains),hash=require('./engine.cjs').engineHash;
 if(!fs.existsSync(dir)&&fs.existsSync(legacy)){require('./project-data.cjs').beforeOpen(legacy);const migrated=L.open(root,legacy);migrated.close();}
 fs.mkdirSync(dir,{recursive:true});const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-runtime-'));let real,closed=false;const paths={},persistent=new Set(),missing=new Set();let prior={};
 try{if(fs.existsSync(marker)){prior=JSON.parse(fs.readFileSync(marker,'utf8'));if(prior.layoutVersion!==L.VERSION||!Array.isArray(prior.savedDomains)||prior.savedDomains.some(s=>!ids.includes(s)))throw Error('DATABASE_LAYOUT_MANIFEST_INVALID');}
 for(const s of ids){const f=L.file(root,s);if(fs.existsSync(f)){paths[s]=f;persistent.add(s);}else{paths[s]=path.join(temp,L.domains[s].file);fs.copyFileSync(path.join(L.seedDir,L.domains[s].file),paths[s],fs.constants.COPYFILE_EXCL);if(s!=='coredefs'&&prior.savedDomains?.includes(s)){missing.add(s);console.warn('TTKM_DATABASE_MISSING_SAVED '+f+' | seed fallback is temporary, restore backup before writing this domain');}}}
 const connect=()=>{const d=L.attach(dir,{overrides:paths});require('./npc-registry.cjs').bind(d);return d;};real=connect();
 const old=real.prepare("SELECT value FROM coredefs.metadata WHERE key='engineHash'").get()?.value;
 if(persistent.size&&(old!==hash||prior.engineHash&&prior.engineHash!==hash)){require('./database-manager.cjs').checkpoint(real,root);}
 real=D.open(real);L.initAll(real);L.check(real);
 const saveMarker=()=>{const f=marker+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(f,JSON.stringify({layoutVersion:L.VERSION,engineHash:hash,savedDomains:[...new Set([...persistent,...missing])]},null,2),{flag:'wx'});fs.renameSync(f,marker);};saveMarker();
 const proxy={prepare:(...a)=>real.prepare(...a),exec:(...a)=>real.exec(...a),close:()=>close()};L.bindSplit(proxy);require('./npc-registry.cjs').bind(proxy);
 function promote(wanted){const list=[...new Set(wanted)].filter(s=>!persistent.has(s));if(!list.length)return;for(const s of list){if(missing.has(s))throw Error('DATABASE_RECOVERY_REQUIRED: '+L.domains[s].file+' | Restore matching backup before saving');if(!ids.includes(s)||s==='coredefs')throw Error('Invalid persistence domain');}const staged=[];try{for(const s of list){const target=L.file(root,s),tmp=target+'.'+crypto.randomUUID()+'.stage';real.prepare('VACUUM '+s+' INTO ?').run(tmp);staged.push({s,tmp,target});}for(const x of staged){if(fs.existsSync(x.target))throw Error('Persistent DB already appeared: '+x.target);fs.renameSync(x.tmp,x.target);x.installed=true;}const prev={...paths};for(const x of staged)paths[x.s]=x.target;let next;try{next=connect();L.check(next);}catch(e){if(next)next.close();Object.assign(paths,prev);throw e;}real.close();real=next;for(const x of staged)persistent.add(x.s);saveMarker();for(const x of staged)console.log('TTKM_DATABASE_SAVE_DOMAIN '+x.target);}catch(e){for(const x of staged){if(fs.existsSync(x.tmp))fs.rmSync(x.tmp,{force:true});if(x.installed&&!persistent.has(x.s))fs.rmSync(x.target,{force:true});}throw e;}}
 function close(){if(closed)return;closed=true;try{real.close();}finally{fs.rmSync(temp,{recursive:true,force:true});}}
 return {db:proxy,promote,prepareWrite:p=>promote(routes[p]||[]),info:()=>({persistent:[...persistent],missing:[...missing],paths:{...paths}}),close};
 }catch(e){if(real)try{real.close();}catch{}fs.rmSync(temp,{recursive:true,force:true});throw e;}
}
module.exports={open,routes};
