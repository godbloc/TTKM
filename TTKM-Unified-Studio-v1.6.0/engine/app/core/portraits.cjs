'use strict'
const E=require('./engine.cjs'),D=require('./database.cjs'),N=require('./npc-editor.cjs')
const lengths={biography:16000,familyHistory:16000,career:16000,notes:8000,clan:200,role:200,faction:200,hook:1000}
function fields(v,old={}){
 const obj={}
 for(const [key,max] of Object.entries(lengths)){
  const s=v[key]??old[key]??''
  if(typeof s!=='string'||s.length>max)throw Error('Nội dung không hợp lệ hoặc quá dài · '+key)
  obj[key]=s
 }
 return obj
}
function ensure(db){
 db.exec('CREATE TABLE IF NOT EXISTS main.character_portraits(id TEXT,life TEXT,revision INTEGER,body TEXT,PRIMARY KEY(id,life))')
}
function get(db,s){
 const life=s.life?.id||'initial'
 const r=db.prepare("SELECT 1 FROM main.sqlite_schema WHERE name='character_portraits'").get()&&db.prepare('SELECT * FROM main.character_portraits WHERE id=? AND life=?').get(s.identity.id,life)
 return {life,revision:r?.revision||0,meta:r?JSON.parse(r.body):{}}
}
function write(db,s,v){
 ensure(db)
 const {life,revision,meta}=get(db,s)
 if(v.revision!==revision||v.life!==life)throw Error('Hồ sơ đã thay đổi. Nạp lại trước khi lưu.')
 if(v.epic!==undefined){const story=require("./narrative.cjs");story.facts({ttkm:{state:s}},v.epic);meta.epic=story.clean(v.epic)}
 const body=JSON.stringify({...meta,...fields(v,meta)})
 db.prepare('INSERT OR REPLACE INTO main.character_portraits VALUES(?,?,?,?)').run(s.identity.id,life,revision+1,body)
}
function portrait(db,s,full=false){
 const {life,revision,meta}=get(db,s)
 const out={...meta,id:s.identity.id,player:true,life,revision,name:s.identity.displayName||s.identity.name,level:s.mind.level,dao:s.mind.path,sect:s.mind.sect,category:'Nhân vật chơi',group:'PLAYER',cultivationTarget:s.cultivationLevel,reputation:s.spirit.reputation}
 if(full){
  const snap=E.snapshot({state:s})
  out.ttkm={state:s,stats:snap.achievement.game,attributes:snap.achievement.breakdown.total,elements:snap.elements.effective,report:{actual:s.cultivationLevel,learned:s.learnedSkills.length}}
  out.generationParams={birthDate:s.identity.birthDate,gender:s.identity.gender,birthTime:s.identity.birthTime,createdAtUtc:s.destiny.createdAtUtc}
 }
 return out
}
function read(db,id){
 const row=db.prepare('SELECT body FROM character_drafts WHERE id=?').get(id)
 if(!row)throw Error('Không tìm thấy nhân vật')
 const state=E.validateProfile(JSON.parse(row.body));D.verifySeal(db,state)
 return state
}
function list(db){return D.drafts(db).map(({state})=>portrait(db,state))}
function save(db,v){
 if(!v.id){
  const r=N.preview(db,v)
  const result=D.importCharacter(db,{profile:{format:'TTKM.character',schemaVersion:1,state:r.ttkm.state}},s=>{
   write(db,s,{...v,clan:r.clan,role:r.role,faction:r.faction,revision:0,life:s.life?.id||'initial'})
  })
  if(!result.state)throw Error('Trùng mã nhân vật')
  return portrait(db,result.state,true)
 }
 db.exec('BEGIN IMMEDIATE')
 try{const s=read(db,v.id);write(db,s,v);const r=portrait(db,s,true);db.exec('COMMIT');return r}
 catch(e){db.exec('ROLLBACK');throw e}
}
module.exports={list,save,one:(db,id)=>portrait(db,read(db,id),true)}
