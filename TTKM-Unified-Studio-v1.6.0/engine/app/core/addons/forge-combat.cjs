'use strict';
// Isolated stock combat: same Trial resolver as the game. No character/stock writes.
const A=require('./index.cjs'), L=require('./library.cjs'), Q=require('../equipment.cjs'), D=require('../database.cjs'), E=require('../engine.cjs'), crypto=require('node:crypto');
const digest=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const grades=['E','D','B','A','S'];
function gradeFor(scores){return grades[Math.max(0,Math.min(4,Math.floor(scores.reduce((a,b)=>a+b,0)/scores.length/20)))];}
const ranges={E:[1,2],D:[1,2],B:[2,3],A:[2,4],S:[3,5]};
function countFor(grade,id){const [lo,hi]=ranges[grade];return lo+parseInt(digest([id,grade,"RELIC_COUNT"]).slice(0,8),16)%(hi-lo+1);}
function plan(db,core,w,scores){
 const grade=gradeFor(scores),count=countFor(grade,w.id);
 // Single-nature definitions prevent a compound template from consuming an unpredictable power budget.
 const entries=L.entries(db).filter(x=>x.enabled!==false).filter(x=>{const e=x.package.effects.find(e=>e.id===x.effectId);return e.targets.includes('WEAPON')&&e.operations.length===1;});
 const latest=new Map();const compare=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];};
 for(const e of entries){const m=e.package.manifest,k=m.id+'|'+e.effectId,old=latest.get(k);if(!old||compare(m.version,old.package.manifest.version)>0)latest.set(k,e);}
 const sorted=[...latest.values()].sort((a,b)=>digest([w.id,a.package.manifest,a.effectId]).localeCompare(digest([w.id,b.package.manifest,b.effectId])));
 const used=new Set(),groups=[];
 for(const x of sorted){const e=x.package.effects.find(e=>e.id===x.effectId),o=e.operations[0],key=o.type+':'+(o.status||'');if(used.has(key))continue;used.add(key);groups.push({package:x.package,rows:[{entityType:'WEAPON',entityId:w.id,effectId:e.id,grade}]});if(groups.length===count)break;}
 if(groups.length!==count)throw Error('Không đủ Diệu Dụng độc lập để Huyền Hóa cổ binh');return {grade,groups};
}
function bindings(p){return p.groups.map(g=>{const r=g.rows[0],m=g.package.manifest,v={...r,addonId:m.id,version:m.version};return {...v,id:A.bindingId(v),seal:A.makeSeal(v,g.package.effects.find(e=>e.id===r.effectId)),mastery:0,enabled:1};}).sort((a,b)=>a.id.localeCompare(b.id));}
function skills(core,id){const row=core.prepare('SELECT body FROM character_drafts WHERE id=?').get(id);if(!row)throw Error('Không tìm thấy nhân vật');const s=JSON.parse(row.body);D.verifySeal(core,s);return E.skillInspect(s).filter(k=>k.usable).map(k=>({id:k.id,name:k.name,rank:k.rank,element:k.element}));}
function battle(db,core,w,draftPlan,v){
 if(!Number.isInteger(v.maxRounds??30)||(v.maxRounds??30)<1||(v.maxRounds??30)>200)throw Error('Số round 1–200');
 const training=v.mode==='CAST_LAB';
 const ids=[v.characterId,training?(v.opponentId||v.characterId):v.opponentId];if(!training&&(ids[0]===ids[1]||!ids[1]))throw Error('Chọn đối thủ khác nhân vật');
 if(training&&(!v.skillId||!Number.isInteger(v.casts)||v.casts<1||v.casts>200))throw Error('Chọn chiêu thức và số lượt xuất chiêu 1–200');
 const usable=skills(core,ids[0]);if(v.skillId&&!usable.some(k=>k.id===v.skillId))throw Error('Chiêu thức chưa khả dụng với nhân vật');
 const f=Q.testWeapon(core,ids[0],w,['RECOVER']).before.fusion;if(f.broken)throw Error('Binh khí đã hỏng');
 const ctx=A.context(db,core,ids);ctx.slots[0]=draftPlan?bindings(draftPlan):A.active(db,'WEAPON',w.id);
 const seed=v.seed??42,hook=A.resolver(ctx.slots,ctx.skills,seed),configure=hook.configure,trace=[];
 const eq=Q.read(core,ids[1]).data,enemyWeapon=eq.items.find(x=>x.id===eq.equipped&&x.durability>0);
 if(training)ctx.slots[1]=[];
 const arms=[{weapon:w,fusion:f},!training&&enemyWeapon?{weapon:enemyWeapon,fusion:Q.testWeapon(core,ids[1],enemyWeapon,['RECOVER']).before.fusion}:null];
 hook.configure=roster=>{
  const base=roster.map(x=>({stats:structuredClone(x.stats),skills:structuredClone(x.skills)}));
  for(let i=0;i<2;i++)if(arms[i])roster[i].stats.ATK+=arms[i].fusion.physical;
  const before=roster.map(x=>({stats:structuredClone(x.stats),skills:structuredClone(x.skills)}));configure(roster);
  for(let i=0;i<2;i++){
   const activeBindings=ctx.slots[i],passives=[];
   for(const b of activeBindings)for(const o of b.seal.operations){if(A.ops[o.type]!=='CONFIGURE')continue;const value=o.min+(o.max-o.min)*Math.pow(b.mastery,1.5);passives.push({bindingId:b.id,name:b.seal.name,operation:o.type,value});}
   const winners=new Set();for(const p of passives){p.effective=!winners.has(p.operation)&&p.value===Math.max(...passives.filter(x=>x.operation===p.operation).map(x=>x.value));if(p.effective)winners.add(p.operation);}
   trace.push({actor:i,weaponId:arms[i]?.weapon.id??null,name:arms[i]?.weapon.name??null,baseATK:base[i].stats.ATK,weaponATK:arms[i]?.fusion.physical??0,finalATK:roster[i].stats.ATK,passives,statChanges:Object.keys(before[i].stats).filter(k=>typeof before[i].stats[k]==='number'&&before[i].stats[k]!==roster[i].stats[k]).map(k=>({stat:k,before:before[i].stats[k],after:roster[i].stats[k]})),skills:roster[i].skills.map((k,j)=>({id:k.id,name:k.name,before:{power:before[i].skills[j].power,mpCost:before[i].skills[j].mpCost,spCost:before[i].skills[j].spCost},after:{power:k.power,mpCost:k.mpCost,spCost:k.spCost}}))});
  }
 };
 // Existing Nhân–Khí formula: Dụng and Tàng Khí affect physical/elemental portions;
 // skill MP cost replaces the fixed 10 MP of the old isolated internal attack.
 hook.weaponAttack=({actor,element,phy,elemental,attack,mp})=>{
  const a=arms[actor];if(!a)return {phy,elemental};const {weapon,fusion}=a;
  const use=1+fusion.scores[3]/200,idx=Q.reference().elements.indexOf(element),input=elemental>0?attack*Math.max(0,mp):0,ratio=input/Math.max(1,fusion.limit),eta=ratio<=1?1:ratio**-1.5;
  const qiMatch=idx>=0&&fusion.q?weapon.qi[idx]/fusion.q:0,amp=(1+(1-Math.exp(-fusion.q/800))*qiMatch*fusion.eta)*eta;
  return {phy:phy*use,elemental:elemental*use*amp,trace:{weaponId:weapon.id,name:weapon.name,physical:phy*use,elemental:elemental*use*amp,usageFactor:use,qiFactor:amp,loadRatio:ratio}};
 };
 if(training){hook.training={casts:v.casts};hook.audit=[];}
 hook.choose=(i,opts)=>training?(i===0?opts.find(o=>o.skill?.id===v.skillId)||{type:"wait"}:{type:"wait"}):i!==0?null:v.skillId?opts.find(o=>o.skill?.id===v.skillId):v.preferSkill===false?null:opts.find(o=>o.type==='skill');
 const r=D.trial(core,{leftId:ids[0],rightId:ids[1],seed,maxRounds:training?2000:v.maxRounds??30},hook);
 const casts=r.logs.filter(l=>l.actor===0&&l.skillId===v.skillId),hits=casts.filter(l=>!l.miss),damages=casts.map(l=>l.damage),procMap=new Map();
 if(training){for(const e of hook.audit){const key=e.bindingId+'|'+e.operation;let p=procMap.get(key);if(!p){p={bindingId:e.bindingId,name:e.name,operation:e.operation,chance:e.chance,checks:0,rolled:0,passed:0,blocked:0,blockedReasons:{},effective:0};procMap.set(key,p);}p.checks++;if(e.reason){p.blocked++;p.blockedReasons[e.reason]=(p.blockedReasons[e.reason]||0)+1;continue;}p.rolled++;if(e.passed)p.passed++;}for(const l of casts){for(const e of l.addonEffects||[]){const p=procMap.get(e.bindingId+'|'+e.operation);if(p&&e.effective!==false)p.effective++;}for(const e of l.statusEvents||[]){const p=procMap.get(e.source+'|APPLY_STATUS:'+e.status);if(p&&e.type==='APPLIED')p.effective++;}}}
 const lab=training?{requested:v.casts,completed:casts.length,hits:hits.length,misses:casts.length-hits.length,criticals:casts.filter(l=>l.critical).length,damage:damages.reduce((a,b)=>a+b,0),actualDamage:casts.reduce((n,l)=>n+Math.max(0,l.before[1].hp-l.after[1].hp),0),mean:casts.length?damages.reduce((a,b)=>a+b,0)/casts.length:0,min:damages.length?Math.min(...damages):0,max:damages.length?Math.max(...damages):0,statusDamage:r.statusLedger?.filter(e=>e.type==='STATUS_DAMAGE'&&e.target===1).reduce((a,e)=>a+e.damage,0)||0,procs:[...procMap.values()],casts:casts.map(l=>({round:l.round,turn:l.turn,skillId:l.skillId,damage:l.damage,actualDamage:Math.max(0,l.before[1].hp-l.after[1].hp),miss:l.miss,critical:l.critical,mp:l.attackerMP,sp:l.attackerSP,effects:l.effects,statusEvents:l.statusEvents||[],weaponAttack:l.weaponAttack})),policy:'STATIC_TARGET_REFILL_PER_ROUND_REAL_COOLDOWNS'}:null;
 return {...r,...(lab?{lab}:{}),weapon:{id:w.id,name:w.name,fusion:f},bindings:ctx.slots[0],configuration:trace,availableSkills:usable,simulationOnly:true};
}
module.exports={gradeFor,countFor,plan,bindings,battle,skills};
