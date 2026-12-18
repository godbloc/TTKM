'use strict'
const U=require('./population.cjs'),D=require('../database.cjs'),E=require('../engine.cjs')
function profile(db,char){
 const id=char.slice(5)
 const row=db.prepare('SELECT body FROM character_drafts WHERE id=?').get(id)
 if(!row)return {skill:false,path:null}
 const state=E.validateProfile(JSON.parse(row.body))
 D.verifySeal(db,state)
 U.check(state.identity.id===id,'Sai hồ sơ')
 const path=state.mind?.path??null
 const tier=path==='Thương Đạo'?require('../awakening.cjs').level(db,state):0
 return {path,tier,skill:tier>0}
}
function holdings(db,g,char){
 return U.qty(db,g.id,char)>0||!!db.prepare('SELECT 1 FROM builder.asset_identity WHERE genesis=? AND location=? LIMIT 1').get(g.id,char)
}
function known(db,g,char){
 return !!db.prepare("SELECT 1 FROM builder.sqlite_schema WHERE name='eco_appraisal'").get()&&
 !!db.prepare('SELECT 1 FROM builder.eco_appraisal WHERE actor=? AND genesis=? AND seed=?').get(char,g.id,g.seed)
}
function certify(db,g,char){
 U.check(holdings(db,g,char),'Cần sở hữu vật phẩm để khảo thí')
 db.exec('CREATE TABLE IF NOT EXISTS builder.eco_appraisal(actor TEXT,genesis TEXT,seed TEXT,at INTEGER,PRIMARY KEY(actor,genesis,seed))')
 U.check(!known(db,g,char),'Đã khảo thí chủng vật này')
 db.prepare('INSERT INTO builder.eco_appraisal VALUES(?,?,?,?)').run(char,g.id,g.seed,Date.now())
}
function inspect(db,char,shop,id){
 const g=U.get(db,id),who=profile(db,char),owned=holdings(db,g,char)
 const listed=U.qty(db,g.id,shop)>0&&!!db.prepare('SELECT 1 FROM builder.asset_market WHERE genesis=? AND location=?').get(g.id,shop)
 U.check(owned||listed,'Vật phẩm không có trong kho nhân vật hoặc chợ đang chọn')
 const certified=known(db,g,char)
 const result={...who,owned,certified,name:g.name,genesisId:g.id,source:certified?'Bảo Đồ Khảo Thí':who.skill?'Thương Đạo · Tuệ Nhãn':null}
 if(result.source){
  const r=require('./rarity.cjs')(U.culs(U.pack(g.matrix)).map(c=>c.numbers.join('')),g.category==='QUEST'||g.innate.params?.tradable===false?0:g.innate.value)
  result.report={title:r.title,collector:r.collector}
  if(certified||who.tier>=2)Object.assign(result.report,{k:r.k,factor:r.factor})
  if(who.tier>=3)result.report.repeats=r.repeats
 }
 return result
}
module.exports={profile,certify,inspect}
