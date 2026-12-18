'use strict';
// Run with path to extracted Phase 2.2 package: never uses real ProgramData.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events');
const old=path.resolve(process.argv[2]||'__missing__');
A.ok(fs.existsSync(path.join(old,'app/core/db-runtime.cjs')),'Provide extracted Phase 2.2 folder');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-upgrade-')),legacy=path.join(root,'TTKM'),settings=path.join(root,'TTKM-SDK');
let manager,base;
const env={...process.env,ProgramData:root,TTKM_OPEN_BROWSER:'0'};
delete env.TTKM_DB;delete env.TTKM_DATA_ROOT;delete env.TTKM_SDK_SETTINGS;
async function req(route,body){const res=await fetch(base+route,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify(body)});const json=await res.json();A.ok(res.ok,JSON.stringify(json));return json;}
async function wait(state){for(let i=0;i<150;i++){const s=await req('/status');if(s.state===state)return s;if(s.state==='error')throw Error(JSON.stringify(s));await new Promise(r=>setTimeout(r,100));}throw Error('Timeout '+state);}
async function stop(){if(!manager||manager.exitCode!==null)return;const done=once(manager,'exit');if(base){try{await req('/stop',{})}catch{}}manager.kill();await done;}
(async()=>{try{
 fs.mkdirSync(legacy);fs.mkdirSync(settings);
 const src=`const fs=require('node:fs'),p=require('node:path'),root=process.argv[1];for(const n of ['backups','assets','builds','trial-pools','logs'])fs.mkdirSync(p.join(root,n));const R=require('./app/core/db-runtime.cjs'),C=require('./app/core/character-engine.cjs'),F=require('./app/core/forge.cjs');let x=R.open(root,p.join(root,'core.sqlite'));x.prepareWrite('/api/character-engine/create');const record=C.saveQuick(x.db,{name:'Phase 2.2 existing',birthDate:'2000-01-01',gender:'nam'},{rank:'E',seed:27});x.prepareWrite('/api/forge/save');const f=F.preview({name:'Phase 2.2 Sword',typeId:1,count:1});F.save(x.db,f.id);x.close();console.log('FIXTURE '+record.state.identity.id);`;
 const made=spawnSync(process.execPath,['-e',src,legacy],{cwd:old,env,encoding:'utf8'});
 A.equal(made.status,0,made.stdout+'\n'+made.stderr);const id=made.stdout.match(/FIXTURE (\S+)/)[1];
 const listener=net.createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r));
 const cfg={schema:2,server:{host:'127.0.0.1',port},storage:{mode:'existing',root:legacy}};
 fs.writeFileSync(path.join(settings,'settings.json'),JSON.stringify(cfg));
 manager=spawn(process.execPath,['start-sdk.cjs'],{cwd:path.resolve(__dirname,'../..'),env,stdio:['ignore','pipe','pipe']});
 base=await new Promise((resolve,reject)=>{let b='';const timer=setTimeout(()=>reject(Error('Manager startup '+b)),15000);manager.stdout.on('data',d=>{b+=d;const m=b.match(/SDK_CONFIG (http:\/\/127\.0\.0\.1:\d+)\//);if(m){clearTimeout(timer);resolve(m[1]);}});manager.stderr.on('data',d=>b+=d);manager.once('exit',c=>{clearTimeout(timer);reject(Error('Manager exit '+c+' '+b));});});
 A.deepEqual((await req('/status')).settings,cfg);await req('/start',{});const running=await wait('running');A.equal(running.activePort,port);A.equal(running.dataPath,legacy);
 const game='http://127.0.0.1:'+port;
 const drafts=await (await fetch(game+'/api/drafts')).json();A.ok(drafts.some(d=>d.state.identity.id===id&&d.state.identity.name==='Phase 2.2 existing'));
 const stock=await (await fetch(game+'/api/forge/stock')).json();A.equal(stock.length,1);
 const before=JSON.stringify(drafts);
 const reg=(await (await fetch(game+'/api/v1/registry')).json()).data;A.equal(reg.functionCount,30);
 const q={functionId:'ttkm.character.snapshot',functionVersion:1,catalogHash:reg.catalogHash,context:{now:'0620-01-01T00:00:00.000Z',seed:1},inputs:{state:drafts.find(d=>d.state.identity.id===id).state},select:['stats']};
 const reply=await fetch(game+'/api/v1/execute',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});const result=await reply.json();A.ok(reply.ok,JSON.stringify(result));A.ok(result.data.outputs.stats.HP>0);
 A.equal(JSON.stringify(await (await fetch(game+'/api/drafts')).json()),before);
 const health=await (await fetch(game+'/health')).json();A.equal(health.engineHash,require('../../packages/engine').manifest.legacyEngineHash);
 A.ok(!fs.existsSync(path.join(settings,'data')));await req('/stop',{});await wait('stopped');A.deepEqual(JSON.parse(fs.readFileSync(path.join(settings,'settings.json'))),cfg);
 console.log('PASS: Phase 2.2 saved character + forge stock opened in Phase 3, existing ProgramData and port retained');
 }finally{await stop();fs.rmSync(root,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1});
