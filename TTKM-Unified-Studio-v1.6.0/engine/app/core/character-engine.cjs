'use strict';
const E=require('./engine.cjs'), crypto=require('node:crypto');
const profiles=Object.fromEntries(['E','D','B','A','S'].map((rank,i)=>[rank,{level:24*(i+1),cultivation:12*(i+1),koans:6*(i+1),learnRate:[.4,.55,.7,.85,1][i]}]));
const cfg=E.masters().mindConfig, pairs=E.masters().koan;
function context(input={}){const result={};for(const key of ['worldEventId','locationId','background']){const v=input[key];if(v!==undefined&&v!==null&&v!==''){if(typeof v!=='string'||v.length>(key==='background'?500:100))throw Error('Bối cảnh không hợp lệ: '+key);result[key]=v.trim();}}return result;}
function generate(input,options={}){
 const {rank='S',seed=1,strategy='specialist',path='auto',sect='auto',chanRatio=.5,claim=false,level=profiles[rank]?.level,koanCount=null,cultivationTarget=null}=options;
 if(!profiles[rank]||!Number.isInteger(level)||level<1||level>120||!Number.isInteger(seed)||seed<0||seed>4294967295||!['natural','compensate','specialist','balance'].includes(strategy)||!Number.isFinite(chanRatio)||chanRatio<0||chanRatio>1)throw Error('Profile phát triển không hợp lệ');
 if(koanCount!==null&&(!Number.isInteger(koanCount)||koanCount<0||koanCount>30)||cultivationTarget!==null&&(!Number.isInteger(cultivationTarget)||cultivationTarget<0||cultivationTarget>60))throw Error('Mục tiêu Công Án / Nội Công không hợp lệ');
 if(path!=='auto'&&!Object.hasOwn(cfg.affiliation.paths,path)||sect!=='auto'&&sect!==''&&!Object.hasOwn(cfg.affiliation.sects,sect))throw Error('Ngũ Đạo hoặc môn phái không hợp lệ');
 let rng=seed;const rnd=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
 let s=E.createCharacter(input,input.createdAtUtc,'draft').state; const a=E.destinyPreview(input,s.destiny.createdAtUtc).balanced.pointMap;
 const best=(rows,score)=>rows.sort((x,y)=>score(y)-score(x))[0];
 s.mind.level=level;s.mind.path=path==='auto'?best(Object.keys(cfg.affiliation.paths),p=>Object.entries(cfg.affiliation.paths[p]).reduce((v,[k,w])=>v+a[k]*w,0)):path;
 const schools=Object.keys(cfg.affiliation.sects).filter(k=>cfg.affiliation.sects[k].group==='Bát Môn');
 s.mind.sect=level<5?'':sect==='auto'?best(schools,k=>a[cfg.affiliation.sects[k].element]):sect;s.mind.pathRank=Math.floor(level/4);s.mind.sectRank=s.mind.sect?Math.floor(level/4):0;
 const ultimate=E.skillRegistry().find(k=>k.rank===12&&k.sectProposed===s.mind.sect);const pref=ultimate?.requirements.meridianIndex;
 const weights=cfg.meridians.map((m,i)=>strategy==='balance'?1:strategy==='compensate'?1+Math.max(0,60-a[m[2]])/15:1+a[m[2]]/15+(strategy==='specialist'&&i===pref?8:0));
 if(strategy==='specialist'&&pref!==undefined)s.mind.points[pref]=Math.min(30,level-1);
 for(let n=s.mind.points.reduce((a,b)=>a+b,0);n<level-1;n++){const ws=weights.map((w,i)=>s.mind.points[i]<30?w:0);let r=rnd()*ws.reduce((a,b)=>a+b,0),i=ws.findIndex(w=>(r-=w)<0);if(strategy==='balance')i=s.mind.points.indexOf(Math.min(...s.mind.points));if(i<0)i=ws.findIndex(w=>w>0);s.mind.points[i]++;}
 s=E.validateProfile(s);
 const target=Math.min(cultivationTarget??profiles[rank].cultivation,Math.floor(level/2)), requested=koanCount??Math.min(profiles[rank].koans,Math.floor(level/4));
 // Sequential cultivation requires every pair touching the requested prefix. Do not inflate the koan budget silently.
 const ordered=pairs.slice().sort((x,y)=>Math.min(...x.internalPair)-Math.min(...y.internalPair));const selected=ordered.slice(0,requested);const flags=selected.map((_,i)=>i<Math.round(selected.length*chanRatio)?'CHAN':'VONG');for(let i=flags.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[flags[i],flags[j]]=[flags[j],flags[i]];}
 selected.forEach((k,i)=>{s=E.koanResolve(s,k.id,flags[i]);});let blocker=null;
 while(s.cultivationLevel<target){try{s=E.sudden(s,s.cultivationLevel+1);}catch(e){blocker=e.message;break;}}
 s=E.recoverSimulator(s);const eligible=E.skillInspect(s).filter(k=>k.eligible);s.learnedSkills=eligible.filter(()=>rnd()<profiles[rank].learnRate).map(k=>k.id);s.life={id:crypto.randomUUID(),kind:'BIRTH',rootCharacterId:s.identity.id,previousLifeId:null,previousCharacterId:null,context:context(input)};s.development={version:'CHARACTER_ENGINE_V1',rank,seed,strategy,chanRatio,requested,target};s=E.validateProfile(s);
 if(claim)for(const f of E.koanInspect(s).forms){const p=f.paths.filter(p=>p.ready).sort((a,b)=>b.score-a.score)[0];if(p)s=E.claimHuyen(s,f.id,p.signature);}
 return {state:s,stats:E.snapshot({state:s}).achievement.game,report:{rank,seed,strategy,target,actual:s.cultivationLevel,koans:requested,blocker,learned:s.learnedSkills.length,claimed:Object.keys(s.huyenClaims).length}};
}
function rebirth(old,input,{sameId=false}={}){old=E.validateProfile(old);const fresh=E.createCharacter(input,input.createdAtUtc,'draft').state;const s=structuredClone(old);s.identity=fresh.identity;if(sameId)s.identity.id=old.identity.id;s.destiny=fresh.destiny;s.huyenClaims={};s.life={id:crypto.randomUUID(),kind:sameId?'REBIRTH':'REBIRTH_COPY',rootCharacterId:old.life?.rootCharacterId??old.identity.id,previousLifeId:old.life?.id??'legacy:'+old.identity.id,previousCharacterId:old.identity.id,context:context(input)};return E.validateProfile(s);}
// Inheritance is a new character, not a new life of the source. Rebuild karma evidence through Core.
function inherit(old,input,{seed=1,chanRatio=null}={}){
 old=E.validateProfile(old);if(!Number.isInteger(seed)||seed<0||seed>4294967295||chanRatio!==null&&(!Number.isFinite(chanRatio)||chanRatio<0||chanRatio>1))throw Error('Seed hoặc tỷ trọng Chân không hợp lệ');
 let s=E.createCharacter(input,input.createdAtUtc,'draft').state;
 for(const k of ['level','points','path','sect','pathRank','sectRank'])if(old.mind[k]!==undefined)s.mind[k]=structuredClone(old.mind[k]);
 const records=old.koan.records,ratio=chanRatio??(records.length?records.filter(r=>r.side==='CHAN').length/records.length:.5);
 const flags=records.map((_,i)=>i<Math.round(records.length*ratio)?'CHAN':'VONG');let rng=seed;
 for(let i=flags.length-1;i>0;i--){rng=(Math.imul(rng,1664525)+1013904223)>>>0;const j=Math.floor(rng/4294967296*(i+1));[flags[i],flags[j]]=[flags[j],flags[i]];}
 s=E.validateProfile(s);records.forEach((r,i)=>{s=E.koanResolve(s,r.id,flags[i]);});
 // Preserve earned cultivation foundation, not old world karma or temporary buffs.
 s.cultivationLevel=old.cultivationLevel;s.tuVi=structuredClone(old.tuVi);s.tuVi.buff=0;s.tuVi.current=Math.min(s.tuVi.current,s.tuVi.baseMax);s.marrowUsed=structuredClone(old.marrowUsed);s.learnedSkills=structuredClone(old.learnedSkills);s.huyenClaims={};
 s.life={id:crypto.randomUUID(),kind:'INHERITANCE',rootCharacterId:s.identity.id,previousLifeId:null,previousCharacterId:null,context:context(input)};
 s.inheritance={version:'INHERITANCE_V1',sourceCharacterId:old.identity.id,sourceLifeId:old.life?.id??null,sourceName:old.identity.name,seed,chanRatio:ratio};
 s=E.validateProfile(s);const forms=E.koanInspect(s).forms;
 return {state:s,stats:E.snapshot({state:s}).achievement.game,report:{mode:'INHERITANCE',sourceName:old.identity.name,level:s.mind.level,actual:s.cultivationLevel,koans:s.koan.records.length,chan:s.koan.records.filter(r=>r.side==='CHAN').length,changed:records.filter((r,i)=>r.side!==flags[i]).length,ready:forms.filter(f=>f.paths.some(p=>p.ready)).length,claimed:0,learned:s.learnedSkills.length,usableSkills:E.skillInspect(s).filter(k=>k.eligible&&s.learnedSkills.includes(k.id)).length}};
}
function inheritFrom(db,{characterId,input,options,preview=false}={}){const D=require('./database.cjs');const row=db.prepare('SELECT body FROM character_drafts WHERE id=?').get(characterId);if(!row)throw Error('Không tìm thấy nhân vật nguồn');const old=JSON.parse(row.body);D.verifySeal(db,old);const r=inherit(old,input,options);if(preview)return r;const saved=D.importCharacter(db,{profile:{format:'TTKM.character',schemaVersion:1,state:r.state}});return {...saved,stats:r.stats,report:r.report};}
function init(db){require('./db-layout.cjs').ddl(db,'CREATE TABLE IF NOT EXISTS character_lives (id TEXT PRIMARY KEY, character_id TEXT NOT NULL, parent_id TEXT, event TEXT NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)), created TEXT NOT NULL)');}
function list(db){init(db);return db.prepare('SELECT id,character_id,parent_id,event,created FROM character_lives ORDER BY created,id').all();}
function saveQuick(db,input,options){let r;try{r=generate(input,options);}catch(e){e.stage='CHARACTER_GENERATE';throw e;}try{const saved=require('./database.cjs').importCharacter(db,{profile:{format:'TTKM.character',schemaVersion:1,state:r.state}});if(!saved.state)throw Error('Xung đột ID nhân vật; chưa lưu');return {...saved,stats:r.stats,report:r.report};}catch(e){e.stage='CHARACTER_PERSIST';throw e;}}
function saveRebirth(db,{characterId,input,sameId=false}={}){const D=require('./database.cjs');init(db);const row=db.prepare('SELECT body FROM character_drafts WHERE id=?').get(characterId);if(!row)throw Error('Không tìm thấy nhân vật');const old=JSON.parse(row.body),state=rebirth(old,input,{sameId});if(sameId)return D.rebirthDraft(db,old,state);return D.rebirthCopy(db,old,state);}
module.exports={inherit,inheritFrom,profiles,generate,rebirth,saveQuick,saveRebirth,list,reference:()=>({profiles,paths:Object.keys(cfg.affiliation.paths),sects:Object.keys(cfg.affiliation.sects)})};
