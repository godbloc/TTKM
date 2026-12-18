const D=require('../core/database.cjs'),C=require('../core/character-engine.cjs'),A=require('node:assert/strict'),W=require('../core/awakening.cjs')
const db=D.open(':memory:'),input={name:'Thử nghiệm',birthDate:'2000-01-01',gender:'nam',createdAtUtc:'2026-12-12T00:00:00.000Z'}
let first
for(const [path,[key]] of Object.entries(W.paths)){
 const s=C.saveQuick(db,input,{rank:'E',seed:27,path}).state,id=s.identity.id
 first??=id
 const run=(op,args)=>W.run(db,{id,op,...args})
 let x=run('view')
 A.equal(x.level,0);A.throws(()=>run('use',{level:3}));A.throws(()=>run('answer',{step:0,key,answer:-1}))
 for(let i=0;i<2+x.cap;i++){
  const req={step:i,key,answer:W.challenge(id,key,i).answer}
  x=run('answer',req);A.throws(()=>run('answer',req))
  A.equal(x.level,Math.max(0,i-1))
 }
 A.equal(x.level,x.cap);A.equal(x.question,null)
 const y=run('use',{target:first,team:[first,id],minute:5})
 console.log(key,x.score,x.cap,y.result.slice(0,1))
 const state=JSON.parse(db.prepare('SELECT body FROM character_drafts WHERE id=?').get(id).body)
 state.mind.path=path==='Văn Đạo'?'Binh Đạo':'Văn Đạo'
 A.equal(W.level(db,state),0)
 const imported=structuredClone(s)
 imported.identity.id=require('node:crypto').randomUUID()
 const duplicate=D.importCharacter(db,{profile:{format:'TTKM.character',schemaVersion:1,state:imported}}).state
 A.equal(W.level(db,duplicate),0)
 A.equal(W.run(db,{id:duplicate.identity.id,op:'view'}).step,0)
 const copy=C.saveRebirth(db,{characterId:id,input:{...input,name:'Người mới'},sameId:false}).state
 A.equal(W.level(db,copy),0);A.equal(run('view').level,x.cap)
 C.saveRebirth(db,{characterId:id,input:{...input,name:'Đời mới'},sameId:true})
 A.equal(run('view').step,0)
}
console.log('PASS awakening')
