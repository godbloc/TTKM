'use strict';
// TTKM bundle supervisor. Does not modify Engine/SDK algorithms.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),net=require('node:net'),crypto=require('node:crypto'),{fork,spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),engine=path.join(root,'engine'),dds=path.join(root,'dds'),workspace=path.join(root,'workspace-data');
const configPath=path.join(root,'bundle.config.json');
const cfg=JSON.parse(fs.readFileSync(configPath,'utf8'));
const nodeV=process.versions.node.split('.').map(Number);
if(nodeV[0]<22||(nodeV[0]===22&&nodeV[1]<13))throw Error('Node.js >= 22.13.0 required (node:sqlite).');
if(cfg.format!=='TTKM.UnifiedStudio.Config'||cfg.version!==1)throw Error('Unsupported bundle.config.json');
const ports={...cfg.ports,world:cfg.ports?.world??6991},keys=['hub','sdk','platform','world','dds'];
if(!ports||keys.some(k=>!Number.isInteger(ports[k])||ports[k]<1024||ports[k]>65535)||new Set(keys.map(k=>ports[k])).size!==keys.length)throw Error('Ports must be distinct integers 1024–65535');
if(typeof cfg.autoBuildDocs!=='boolean'||!Number.isInteger(cfg.watchPollMs)||cfg.watchPollMs<500||cfg.watchPollMs>10000||!Number.isInteger(cfg.watchDebounceMs)||cfg.watchDebounceMs<500||cfg.watchDebounceMs>30000)throw Error('Invalid watch settings');
const href=k=>'http://127.0.0.1:'+ports[k]+'/',origin=href('hub').slice(0,-1);
const storage=require('./storage.cjs'),portable=require('./portable-data.cjs'),locks=require('./session-lock.cjs'),repositories=require('./backup-repository.cjs');
const {pipeline}=require('node:stream/promises');
const runtimeLease=require('./runtime-lease.cjs'),osLease=require('../dds/bridge/lease.cjs');
const lockOptions=()=>({});
const publisher=require('../publisher/manager.cjs').manager(path.join(path.dirname(storage.profile),'publisher'));
const publisherDocs=require('../publisher/declarations.cjs'),moduleZip=require('../publisher/zip.cjs');let publisherError=null;
function syncPublisher(){try{publisherDocs.publish(publisher,dds);publisherError=null}catch(e){publisherError=e.message;console.warn('TTKM_PUBLISHER_DDS '+e.message)}}
let binding=null,sdkRoot=null,platformRoot=null,worldRoot=null,profileLock=null,storageLocks=[],storageError=null,storageTask=null,storagePromise=null;
const pluginRoot=path.join(engine,'plugins');
const repository=repositories.createManager({forbidden:()=>[root,sdkRoot,platformRoot,worldRoot,publisher.root]});
const clearObserved=()=>{for(const n of ['sdk','platform']){const s=services[n];s.observedRoot=null;s.catalogHash=null;s.extensionCatalogHash=null;s.worldCatalogHash=null;s.characters=null}};
const runRoot=path.join(workspace,'run'),logsRoot=path.join(workspace,'logs'),sdkSettings=path.join(runRoot,'sdk-settings.json');
const services={world:{label:'World Runtime Service',state:'stopped',url:href('world'),child:null,logs:[],catalogHash:null,signature:null},sdk:{label:'Engine / SDK',state:'stopped',url:href('sdk'),child:null,logs:[],catalogHash:null,extensionCatalogHash:null,extensionError:null,signature:null},platform:{label:'Game Platform',state:'stopped',url:href('platform'),child:null,logs:[],catalogHash:null,signature:null},dds:{label:'DDS Viewer',state:'stopped',url:href('dds'),child:null,logs:[]},bridge:{label:'DDS Build Bridge',state:'idle',child:null,logs:[],lastResult:null}};
let server,watchTimer,healthTimer,shutting=false,ready=false,runtimeBusy=false,bridgeTask=null,sessionLock=null,healthBusy=false,autoBuild=cfg.autoBuildDocs;
let observedSource=null,observedPlatform=null,pendingAt=0,lastAttempt=null,lastWatchError=null;
const token=crypto.randomBytes(24).toString('hex'),worldSecret=crypto.randomBytes(32).toString('hex'),startedAt=new Date().toISOString();
const sessionFile=path.join(runRoot,'bundle.lock'), registryLeaseFile=path.join(runRoot,'registry-writer.lease.sqlite');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function assert(ok,msg){if(!ok)throw Error(msg)}
function atomic(file,o){const tmp=file+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(tmp,JSON.stringify(o,null,2)+'\n');try{fs.renameSync(tmp,file)}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}}
function readJSON(f){try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}}
function log(name,msg){const s=services[name],line=String(msg).trim();if(!line)return;const parts=line.split(/\r?\n/);for(const ln of parts){const text=new Date().toISOString().slice(11,19)+' '+ln;s.logs.push(text.slice(0,1500));if(s.logs.length>60)s.logs.shift();try{fs.appendFileSync(path.join(logsRoot,name+'.log'),text+'\n')}catch{};console.log('['+name+'] '+ln.slice(0,300))}}
function contentStamp(dirs,normalize=(rel,digest)=>digest){const h=crypto.createHash('sha256');function visit(f,rel){const st=fs.lstatSync(f);if(st.isSymbolicLink())throw Error('Symlink not supported: '+rel);if(st.isDirectory()){for(const n of fs.readdirSync(f).sort())if(!['node_modules','.git','coverage','dist','build'].includes(n))visit(path.join(f,n),rel+'/'+n)}else if(st.isFile()){h.update(JSON.stringify([rel,normalize(rel,sha(fs.readFileSync(f)))]));h.update('\n')}}for(const d of dirs)visit(path.join(engine,d),d);return h.digest('hex')}
function engineStamp(){return contentStamp(['packages/engine','packages/sdk','app','conf/web.json'])}
function platformStamp(){return contentStamp(['packages/engine','packages/sdk','packages/platform','packages/world'])}
function bridgeStamp(){const code=contentStamp(['packages/engine','packages/sdk','packages/world','packages/platform','plugins']);const mod=path.join(dds,'modules','registry.json');return sha(code+(fs.existsSync(mod)?sha(fs.readFileSync(mod)):''))}
function latestDocs(){const pointer=readJSON(path.join(dds,'bridge-data','current.json'));const status=readJSON(path.join(dds,'bridge-data','status.json'));const valid=pointer&&typeof pointer.releaseId==='string'&&/^[a-f0-9]{64}$/.test(pointer.releaseId);const manifest=valid?readJSON(path.join(dds,'bridge-data','snapshots',pointer.releaseId,'manifest.json')):null;return {pointer:valid?pointer:null,status,manifest}}
function currentState(){
 const d=latestDocs();
 const sourceHash=d.pointer?.sourceHash||null;
 const loaded=[services.sdk.catalogHash,services.platform.catalogHash].filter(Boolean);
 const catalogMatch=loaded.length===2&&d.pointer?.catalogHash?loaded.every(h=>h===d.pointer.catalogHash):null;
 return {version:'1.6.0',bundleRoot:root,worldBinding:{root:worldRoot,client:href('world')+'client.html',state:services.world.state},publisher:{root:publisher.root,error:publisherError},storageAdmin:{repository:repository.describe(),profile:storage.profile,selection:readJSON(storage.profile)||storage.defaults(),suggested:storage.suggested,error:storageError,task:storageTask},storageBinding:binding?{profile:binding.profile,engine:{mode:binding.engine.mode,root:sdkRoot,characters:services.sdk.characters??null,observedRoot:services.sdk.observedRoot||null},platform:{mode:binding.platform.mode,root:platformRoot,observedRoot:services.platform.observedRoot||null}}:null,worldCatalogMatch:services.platform.worldCatalogHash&&d.pointer?.worldCatalogHash?services.platform.worldCatalogHash===d.pointer.worldCatalogHash:null,extensionCatalogMatch:services.sdk.extensionCatalogHash&&d.pointer?.extensionCatalogHash?services.sdk.extensionCatalogHash===d.pointer.extensionCatalogHash:null,baseline:'Architecture Phase 4.1',startedAt,ready,shutting,runtimeBusy,autoBuild,token,ports,dataPaths:{engine:sdkRoot,platform:platformRoot,worlds:worldRoot,worldDesigns:platformRoot?path.join(platformRoot,'projects','<project>','worlds'):null,docs:'dds/bridge-data',logs:'workspace-data/logs'},services:Object.fromEntries(Object.entries(services).map(([k,s])=>[k,{label:s.label,state:s.state,url:s.url||null,pid:s.child?.pid||null,catalogHash:s.catalogHash||null,extensionCatalogHash:s.extensionCatalogHash||null,extensionError:s.extensionError||null,worldCatalogHash:s.worldCatalogHash||null,worldError:s.worldError||null,lastResult:s.lastResult||null,logs:s.logs.slice(-12)}])),docs:d,sourceHash,catalogMatch,restartRequired:Boolean((services.sdk.signature&&observedSource&&services.sdk.signature!==observedSource)||(services.platform.signature&&observedPlatform&&services.platform.signature!==observedPlatform))};
}
function checkPort(port){return new Promise((resolve,reject)=>{let s=net.createServer();s.once('error',e=>reject(Error('Port '+port+' is unavailable: '+e.message)));s.listen(port,'127.0.0.1',()=>s.close(resolve))})}
function acquireLock(){for(const d of [workspace,runRoot,logsRoot])fs.mkdirSync(d,{recursive:true});sessionLock=locks.acquire(sessionFile,{...lockOptions(),kind:'bundle',metadata:{startedAt,port:ports.hub}})}
function releaseLock(){locks.release(sessionLock);sessionLock=null}
function childEnv(extra={}){const env={...process.env,TTKM_OPEN_BROWSER:'0'};for(const k of Object.keys(env))if(k.startsWith('TTKM_CHILD_'))delete env[k];delete env.TTKM_DB;delete env.TTKM_PUBLISHER_ROOT;delete env.TTKM_WORLD_URL;delete env.TTKM_WORLD_SECRET;return {...env,...extra}}
function spawnService(name,script,args,env,cwd,signature,ipcNative=false){
 const s=services[name];assert(!s.child,'Service already running: '+name);s.state='starting';s.signature=signature||null;s.catalogHash=null;
 const c=fork(script,args,{cwd,env,execArgv:[...(env.TTKM_CHILD_WRITER_ROOT?['--require',path.join(__dirname,'runtime-lease.cjs')]:[]),...(ipcNative?[]:['--require',path.join(__dirname,'child-lifecycle.cjs')])],stdio:['ignore','pipe','pipe','ipc'],windowsHide:true});
 s.child=c;
 c.stdout.on('data',b=>log(name,b));c.stderr.on('data',b=>log(name,b));
 c.on('error',e=>{log(name,e.message);s.state='error'});
 c.on('exit',(code,signal)=>{if(s.child===c){s.child=null;s.catalogHash=null;s.signature=null;s.state=s.state==='stopping'||shutting?'stopped':'error';log(name,'Service exit '+(code??signal))}});
 return c
}
async function jsonAt(url,timeout=1800){const r=await fetch(url,{signal:AbortSignal.timeout(timeout),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function checkService(name){
 const s=services[name];if(!s.child||s.state==='stopping')return false;
 const child=s.child;
 try{
  if(name==='sdk'){const v=await jsonAt(s.url+'api/v1/node-catalog');assert(v.ok&&v.data.format==='TTKM.sdk.registry'&&v.data.catalogHash,'SDK registry unexpected');if(s.child!==child)return false;s.catalogHash=v.data.catalogHash;const ds=await jsonAt(s.url+'api/project-data');assert(ds?.root&&storage.same(ds.root,sdkRoot),'SDK data root mismatch');s.observedRoot=ds.root;s.characters=ds.characters;try{const ext=await jsonAt(s.url+'api/v1/extensions/catalog');s.extensionCatalogHash=ext.ok?ext.data.catalogHash:null;s.extensionError=null}catch(e){s.extensionCatalogHash=null;s.extensionError=e.message}}
  else if(name==='world'){const v=await jsonAt(s.url+'health');assert(v.ok&&v.data.service==='TTKM.WorldRuntimeService'&&storage.same(v.data.root,worldRoot),'World Runtime root mismatch');s.observedRoot=v.data.root}
  else if(name==='platform'){const v=await jsonAt(s.url+'api/platform/info');assert(v.ok&&v.data.catalogHash,'Platform info unexpected');if(s.child!==child)return false;s.catalogHash=v.data.catalogHash;assert(v.data.storageRoot&&storage.same(v.data.storageRoot,platformRoot),'Platform data root mismatch');s.observedRoot=v.data.storageRoot;try{const w=await jsonAt(s.url+'api/world/info');s.worldCatalogHash=w.ok?w.data.catalogHash:null;s.worldError=null}catch(e){s.worldCatalogHash=null;s.worldError=e.message}}
  else{const v=await jsonAt(s.url+'manifest.json');assert(v.format==='TTKM.dds.release','DDS manifest unexpected')}
  if(s.child!==child||s.state==='stopping')return false;
  s.state='ready';return true
 }catch{if(s.child===child&&s.state==='ready')s.state='unreachable';return false}
}
async function waitReady(name,ms=45000){const end=Date.now()+ms;while(!shutting&&Date.now()<end){if(!services[name].child||services[name].state==='error')return false;if(await checkService(name))return true;await delay(180)}return false}
function recheckBinding(){const b=storage.resolve();assert(storage.same(b.world.root,worldRoot)&&storage.same(b.engine.root,sdkRoot)&&storage.same(b.platform.root,platformRoot)&&b.engine.mode===binding.engine.mode&&b.platform.mode===binding.platform.mode,'Storage binding changed. Stop Hub and configure again.');return b}
function startSDK(){recheckBinding();atomic(sdkSettings,{schema:2,server:{host:'127.0.0.1',port:ports.sdk},storage:{mode:binding.engine.mode,root:sdkRoot}});return spawnService('sdk',path.join(engine,'app','server.cjs'),['--no-browser'],childEnv({TTKM_SDK_SETTINGS:sdkSettings,TTKM_DATA_ROOT:sdkRoot,TTKM_CHILD_WRITER_ROOT:sdkRoot,TTKM_CHILD_REGISTRY_LEASE:registryLeaseFile,TTKM_CHILD_PLUGIN_ROOT:pluginRoot}),path.join(engine,'app'),engineStamp(),true)}
function startPlatform(){if(binding.platform.mode==='existing')storage.checkPlatform(platformRoot);return spawnService('platform',path.join(engine,'start-platform.cjs'),['--port',String(ports.platform),'--no-browser'],childEnv({TTKM_PLATFORM_ROOT:platformRoot,TTKM_CHILD_WRITER_ROOT:platformRoot,TTKM_CHILD_WORLD:'1',TTKM_PUBLISHER_ROOT:publisher.root,TTKM_WORLD_URL:href('world').slice(0,-1),TTKM_WORLD_SECRET:worldSecret}),engine,platformStamp())}
function startWorld(){assert(worldRoot,'World data not configured');return spawnService('world',path.join(root,'world-runtime','server.cjs'),[],childEnv({TTKM_WORLD_ROOT:worldRoot,TTKM_WORLD_PORT:String(ports.world),TTKM_WORLD_SECRET:worldSecret,TTKM_CHILD_WRITER_ROOT:worldRoot}),root,null)}
function startDDS(){return spawnService('dds',path.join(dds,'viewer','serve.cjs'),[String(ports.dds)],childEnv(),dds)}
async function stopService(name){
 const s=services[name],c=s.child;if(name==='bridge'&&bridgeTask){await bridgeTask;s.state='idle';return}if(!c){s.state=name==='bridge'?'idle':'stopped';return true}
 s.state='stopping';
 let forced=false;await new Promise(resolve=>{
  let done=false,timer;function finish(){if(done)return;done=true;clearTimeout(timer);resolve()}
  c.once('exit',finish);c.once('error',finish);
  // Native SDK handles IPC 'stop' and closes its databases; preload handles others.
  if(c.connected)c.send(name==='sdk'?'stop':'ttkm:stop',e=>{if(e)try{c.kill()}catch{}});
  else try{c.kill()}catch{}
  timer=setTimeout(()=>{forced=true;try{c.kill('SIGKILL')}catch{}},name==='bridge'?65000:12000);
  if(c.exitCode!==null||c.signalCode!==null)finish();
 });
 if(s.child===c)s.child=null;s.state=name==='bridge'?'idle':'stopped';return !forced&&c.exitCode===0;
}
function scheduleBuild(reason='manual'){
 if(shutting||bridgeTask)return false;
 const s=services.bridge;s.state='building';s.lastResult=null;const sig=bridgeStamp();lastAttempt=sig;pendingAt=0;log('bridge','Build requested: '+reason);
 let c=fork(path.join(dds,'bridge','build.cjs'),['--engine',engine],{cwd:dds,env:childEnv(),execArgv:[],stdio:['ignore','pipe','pipe','ipc'],windowsHide:true});s.child=c;
 bridgeTask=new Promise(resolve=>{
  c.stdout.on('data',b=>log('bridge',b));c.stderr.on('data',b=>log('bridge',b));
  c.once('error',e=>log('bridge',e.message));
  c.once('exit',(code,signal)=>{if(s.child===c)s.child=null;s.state=code===0?'ready':shutting?'stopped':'error';s.lastResult={code,signal,at:new Date().toISOString(),reason};bridgeTask=null;resolve(code===0)});
 });
 return true
}
async function watchTick(){
 if(shutting||!ready||runtimeBusy)return;
 try{
  const src=engineStamp(),plat=platformStamp(),doc=bridgeStamp();observedSource=src;observedPlatform=plat;lastWatchError=null;
  // Compare content, not only mtime. Packet is rebuilt only after quiet interval.
  if(doc!==lastAttempt){if(watchTick.lastObserved!==doc){watchTick.lastObserved=doc;pendingAt=Date.now()}else if(autoBuild&&!bridgeTask&&pendingAt&&Date.now()-pendingAt>=cfg.watchDebounceMs)scheduleBuild('Engine/SDK or extension source change')}
  else{pendingAt=0;watchTick.lastObserved=doc}
 }catch(e){if(lastWatchError!==e.message){lastWatchError=e.message;log('bridge','Watch: '+e.message)}}
}
async function healthTick(){if(shutting||healthBusy||runtimeBusy||!ready)return;healthBusy=true;try{await Promise.all(['sdk','platform','world','dds'].map(checkService))}finally{healthBusy=false}}
async function restartRuntime(){
 if(shutting||runtimeBusy||!ready||!binding)return false;
 runtimeBusy=true;
 try{await pauseForStorage();if(shutting)return false;return await resumeBound()}
 catch(e){log('sdk','Restart failed: '+e.message);return false}finally{runtimeBusy=false}
}
// One admin operation at a time. Runtime is stopped before storage inspection/copy.
function activateBinding(v,save){
 const next=storage.resolve(v),locks=storage.lockExisting(next,storageLocks,lockOptions());
 try{
  const checked=save?storage.save(v):storage.resolve(v);
  const old=storageLocks;storageLocks=locks;binding=checked;sdkRoot=checked.engine.root;platformRoot=checked.platform.root;worldRoot=checked.world.root;storageError=null;
  old.filter(l=>!locks.includes(l)).forEach(storage.release);clearObserved();return checked;
 }catch(e){locks.filter(l=>!storageLocks.includes(l)).forEach(storage.release);throw e}
}
async function pauseForStorage(){
 // Prevent copying while health checks or live services may still own handles.
 while(healthBusy)await delay(30);
 const results=await Promise.all([stopService('sdk'),stopService('platform'),stopService('world')]);clearObserved();
 assert(results.every(Boolean),'Runtime did not close cleanly. Inspect logs, restart and stop cleanly before backup/restore.');
}
async function resumeBound(){
 if(!binding||shutting)return false;
 try{
  const deadline=Date.now()+8000;
  while(true){const guards=[];try{await Promise.all([checkPort(ports.sdk),checkPort(ports.platform),...(!services.world.child?[checkPort(ports.world)]:[])]);for(const r of [sdkRoot,platformRoot,...(!services.world.child?[worldRoot]:[])])guards.push(runtimeLease.acquireWriter(r));guards.push(osLease.acquire(registryLeaseFile));break}
   catch(e){if(Date.now()>=deadline)throw e;await delay(250)}finally{guards.reverse().forEach(osLease.release)}}
  if(!services.world.child)startWorld();assert(await waitReady('world'),'World Runtime failed health verification');
  startSDK();startPlatform();
  const results=await Promise.all([waitReady('sdk'),waitReady('platform')]);assert(results.every(Boolean),'Runtime failed health/root verification; inspect service logs');
  storageError=null;return true;
 }catch(e){await Promise.all([stopService('sdk'),stopService('platform')]);clearObserved();storageError=e.message;log('sdk',e.message);return false}
}
function chosen(data){
 const next={format:'TTKM.StorageBinding',version:1,...(worldRoot&&fs.existsSync(path.join(worldRoot,'world.sqlite'))?{world:{mode:'persistent',root:worldRoot}}:{})};
 for(const k of ['engine','platform']){
  const raw=data[k+'Root'];assert(typeof raw==='string'&&raw.trim()&&raw.length<=4096,'Select '+k+' directory');
  next[k]={mode:'existing',root:storage.expand(raw)}
 }return next
}
function fingerprints(){const c=require('../publisher/data-compat.json');return {world:sha(fs.readFileSync(path.join(root,'world-runtime','store.cjs'))+fs.readFileSync(path.join(root,'world-runtime','building-contract.cjs'))),engine:engineStamp(),platform:contentStamp(['packages/engine','packages/sdk','packages/platform','packages/world'],(rel,digest)=>rel===c.path&&digest===c.reviewedAdapterSha256?c.priorDataEquivalentSha256:digest)}}
function browse(data){
 let raw=typeof data.path==='string'?storage.expand(data.path):'';
 if(!raw){if(process.platform==='win32')return {path:'',parent:null,entries:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>c+':'+path.sep).filter(f=>fs.existsSync(f)).map(p=>({name:p,path:p,type:'dir'}))};raw=path.parse(root).root}
 assert(path.isAbsolute(raw)&&raw.length<=4096,'Server directory must be absolute');
 const loc=fs.realpathSync(raw);assert(fs.statSync(loc).isDirectory(),'Not a directory');
 const entries=fs.readdirSync(loc,{withFileTypes:true}).filter(e=>!e.isSymbolicLink()&&(e.isDirectory()||data.files===true&&e.isFile()&&e.name.endsWith('.ttkm.gz'))).sort((a,b)=>(b.isDirectory()-a.isDirectory())||a.name.localeCompare(b.name));
 const par=path.dirname(loc);return {path:loc,parent:storage.same(par,loc)?process.platform==='win32'?'':null:par,entries:entries.slice(0,2000).map(e=>({name:e.name,path:path.join(loc,e.name),type:e.isDirectory()?'dir':'file'})),truncated:entries.length>2000}
}
function beginStorage(kind,data){
 assert(ready&&!shutting&&!runtimeBusy&&!storagePromise,'Admin operation busy');
 assert(data?.confirmed===true,'Confirm saved work, backups and that independent writers are stopped');
 assert(['apply','backup','restore'].includes(kind),'Unknown storage action');
 if(kind==='apply')chosen(data);
 let backupRoot=null,backupName=null,archive=null;
 if(kind==='backup'){assert(binding,'No active data binding; select data first');backupRoot=repository.root();backupName=repositories.label(data.name)}
 if(kind==='restore')archive=repository.locate(data.backupId);
 const task={id:crypto.randomUUID(),kind,state:'running',progress:{phase:'stop'},result:null,error:null};storageTask=task;runtimeBusy=true;
 let committed=false,paused=false,prior=binding,maintenance=[];
 const progress=p=>{task.progress=p};
 storagePromise=(async()=>{
  try{
   await pauseForStorage();paused=true;if(bridgeTask)await bridgeTask;
   if(binding){for(const r of [sdkRoot,platformRoot])maintenance.push(runtimeLease.acquireWriter(r));runtimeLease.cleanWorld(platformRoot)}if(worldRoot)maintenance.push(runtimeLease.acquireWriter(worldRoot));
   maintenance.push(osLease.acquire(registryLeaseFile));runtimeLease.cleanPlugins(pluginRoot);
   if(kind==='apply'){progress({phase:'validate'});const b=activateBinding(chosen(data),true);committed=true;task.result={engine:b.engine,platform:b.platform}}
   else if(kind==='backup'){assert(storage.same(repository.root(),backupRoot),'Kho lưu trữ đã đổi; thử lại');task.result=await portable.create({engine:sdkRoot,platform:platformRoot,plugins:pluginRoot,world:worldRoot,parent:backupRoot,name:backupName,fingerprints:fingerprints(),progress})}
   else{
    const selected=repository.locate(archive.id);assert(storage.same(selected.root,archive.root)&&selected.name===archive.name&&selected.bytes===archive.bytes&&selected.modifiedAt===archive.modifiedAt,'Bản backup đã thay đổi; làm mới danh sách');
    const parent=repository.restoreParent(archive.root);
    const r=await portable.restore({file:archive.file,parent,fingerprints:fingerprints(),progress});
    const v=chosen({engineRoot:r.engine,platformRoot:r.platform});if(r.world)v.world={mode:'persistent',root:r.world};storage.resolve(v);
    progress({phase:'apply'});const plugin=portable.stagePlugins(r.plugins,pluginRoot);
    try{activateBinding(v,true);committed=true}catch(e){plugin.rollback();throw e}
    task.result={...r,previousPlugins:plugin.previous};
   }
   maintenance.splice(0).reverse().forEach(osLease.release);
   progress({phase:'reload'});assert(shutting||await resumeBound(),'Data operation completed, but Runtime did not reload. Check logs and selected path; no fallback.');
   task.state='success';log('sdk','Storage '+kind+' complete: '+JSON.stringify({engineRoot:sdkRoot,platformRoot,backup:task.result?.file||null,restored:task.result?.root||null}));if(kind==='restore'&&!shutting&&!bridgeTask)scheduleBuild('restored plugin registry');
  }catch(e){
   maintenance.splice(0).reverse().forEach(osLease.release);
   task.error=e.message;task.state='error';log('sdk','Storage '+kind+': '+e.message);
   // Pre-commit failure leaves selection unchanged. Restore service only if old binding was valid and shutdown clean.
   if(paused&&!committed&&prior&&!shutting){progress({phase:'reload-old'});await resumeBound()}
   else if(!committed&&!paused)storageError=e.message;
  }finally{maintenance.splice(0).reverse().forEach(osLease.release);runtimeBusy=false;storagePromise=null}
 })();
 return task.id
}
async function readBody(req){
 assert(String(req.headers['content-type']||'').startsWith('application/json'),'JSON required');const parts=[];let n=0;
 for await(const c of req){n+=c.length;assert(n<=32768,'Request too large');parts.push(c)}return JSON.parse(Buffer.concat(parts).toString('utf8'))
}
async function shutdown(reason='stop',code=0){
 if(shutting)return;shutting=true;ready=false;clearInterval(watchTimer);clearInterval(healthTimer);console.log('TTKM stopping: '+reason);
 try{if(storagePromise)await storagePromise.catch(()=>{});await Promise.all(['sdk','platform','world','dds','bridge'].map(stopService))}finally{
 storageLocks.reverse().forEach(storage.release);storageLocks=[];storage.release(profileLock);profileLock=null;releaseLock();if(server){server.close(()=>process.exit(code));server.closeAllConnections?.();setTimeout(()=>process.exit(code),2000).unref()}else process.exit(code)
 }
}
const web=path.join(__dirname,'web'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
async function serve(req,res){
 const reply=(status,v)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(v))};
 const host='127.0.0.1:'+ports.hub;
 if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!==origin))return reply(403,{error:'Local origin required'});
 const u=new URL(req.url,origin),m=req.method;
 if(m==='GET'&&u.pathname==='/api/status')return reply(200,currentState());
 if(m==='GET'&&['/','/app.js','/style.css','/publisher.js'].includes(u.pathname)){
  const f=path.join(web,u.pathname==='/'?'index.html':u.pathname.slice(1));
  res.writeHead(200,{'Content-Type':types[path.extname(f)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});return res.end(fs.readFileSync(f))
 }
 if(m==='GET'&&u.pathname.startsWith('/api/storage/download/')){
  if(req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'Local download only'});
  try{
   const item=repository.redeem(u.pathname.split('/').pop());
   res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':item.bytes,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(item.name).replace(/'/g,'%27'),'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
   await pipeline(fs.createReadStream(item.file),res);return
  }catch(e){if(res.headersSent){res.destroy();return}return reply(404,{error:e.message})}
 }
 if(m==='POST'&&u.pathname.startsWith('/api/modules/')){
  if(req.headers.origin!==origin||req.headers['x-ttkm-session']!==token)return reply(403,{error:'Invalid session/origin'});
  const a=u.pathname.slice('/api/modules/'.length);
  try{
   if(a==='list'){req.resume();return reply(200,{ok:true,data:publisher.list(),warning:publisherError})}
   if(a==='export'){const d=await readBody(req),v=publisher.load(d.id,d.release);res.writeHead(200,{'Content-Type':'application/zip','Content-Length':v.bytes.length,'Cache-Control':'no-store','Content-Disposition':'attachment; filename="'+d.id+'-'+d.release+'.ttkm-module.zip"'});return res.end(v.bytes)}
   assert(ready&&!shutting&&!runtimeBusy&&!storagePromise,'Admin operation busy');
   runtimeBusy=true;let result;
   try{
    storagePromise=(async()=>{
     if(bridgeTask)await bridgeTask;
     if(a==='import'){
      assert(req.headers['content-type']==='application/octet-stream'&&req.headers['x-ttkm-trusted']==='yes','Confirm trusted local frontend package');
      const chunks=[];let n=0;for await(const b of req){n+=b.length;assert(n<=moduleZip.MAX,'Package exceeds 16 MiB');chunks.push(b)}
      return publisher.install(Buffer.concat(chunks))
     }
     const d=await readBody(req);
     if(a==='activate')return publisher.select(d.id,d.release);
     if(a==='disable')return publisher.select(d.id,null);
     if(a==='rollback')return publisher.rollback(d.id);
     if(a==='sync')return publisher.bootstrap(path.join(root,'publisher','builtin'));
     throw Error('Unknown module action');
    })();
    result=await storagePromise;syncPublisher();
   }finally{storagePromise=null;runtimeBusy=false}
   if(!shutting&&!publisherError)scheduleBuild('Publisher declaration update');
   return reply(200,{ok:true,data:publisher.list(),result,warning:publisherError})
  }catch(e){if(!res.destroyed)return reply(400,{error:e.message})}
 }
 if(m==='POST'&&u.pathname.startsWith('/api/storage/')){
  if(req.headers.origin!==origin||req.headers['x-ttkm-session']!==token)return reply(403,{error:'Invalid session/origin'});
  const a=u.pathname.slice('/api/storage/'.length);
  try{
   if(a==='import'){
    assert(ready&&!shutting&&!runtimeBusy&&!storagePromise,'Admin operation busy');
    assert(String(req.headers['content-type']||'')==='application/octet-stream','Chọn tệp backup để import');
    const name=decodeURIComponent(String(req.headers['x-ttkm-backup-name']||'')),len=Number(req.headers['content-length']);
    runtimeBusy=true;
    try{storagePromise=repository.importFile(req,name,len);const item=await storagePromise;return reply(200,{ok:true,data:item})}
    finally{storagePromise=null;runtimeBusy=false}
   }
   const data=await readBody(req);
   if(a==='browse')return reply(200,{ok:true,data:browse(data)});
   if(a==='backups')return reply(200,{ok:true,data:repository.list()});
   if(a==='repository'){assert(ready&&!shutting&&!runtimeBusy,'Admin operation busy');return reply(200,{ok:true,data:repository.set(data.path)})}
   if(a==='download')return reply(200,{ok:true,data:repository.ticket(data.backupId)});
   const id=beginStorage(a,data);return reply(202,{ok:true,id})
  }catch(e){if(!res.destroyed)return reply(400,{error:e.message})}
 }
 if(m==='POST'&&u.pathname.startsWith('/api/action/')){
  if(req.headers.origin!==origin||req.headers['x-ttkm-session']!==token)return reply(403,{error:'Invalid session/origin'});
  const a=u.pathname.slice('/api/action/'.length);req.resume();
  try{
   if(a==='build'){if(ready&&!runtimeBusy&&!bridgeTask)syncPublisher();if(!ready||runtimeBusy||!scheduleBuild('Hub button'))return reply(409,{error:'Bridge busy or not ready'});return reply(202,{ok:true})}
   if(a==='stop-world'||a==='start-world'){if(!ready||runtimeBusy||!worldRoot||shutting)return reply(409,{error:'World unavailable or operation busy'});runtimeBusy=true;try{if(a==='stop-world'){assert(await stopService('world'),'World did not close cleanly')}else if(!services.world.child){await checkPort(ports.world);const l=runtimeLease.acquireWriter(worldRoot);osLease.release(l);startWorld();assert(await waitReady('world'),'World did not start')}return reply(200,{ok:true})}finally{runtimeBusy=false}}
   if(a==='stop-platform'||a==='start-platform'){if(!ready||runtimeBusy||!binding||shutting)return reply(409,{error:'Platform unavailable or operation busy'});runtimeBusy=true;try{if(a==='stop-platform')await stopService('platform');else if(!services.platform.child){assert(services.world.state==='ready','World Runtime not ready');startPlatform();assert(await waitReady('platform'),'Platform did not start')}return reply(200,{ok:true})}finally{runtimeBusy=false}}
   if(a==='restart-runtime'){if(!ready||runtimeBusy||!binding)return reply(409,{error:'Runtime busy or data not configured'});restartRuntime().catch(e=>log('sdk',e.message));return reply(202,{ok:true})}
   if(a==='toggle-watch'){if(runtimeBusy)return reply(409,{error:'Wait for admin/runtime operation'});autoBuild=!autoBuild;return reply(200,{ok:true,autoBuild})}
   if(a==='stop'){if(runtimeBusy)return reply(409,{error:'Wait for admin/runtime operation'});reply(200,{ok:true});setTimeout(()=>shutdown('Hub stop'),100);return}
   return reply(404,{error:'Unknown action'})
  }catch(e){return reply(500,{error:e.message})}
 }
 return reply(404,{error:'Not found'})
}
async function main(){
 // A killed Hub's child processes can take a moment to close. Give them
 // a bounded grace period; genuine port conflicts still block startup.
 const deadline=Date.now()+8000;
 while(true){try{await Promise.all(keys.map(k=>checkPort(ports[k])));break}
 catch(e){if(Date.now()>=deadline)throw e;await delay(250)}}
 acquireLock();profileLock=storage.lockProfile(lockOptions());
 try{publisher.bootstrap(path.join(root,'publisher','builtin'));syncPublisher()}catch(e){publisherError=e.message;console.warn('TTKM_PUBLISHER_REPAIR '+e.message)}
 try{activateBinding(storage.load(),false);console.log('TTKM_DATA_BINDING '+JSON.stringify(binding))}
 catch(e){storageError=e.message;console.error('TTKM_STORAGE_REPAIR '+e.message);try{const w=storage.resolveWorld();storageLocks=storage.lockExisting({world:w},storageLocks,lockOptions());worldRoot=w.root}catch(w){console.error('TTKM_WORLD_REPAIR '+w.message)}}
 server=http.createServer(serve);
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(ports.hub,'127.0.0.1',resolve)});
 console.log('TTKM_HUB_READY '+href('hub'));
 if(cfg.openBrowser&&!process.argv.includes('--no-browser')){try{require('../engine/app/core/browser-launch.cjs').openWorkspace(href('hub'))}catch(e){console.warn(e.message)}}
 observedSource=engineStamp();observedPlatform=platformStamp();startDDS();
 const results=await Promise.all([binding?resumeBound():worldRoot?(async()=>{try{startWorld();return await waitReady('world')}catch(e){console.error(e.message);return false}})():false,waitReady('dds')]);
 if(shutting)return;
 ready=true;console.log('TTKM_SERVICES '+JSON.stringify(results));
 // First boot always validates live public declaration, but identical input is a no-op.
 try{scheduleBuild('startup')}catch(e){services.bridge.state='error';log('bridge',e.message)}
 watchTimer=setInterval(watchTick,cfg.watchPollMs);healthTimer=setInterval(healthTick,3000);
}
for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>shutdown(sig));
main().catch(e=>{console.error('TTKM_BUNDLE_ERROR '+e.message);shutdown('startup failure',1)});
