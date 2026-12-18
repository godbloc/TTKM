'use strict'
const K=require('./karma.cjs'),Z=require('node:zlib'),U=require('./assets/population.cjs')
function has(db){return db.prepare("SELECT 1 FROM main.sqlite_master WHERE type='table' AND name='karma_runs'").get()}
function latest(db){return has(db)&&db.prepare('SELECT id,head FROM main.karma_runs ORDER BY id DESC LIMIT 1').get()}
function load(db,id){
 if(!has(db))return null
 const row=db.prepare('SELECT body FROM main.karma_runs WHERE id=?').get(id)
 return row?JSON.parse(Z.gunzipSync(row.body)):null
}
function catalog(db){
 const actors=[]
 for(const n of require('./npc-registry.cjs').registry(db).npcs){
  const board=n.ttkm?.state?.destiny?.finalMatrix?.flat().join('')
  if(board)actors.push({id:n.id,name:n.name,board})
 }
 const H=require('./portraits.cjs')
 for(const n of H.list(db)){
  const board=H.one(db,n.id).ttkm.state.destiny?.finalMatrix?.flat().join('')
  if(board)actors.push({id:n.id,name:n.name,board,player:true})
 }
 const assets=db.prepare("SELECT 1 FROM builder.sqlite_master WHERE name='asset_genesis'").get()?db.prepare('SELECT id,matrix FROM builder.asset_genesis LIMIT 10000').all().map(r=>({id:r.id,board:U.unpack(r.matrix).join('')})):[]
 const head=latest(db)
 return {actors,assets,rules:K.rules,sample:K.sample,revision:head?.id||0,last:head?JSON.parse(head.head).next:null}
}
function processRun(db,v,save){
 const last=latest(db),prev=last&&JSON.parse(last.head)
 if(save&&v.revision!==(last?.id||0))throw Error('Lịch đã thay đổi, tải lại trước khi ghi')
 const s=v.scenario
 if(JSON.stringify(s||{}).length>300000)throw Error('Kịch bản quá lớn')
 K.validate(s)
 if(v.resume){
  if(!prev||v.revision!==last.id||s.day!==prev.next.day)throw Error('Ngày hoặc phiên tiếp nối không khớp')
  for(const a of prev.next.actors){
   const b=s.actors.find(t=>t.id===a.id)
   if(!b||b.x!==a.x||b.y!==a.y||b.board!==a.board)throw Error('Cần giữ nhân vật, vị trí và Tiên Bàn khi chạy tiếp')
  }
 }
 const out=K.run(s,v.resume?prev.threads:[],v.enabled!==false)
 if(!save)return out
 if(v.enabled===false)throw Error('Chỉ ghi lượt bật nghiệp lực')
 const next=structuredClone(s)
 next.day=s.until+1;next.until=next.day+Math.min(36500,s.until-s.day)
 for(const a of next.actors){const {x,y}=out.positions[a.id];Object.assign(a,{x,y})}
 for(const p of next.anchors)if(out.routes.some(r=>r.to===p.id))p.end=Math.min(s.until,p.end)
 const body=Z.gzipSync(JSON.stringify({scenario:s,out,parent:v.resume?last.id:null}))
 db.exec('BEGIN IMMEDIATE')
 try{
  db.exec('CREATE TABLE IF NOT EXISTS main.karma_runs(id INTEGER PRIMARY KEY,head TEXT,body BLOB NOT NULL); CREATE TABLE IF NOT EXISTS main.karma_people(person TEXT,run INTEGER,PRIMARY KEY(person,run))')
  if((latest(db)?.id||0)!==v.revision)throw Error('Xung đột phiên')
  db.exec('UPDATE main.karma_runs SET head=NULL WHERE head IS NOT NULL')
  const id=Number(db.prepare('INSERT INTO main.karma_runs(head,body) VALUES(?,?)').run(JSON.stringify({next,threads:out.threads}),body).lastInsertRowid)
  const add=db.prepare('INSERT INTO main.karma_people VALUES(?,?)')
  for(const a of s.actors)add.run(a.id,id)
  db.exec('COMMIT')
  return {id,bytes:body.length,next,out}
 }catch(e){db.exec('ROLLBACK');throw e}
}
function history(db,person){
 if(!has(db))return []
 return person?db.prepare('SELECT run AS id FROM main.karma_people WHERE person=? ORDER BY run DESC LIMIT 30').all(person):db.prepare('SELECT id FROM main.karma_runs ORDER BY id DESC LIMIT 30').all()
}
module.exports={catalog,load,processRun,history}
