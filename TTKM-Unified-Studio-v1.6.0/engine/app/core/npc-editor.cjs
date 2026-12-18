'use strict';
const N=require('./npc-registry.cjs'), C=require('./character-engine.cjs'), E=require('./engine.cjs'), ALE=require('./language/identity.cjs'), crypto=require('node:crypto');
const categories={FOUNDER:'Tổ Sư',SECT:'Môn phái',CLAN:'Dòng tộc',DAO:'Ngũ Đạo',WANDERER:'Giang hồ',DARK:'Ma giáo'};
const fame={FOUNDER:[80,100],SECT:[20,80],CLAN:[15,65],DAO:[10,65],WANDERER:[0,50],DARK:[-80,-10]};
const archetypes={FOUNDER:{rank:'S',minAge:55,maxAge:100,role:'sect'},SECT:{rank:'A',minAge:18,maxAge:65,role:'martial'},CLAN:{rank:'B',minAge:18,maxAge:80,role:''},DAO:{rank:'B',minAge:20,maxAge:75,role:''},WANDERER:{rank:'D',minAge:18,maxAge:70,role:''},DARK:{rank:'A',minAge:20,maxAge:80,role:''}};
const ref=()=>({...C.reference(),categories,fame,archetypes,identity:ALE.registry()});
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function text(v,k,max=200){if(typeof v!=='string'||v.length>max)throw Error('Không hợp lệ: '+k);return v.trim();}
function int(v,k,a,b){if(!Number.isInteger(v)||v<a||v>b)throw Error('Không hợp lệ: '+k);return v;}
function get(db,id){return N.registry(db).npcs.find(n=>n.id===id);}
function preview(db,v={}){
 const old=v.id?get(db,v.id):null;if(v.id&&!old)throw Error('Không tìm thấy NPC');
 if(old&&v.revision!==(old.revision??0))throw Error('Revision đã thay đổi; nạp lại NPC');
 const group=v.group??old?.group??'WANDERER';if(!Object.hasOwn(categories,group))throw Error('Nhóm không hợp lệ');
 const seed=int(v.seed??old?.generationParams?.seed??42,'seed',0,4294967295), rank=v.rank??old?.generationParams?.rank??archetypes[group].rank;if(!C.profiles[rank])throw Error('Phẩm không hợp lệ');
 const level=int(v.level??old?.level??C.profiles[rank].level,'level',1,120), cultivationTarget=int(v.cultivationTarget??old?.cultivationTarget??Math.floor(level/2),'nội công',0,60);if(cultivationTarget>Math.floor(level/2))throw Error('Nội công vượt giới hạn level');
 let identity=old?.aleIdentity??null;let name=text(v.name??old?.name??'','tên',100);
 if(v.autoIdentity===true){identity=ALE.generate({role:archetypes[group].role,...v.identityParams,seed:v.identityVariant?String(seed)+':'+int(v.identityVariant,'biến thể',0,1000000):seed});name=identity.name;}else if(identity&&name!==identity.name&&!old?.ttkm)identity=null;
 name=name.normalize('NFC').replace(/\s+/gu,' ');if(!name)throw Error('Nhập tên hoặc bật ALE');
 const worldContext=v.autoBirth===true?ALE.characterContext({seed,worldYear:v.worldYear??618,minAge:archetypes[group].minAge,maxAge:archetypes[group].maxAge,gender:v.gender??'auto'}):old?.worldContext??null;
 const birthDate=v.autoBirth===true?worldContext.birthDate:v.birthDate??old?.ttkm?.state.identity.birthDate??'0600-01-01', gender=v.autoBirth===true?worldContext.gender:v.gender??old?.ttkm?.state.identity.gender??'nam', createdAtUtc=v.autoBirth===true?worldContext.createdAtUtc:v.createdAtUtc??old?.ttkm?.state.destiny.createdAtUtc??'0600-01-01T00:00:00.000Z';
 const path=v.path??old?.dao??'auto',sect=v.sect??(old?.ttkm?(old.sect??''):old?.sect??'auto');
 const strategy=v.strategy??old?.generationParams?.strategy??'specialist';
 const extra={birthTime:v.birthTime===undefined?old?.generationParams?.birthTime??null:v.birthTime,background:v.background??old?.generationParams?.background??'',worldEventId:v.worldEventId??old?.generationParams?.worldEventId??'',locationId:v.locationId??old?.generationParams?.locationId??''}
 const opts={koanCount:v.koanCount===undefined?old?.generationParams?.koanCount??null:v.koanCount,chanRatio:v.chanRatio??old?.generationParams?.chanRatio??.5,claim:v.claim??old?.generationParams?.claim??false}
 const generationParams={...extra,...opts,seed,rank,level,cultivationTarget,strategy,path,sect,birthDate,gender,createdAtUtc,name};
 const rebuild=!old?.ttkm||v.rebuild===true;
 if(!rebuild){
  const prior=old.generationParams||{}
  for(const [k,defaultValue] of Object.entries({birthTime:null,background:'',worldEventId:'',locationId:'',koanCount:null,chanRatio:.5,claim:false})){
   if(v[k]!==undefined&&(v[k]??defaultValue)!==(prior[k]??defaultValue))throw Error('Bật Tái tạo căn cơ để đổi thông số nâng cao')
  }
 }
 if(old?.ttkm&&!rebuild&&['rank','seed','strategy'].some(k=>v[k]!==undefined&&v[k]!==old.generationParams?.[k]))throw Error('Thay đổi profile cần bật Tái tạo chỉ số');
 if(!rebuild){const s=old.ttkm.state;if(birthDate!==s.identity.birthDate||gender!==s.identity.gender||createdAtUtc!==s.destiny.createdAtUtc||level!==s.mind.level||cultivationTarget!==old.cultivationTarget||path!==old.dao||sect!==(old.sect??''))throw Error('Thay đổi căn cơ cần bật Tái tạo chỉ số');}
 const r=rebuild?C.generate({...extra,name,birthDate,gender,createdAtUtc},{...opts,rank,seed,level,cultivationTarget,strategy,path,sect}):structuredClone(old.ttkm);
 if(!rebuild){if(name.length>80||/[\x00-\x1f\x7f]/u.test(name))throw Error('Danh xưng tối đa 80 ký tự');if(name===r.state.identity.name)delete r.state.identity.displayName;else r.state.identity.displayName=name;}
 // NPC authoring policy: signed reputation is stored in the existing spirit field.
 const [lo,hi]=fame[group],generatedFame=lo+parseInt(digest([seed,group,'fame']).slice(0,8),16)%(hi-lo+1);const reputation=int(v.autoReputation===true?generatedFame:v.reputation??old?.reputation??generatedFame,'danh vọng',-100,100);
 r.state.spirit.reputation=reputation;r.state=E.validateProfile(r.state);const snapshot=E.snapshot({state:r.state});r.stats=snapshot.achievement.game;
 const status=v.status??old?.status??'CONCEPT';if(!['CONCEPT','APPROVED','ARCHIVED'].includes(status))throw Error('Trạng thái không hợp lệ');
 const role=text(v.role||identity?.roleTitle||old?.role||'Du hiệp','vai trò'), clan=identity?.clan?.name??text(v.clan??old?.clan??'','gia tộc');
 const record={...old,id:old?.id??null,name,group,category:categories[group],role,sect:r.state.mind.sect||null,dao:r.state.mind.path,clan:clan||null,locationId:identity?.origin.id??(v.locationId??old?.locationId??null),faction:text(v.faction??old?.faction??'','thế lực')||null,level:r.state.mind.level,cultivationTarget,reputation,status,worldContext:worldContext&&worldContext.birthDate===birthDate&&worldContext.gender===gender&&worldContext.createdAtUtc===createdAtUtc?worldContext:null,hook:text(v.hook??old?.hook??'','tiền đề',1000),note:text(v.note??old?.note??'','ghi chú',8000),biography:text(v.biography??old?.biography??'','tiểu sử',16000),familyHistory:text(v.familyHistory??old?.familyHistory??'','gia sử',16000),career:text(v.career??old?.career??'','hành trạng',16000),aleIdentity:identity,identityVariant:v.autoIdentity===true?(v.identityVariant??0):old?.identityVariant??0,identityParams:v.autoIdentity===true?{...v.identityParams}:identity?old?.identityParams??null:null,generationParams:rebuild?generationParams:old.generationParams,ttkm:{state:r.state,stats:r.stats,attributes:snapshot.achievement.breakdown.total,combatStats:snapshot.achievement.combatStats,elements:snapshot.elements.effective,report:r.report},revision:(old?.revision??0)+1};
 if(v.epic!==undefined){const story=require('./narrative.cjs');story.facts(record,v.epic);record.epic=story.clean(v.epic)}
  return record;
}
function save(db,v){
 if(v.notesOnly===true){
  const old=get(db,v.id);if(!old||v.revision!==(old.revision??0))throw Error('Hồ sơ đã thay đổi. Nạp lại.')
  const r={...old,revision:v.revision+1}
  for(const [k,n] of Object.entries({biography:16000,familyHistory:16000,career:16000,note:8000,hook:1000,clan:200,role:200,faction:200}))if(v[k]!==undefined)r[k]=text(v[k],k,n)
  if(v.epic!==undefined){const story=require('./narrative.cjs');story.facts(r,v.epic);r.epic=story.clean(v.epic)}
  N.write(db,r,v.revision);return r
 }
 const preset=v.atlasPlace&&!v.id?require('./atlas.cjs').preset(v.atlasPlace):v.preset==='lan'&&!v.id?require('./narrative.cjs').sample:null;if(preset)v={...preset,id:undefined,revision:0,epic:v.epic??preset.epic};const r=preview(db,v);if(preset)r.id=preset.id;if(!r.id)r.id='NPC_'+crypto.randomUUID().replace(/-/g,'').toUpperCase();N.write(db,r,v.revision??0);return r;}
module.exports={ref,preview,save};
