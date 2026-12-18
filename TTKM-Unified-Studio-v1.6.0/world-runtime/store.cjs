'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite'),W=require('../engine/packages/world'),S=require('../engine/packages/sdk'),B=require('./building-contract.cjs');
const A=(x,m,status=400,code='WORLD_SERVICE')=>{if(!x)throw new W.WorldError(code,m,status)};
const json=JSON.stringify,parse=JSON.parse,sha=x=>crypto.createHash('sha256').update(x).digest('hex'),id=(x)=>{A(W.idOK(x),'Invalid project/world ID');return x};
function inspect(root){
 const f=path.join(root,'world.sqlite');A(fs.existsSync(f),'World database missing: '+f);const db=new DatabaseSync(f,{readOnly:true});try{A(db.prepare('PRAGMA user_version').get().user_version===1,'Unsupported World schema');A(db.prepare('PRAGMA quick_check').get().quick_check==='ok','World DB integrity failed');return {version:1,worlds:db.prepare('SELECT count(*) n FROM worlds').get().n,entities:db.prepare('SELECT count(*) n FROM entities').get().n}}finally{db.close()}
}
function open(root){
 fs.mkdirSync(root,{recursive:true});const f=path.join(root,'world.sqlite'),exists=fs.existsSync(f);const db=new DatabaseSync(f);db.exec('PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON');
 if(exists){A(db.prepare('PRAGMA user_version').get().user_version===1,'Unsupported World DB; do not overwrite')}
 else db.exec(`BEGIN; CREATE TABLE worlds(project TEXT,id TEXT,snapshot TEXT NOT NULL,desired INTEGER NOT NULL DEFAULT 0,rate INTEGER NOT NULL DEFAULT 1000,error TEXT,PRIMARY KEY(project,id));
 CREATE TABLE ledger(seq INTEGER PRIMARY KEY AUTOINCREMENT,project TEXT,id TEXT,event_id TEXT NOT NULL,record TEXT NOT NULL,UNIQUE(project,id,event_id));
 CREATE INDEX ledger_world ON ledger(project,id,seq);
 CREATE TABLE external(project TEXT,id TEXT,event_id TEXT,request TEXT NOT NULL,event TEXT NOT NULL,PRIMARY KEY(project,id,event_id));
 CREATE TABLE definitions(seq INTEGER PRIMARY KEY AUTOINCREMENT,project TEXT,world TEXT,id TEXT,revision TEXT,body TEXT NOT NULL,UNIQUE(project,world,id,revision));
 CREATE INDEX def_idx ON definitions(project,world,id,seq);
 CREATE TABLE entities(project TEXT,world TEXT,id TEXT,type TEXT NOT NULL,definition TEXT,revision TEXT,location TEXT,owner TEXT,body TEXT NOT NULL,PRIMARY KEY(project,world,id));
 CREATE INDEX player_idx ON entities(owner);
 CREATE TABLE packages(project TEXT,world TEXT,revision TEXT,body TEXT NOT NULL,PRIMARY KEY(project,world,revision));
 CREATE TABLE domains(seq INTEGER PRIMARY KEY AUTOINCREMENT,project TEXT,world TEXT,topic TEXT,tick INTEGER,body TEXT NOT NULL);
 CREATE TABLE sessions(owner TEXT PRIMARY KEY); CREATE TABLE entries(owner TEXT,request_id TEXT,request TEXT,project TEXT,world TEXT,entity TEXT,PRIMARY KEY(owner,request_id));
 PRAGMA user_version=1; COMMIT`);
 const active=new Map(),plans=new Map();let closing=false;
 const q=(sql,...args)=>db.prepare(sql).get(...args),all=(sql,...args)=>db.prepare(sql).all(...args),run=(sql,...args)=>db.prepare(sql).run(...args);
 function tx(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
 const key=(p,w)=>p+'/'+w;
 function row(p,w){id(p);id(w);const r=q('SELECT * FROM worlds WHERE project=? AND id=?',p,w);A(r,'World not found',404,'NOT_FOUND');return r}
 function snapshot(r){const s=parse(r.snapshot);A(s.format==='TTKM.WorldRuntime'&&s.revision===W.digest(s.graph)&&s.ledger.length===0,'World snapshot integrity mismatch',409);return s}
 function plan(s){const catalog=W.catalogs(),k=s.revision+':'+catalog.world.catalogHash;let p=plans.get(k);if(!p){p=W.compile(s.graph,catalog);if(plans.size>=32)plans.clear();plans.set(k,p)}return p}
 function domain(p,w,topic,tick,data){run('INSERT INTO domains(project,world,topic,tick,body) VALUES(?,?,?,?,?)',p,w,topic,tick,json(data))}
 function persist(p,w,s){
  A(Buffer.byteLength(json(s))<=W.MAX_BYTES,'Tick snapshot/trace exceeds 16 MiB',409);
  for(const e of s.ledger)run('INSERT INTO ledger(project,id,event_id,record) VALUES(?,?,?,?)',p,w,e.event.id,json(e));
  s.ledger=[];run('UPDATE worlds SET snapshot=? WHERE project=? AND id=?',json(s),p,w);
 }
 function summarize(r,s=snapshot(r)){const last=q('SELECT record FROM ledger WHERE project=? AND id=? ORDER BY seq DESC LIMIT 1',r.project,r.id),e=last?parse(last.record):null;let current=null;try{current=W.catalogs().world.catalogHash}catch{};
 return {project:r.project,id:r.id,name:s.graph.name,revision:s.revision,worldCatalogHash:s.graph.worldCatalogHash,currentCatalogHash:current,catalogDrift:current!==s.graph.worldCatalogHash,tick:s.tick,clock:new Date(Date.parse(s.graph.clock.start)+s.tick*s.graph.clock.tickMs).toISOString(),state:s.state,queueCount:s.queue.length,ledgerCount:q('SELECT count(*) n FROM ledger WHERE project=? AND id=?',r.project,r.id).n,entityCount:q('SELECT count(*) n FROM entities WHERE project=? AND world=?',r.project,r.id).n,lastCommit:s.lastCommit,running:active.has(key(r.project,r.id)),desiredRunning:!!r.desired,intervalMs:r.rate,lastError:r.error,lastEvent:e?{id:e.event.id,topic:e.event.topic,status:e.status}:null}}
 function list(project){if(project!==undefined&&project!==null)id(project);return (project==null?all('SELECT * FROM worlds ORDER BY project,id'):all('SELECT * FROM worlds WHERE project=? ORDER BY id',project)).map(r=>{try{return summarize(r)}catch(e){return {project:r.project,id:r.id,error:e.message}}})}
 function deploy(p,g,rev){id(p);const pl=W.compile(g);A(pl.revision===rev,'Commit revision mismatch',409);return tx(()=>{A(!q('SELECT 1 FROM worlds WHERE project=? AND id=?',p,g.id),'World already deployed; graph migration not supported',409,'WORLD_EXISTS');const s=W.initial(pl);run('INSERT INTO worlds(project,id,snapshot) VALUES(?,?,?)',p,g.id,json(s));domain(p,g.id,'world.deployed',0,{revision:rev});return summarize(row(p,g.id))})}
 function importLegacy(p,s){id(p);A(s&&s.format==='TTKM.WorldRuntime'&&s.version===1&&s.revision===W.digest(s.graph)&&Number.isInteger(s.tick)&&s.tick>=0&&s.tick<=W.MAX_TICK&&Array.isArray(s.ledger)&&Array.isArray(s.queue),'Invalid legacy snapshot');const pl=W.compile(s.graph);W.compile({...s.graph,state:{...s.graph.state,initial:s.state}});A(s.ledger.length<=W.MAX_LEDGER&&s.queue.length<=W.MAX_QUEUE&&Number.isSafeInteger(s.nextSequence)&&s.nextSequence>=1,'Legacy runtime limits');
 return tx(()=>{const w=s.graph.id;A(!q('SELECT 1 FROM worlds WHERE project=? AND id=?',p,w),'World already exists; no overwrite',409);s=structuredClone(s);s.plan=W.publicPlan(pl);run('INSERT INTO worlds(project,id,snapshot) VALUES(?,?,?)',p,w,json({...s,ledger:[]}));for(const e of [...s.queue,...s.ledger.map(x=>x.event)])if(e.origin==='external')run('INSERT INTO external VALUES(?,?,?,?,?)',p,w,e.id,json({eventId:e.id,topic:e.topic,payload:e.payload}),json(e));persist(p,w,s);domain(p,w,'legacy.imported',s.tick,{revision:s.revision});return summarize(row(p,w))})}
 function readRuntime(p,w,offset=0,limit=50){A(Number.isInteger(offset)&&offset>=0&&Number.isInteger(limit)&&limit>=1&&limit<=100,'Invalid pagination');const r=row(p,w),s=snapshot(r),events=all('SELECT record FROM ledger WHERE project=? AND id=? ORDER BY seq DESC LIMIT ? OFFSET ?',p,w,limit,offset).map(x=>parse(x.record));return {summary:summarize(r,s),graph:s.graph,plan:s.plan,queue:s.queue.map(e=>({id:e.id,topic:e.topic,dueTick:e.dueTick,causeEventId:e.causeEventId,origin:e.origin})),events:events.map(e=>({id:e.event.id,topic:e.event.topic,causeEventId:e.event.causeEventId,origin:e.event.origin,tick:e.tick,status:e.status,error:e.error,changes:e.stateChanges.length,emitted:e.emitted.length}))}}
 function event(p,w,e){row(p,w);A(W.eventIdOK(e),'Invalid event ID');const r=q('SELECT record FROM ledger WHERE project=? AND id=? AND event_id=?',p,w,e);A(r,'Event not processed or missing',404);return parse(r.record)}
 function enqueueInside(p,w,s,req){const prior=q('SELECT * FROM external WHERE project=? AND id=? AND event_id=?',p,w,req.eventId);if(prior){A(W.digest(parse(prior.request))===W.digest(req),'Event ID conflict',409);return {duplicate:true,event:parse(prior.event)}}const out=W.enqueue(s,plan(s),req);run('INSERT INTO external VALUES(?,?,?,?,?)',p,w,req.eventId,json(req),json(out.event));return out}
 function enqueue(p,w,req){return tx(()=>{const s=snapshot(row(p,w)),out=enqueueInside(p,w,s,req);persist(p,w,s);return out})}
 function step(p,w,count=1,auto=false){A(Number.isInteger(count)&&count>=1&&count<=20,'Step 1–20 ticks');A(auto||!active.has(key(p,w)),'Pause world first',409);for(let i=0;i<count;i++)tx(()=>{const s=snapshot(row(p,w));W.advanceOne(s,plan(s));persist(p,w,s)});return summarize(row(p,w))}
 function halt(p,w,error){const k=key(p,w);clearInterval(active.get(k));active.delete(k);run('UPDATE worlds SET desired=0,error=? WHERE project=? AND id=?',error,p,w)}
 function arm(p,w,rate){const k=key(p,w);A(!active.has(k)&&active.size<8,'World already running or runner limit',409);plan(snapshot(row(p,w)));active.set(k,setInterval(()=>{if(closing)return;try{step(p,w,1,true)}catch(e){halt(p,w,String(e.message).slice(0,500));console.error('TTKM_WORLD_PAUSED '+k+' '+e.message)}},rate))}
 function start(p,w,rate=1000){A(Number.isInteger(rate)&&rate>=250&&rate<=60000,'Interval 250–60000 ms');arm(p,w,rate);try{run('UPDATE worlds SET desired=1,rate=?,error=NULL WHERE project=? AND id=?',rate,p,w)}catch(e){clearInterval(active.get(key(p,w)));active.delete(key(p,w));throw e}return summarize(row(p,w))}
 function pause(p,w){row(p,w);halt(p,w,null);return summarize(row(p,w))}
 function resume(){for(const r of all('SELECT project,id,rate FROM worlds WHERE desired=1 ORDER BY project,id'))try{arm(r.project,r.id,r.rate)}catch(e){halt(r.project,r.id,String(e.message).slice(0,500))}}
 function build(p,w,b,revision){A(B.validate(b)===revision&&b.project===p&&b.world===w,'Building commit mismatch',409);
 return tx(()=>{const s=snapshot(row(p,w)),prior=q('SELECT 1 FROM packages WHERE project=? AND world=? AND revision=?',p,w,revision);if(prior)return {revision,duplicate:true,added:0};
  const defs=new Map();for(const d of b.definitions){const rev=W.digest(d);run('INSERT OR IGNORE INTO definitions(project,world,id,revision,body) VALUES(?,?,?,?,?)',p,w,d.id,rev,json(d));defs.set(d.id,{d,rev})}
  function def(d){if(defs.has(d))return defs.get(d);const x=q('SELECT revision,body FROM definitions WHERE project=? AND world=? AND id=? ORDER BY seq DESC LIMIT 1',p,w,d);A(x,'Missing definition '+d);return {d:parse(x.body),rev:x.revision}}
  const pending=new Map(b.instances.map(i=>[i.id,{i,...def(i.definitionId)}]));
  function location(l){const seen=new Set();for(let x=l;x;){A(!seen.has(x),'Location cycle');seen.add(x);const v=pending.get(x),old=q('SELECT type,location FROM entities WHERE project=? AND world=? AND id=?',p,w,x);A(v?.d.type==='location'||old?.type==='location','Missing/non-location spawn '+x);x=v?.i.locationId??old?.location??null}}
  let added=0;for(const {i,d,rev} of pending.values()){if(i.locationId)location(i.locationId);const old=q('SELECT * FROM entities WHERE project=? AND world=? AND id=?',p,w,i.id);if(old){A(!old.owner&&old.definition===d.id&&old.revision===rev&&old.location===i.locationId,'Instance already exists; migration required: '+i.id,409);continue}
   run('INSERT INTO entities VALUES(?,?,?,?,?,?,?,?,?)',p,w,i.id,d.type,d.id,rev,i.locationId,null,json({name:d.name,state:i.initialState}));added++}
  run('INSERT INTO packages VALUES(?,?,?,?)',p,w,revision,json(b));domain(p,w,'building.deployed',s.tick,{revision,added});return {revision,duplicate:false,added}
 })}
 function entities(p,w){row(p,w);return all('SELECT id,type,definition,revision,location,body FROM entities WHERE project=? AND world=? ORDER BY id LIMIT 2000',p,w).map(x=>({...x,body:parse(x.body)}))}
 function domains(p,w){row(p,w);return all('SELECT seq,topic,tick,body FROM domains WHERE project=? AND world=? ORDER BY seq DESC LIMIT 100',p,w).map(x=>({...x,body:parse(x.body)}))}
 function publicWorlds(){return list().filter(x=>!x.error).map(x=>({project:x.project,id:x.id,name:x.name,tick:x.tick,clock:x.clock,running:x.running,entityCount:x.entityCount,locations:all("SELECT id,body FROM entities WHERE project=? AND world=? AND type='location' ORDER BY id",x.project,x.id).map(l=>({id:l.id,name:parse(l.body).name}))}))}
 function session(){const token=crypto.randomBytes(32).toString('hex');run('INSERT INTO sessions VALUES(?)',sha(token));return {token}}
 function owner(token){A(typeof token==='string'&&/^[a-f0-9]{64}$/.test(token),'Client session required',401);const h=sha(token);A(q('SELECT 1 FROM sessions WHERE owner=?',h),'Session not found',401);return h}
 function characters(token){const o=owner(token);return all('SELECT project,world,id,location,body FROM entities WHERE owner=? ORDER BY id',o).map(x=>({...x,body:parse(x.body)}))}
 function join(token,v){const o=owner(token),{project:p,world:w,locationId,requestId,input}=v;id(p);id(w);id(locationId);A(W.idOK(requestId),'Invalid request ID');
 return tx(()=>{const old=q('SELECT * FROM entries WHERE owner=? AND request_id=?',o,requestId);if(old){A(W.digest(parse(old.request))===W.digest(v),'Entry request conflict',409);return {...characters(token).find(x=>x.id===old.entity),duplicate:true}}
  const s=snapshot(row(p,w)),loc=q("SELECT * FROM entities WHERE project=? AND world=? AND id=? AND type='location'",p,w,locationId);A(loc,'Select a deployed spawn location');const d=q('SELECT body FROM definitions WHERE project=? AND world=? AND id=? AND revision=?',p,w,loc.definition,loc.revision);const role=parse(d.body).data.entryRole||'Người nhập thế';A(typeof role==='string'&&role.length<=120,'Invalid entry role');
  const charId='char-'+sha(o+':'+requestId).slice(0,32),ctx={id:charId,now:new Date(Date.parse(s.graph.clock.start)+s.tick*s.graph.clock.tickMs).toISOString(),seed:parseInt(sha(s.graph.clock.seed+':'+charId).slice(0,8),16)},cat=S.nodeCatalog(),result=S.execute({functionId:'ttkm.character.create',functionVersion:1,catalogHash:cat.catalogHash,context:ctx,inputs:{input,mode:'player'}}).outputs;
  const body={name:result.state.identity.name,role,enteredTick:s.tick,enteredAt:ctx.now,character:result.state,sdkCatalogHash:cat.catalogHash};run('INSERT INTO entities VALUES(?,?,?,?,?,?,?,?,?)',p,w,charId,'character',null,null,locationId,o,json(body));run('INSERT INTO entries VALUES(?,?,?,?,?,?)',o,requestId,json(v),p,w,charId);
  const entry={characterId:charId,locationId};domain(p,w,'character.enter-world',s.tick,entry);
  if(s.graph.routes.some(r=>r.topic==='character.enter-world')){enqueueInside(p,w,s,{eventId:'entry:'+charId,topic:'character.enter-world',payload:entry});persist(p,w,s)}
  return {project:p,world:w,id:charId,location:locationId,body,duplicate:false}
 })}
 function close(){closing=true;for(const t of active.values())clearInterval(t);active.clear();db.exec('PRAGMA wal_checkpoint(TRUNCATE)');db.close()}
 return {root,list,deploy,importLegacy,readRuntime,event,enqueue,step,start,pause,resume,build,entities,domains,publicWorlds,session,characters,join,close}
}
module.exports={open,inspect};
