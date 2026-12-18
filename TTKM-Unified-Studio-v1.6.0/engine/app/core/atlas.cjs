'use strict'
const data=Object.fromEntries(['places','sites','sects','estates','uan','lore','paths'].map(k=>[k,require('../../data/atlas/'+k+'.json')]))
const N=require('./npc-registry.cjs'),check=(ok,msg)=>{if(!ok)throw Error(msg)}
function place(id){const t=data.places.find(a=>a.id===id);check(t,'Sai địa danh');return t}
function preset(id){
 const t=place(id),i=Number(t.code.slice(-2))
 return {id:t.contactId,name:t.contact,role:t.role,locationId:id,autoBirth:true,gender:[2,5,7,12+1,15,21,24].includes(i)?'nu':'nam',worldYear:618,seed:7100+i,group:'WANDERER',level:40,cultivationTarget:20,sect:'',status:'CONCEPT',biography:t.personality||t.info,hook:t.quest||t.theme,note:'Dư Địa Chí · '+t.name+' · '+(t.draft?'Nhân vật Lab đề xuất':'Nhân vật từ Bát đề tự')+' · Ngày sinh và thông số giả lập',epic:{identity:{origin:t.name,region:t.region}}}
}
function extra(db){
 return db.prepare("SELECT 1 FROM main.sqlite_master WHERE name='atlas_sites'").get()?db.prepare('SELECT body FROM main.atlas_sites ORDER BY rowid').all().map(t=>JSON.parse(t.body)):[]
}
function add(db,v){
 place(v.place);check(['Tàn Cổ Động','Thiên Các','Địa Khố','Di tích'].includes(v.kind),'Loại điểm không hợp lệ')
 check(data.uan.some(u=>u.id===v.uan),'Chọn Uẩn 1–30')
 const t={place:v.place,kind:v.kind,uan:v.uan,custom:true}
 for(const k of ['name','history','v','c','result']){
  check(typeof v[k]==='string'&&v[k].trim()&&v[k].length<=(k==='name'?100:1200),'Thiếu hoặc quá dài · '+k);t[k]=v[k].trim()
 }
 check(t.v!==t.c,'Hai cách xử lý phải khác nhau')
 check(!data.sites.some(x=>x.name===t.name&&x.place===t.place),'Địa điểm đã có')
 t.id='SITE_'+require('node:crypto').randomUUID()
 db.exec('CREATE TABLE IF NOT EXISTS main.atlas_sites(id TEXT PRIMARY KEY,place TEXT,name TEXT,body TEXT,UNIQUE(place,name))')
 db.prepare('INSERT INTO main.atlas_sites VALUES(?,?,?,?)').run(t.id,t.place,t.name,JSON.stringify(t));return t
}
function bind(db,v){
 const t=place(v.place)
 check(N.registry(db).npcs.some(n=>n.id===v.npc&&n.status!=='ARCHIVED'),'Không tìm thấy hồ sơ Danh Nhân Chí')
 check(typeof v.link==='boolean','Chọn thao tác gắn hoặc gỡ')
 db.exec('CREATE TABLE IF NOT EXISTS main.atlas_witness(place TEXT,npc TEXT,PRIMARY KEY(place,npc))')
 db.prepare(v.link?'INSERT OR IGNORE INTO main.atlas_witness VALUES(?,?)':'DELETE FROM main.atlas_witness WHERE place=? AND npc=?').run(t.id,v.npc)
 return {place:t.id,npc:v.npc,link:v.link}
}
function people(db){
 const links=new Map()
 if(db.prepare("SELECT 1 FROM main.sqlite_master WHERE name='atlas_witness'").get())for(const r of db.prepare('SELECT * FROM main.atlas_witness').all()){
  if(!links.has(r.npc))links.set(r.npc,[])
  links.get(r.npc).push(r.place)
 }
 return N.registry(db).npcs.filter(n=>n.status!=='ARCHIVED').map(n=>({id:n.id,name:n.name,links:links.get(n.id)||[],role:n.role,locationId:n.locationId,origin:n.epic?.identity?.origin,sect:n.sect,dao:n.dao}))}
function local(n,t){return n.links.includes(t.id)||n.locationId===t.id||n.locationId===t.code||n.locationId===t.name||n.id===t.contactId||n.origin===t.name}
function catalog(db){
 const npcs=people(db)
 return {...data,npcs,sites:[...data.sites,...extra(db)],places:data.places.map(t=>({...t,residents:npcs.filter(n=>local(n,t))})),sects:data.sects.map(o=>({...o,members:npcs.filter(n=>[o.gate,o.name].includes(n.sect))}))}
}
function trial(db,v){
 const site=[...data.sites,...extra(db)].find(x=>x.id===v.site)
 check(site&&Object.hasOwn(data.paths,v.path),'Chọn điểm và con đường')
 const t=place(site.place),u=data.uan[site.uan-1],p={...data.paths[v.path],...require('../../data/atlas/practice.json')[v.path]?.[site.kind]},steps=v.steps??[]
 const n=people(db).find(x=>x.id===v.npc&&local(x,t))||(!v.npc||v.npc===t.contactId?{name:t.contact,id:t.contactId}:null)
 check(n,'Danh nhân chưa gắn với địa danh này')
 check(Array.isArray(steps)&&steps.length<=50,'Quá 50 thao tác')
 const log=[],choices=[],flip=(site.uan+Object.keys(data.paths).indexOf(v.path))%2
 let phase=0,attempt=0
 const speak=(who,text)=>log.push({id:log.length+1,parent:log.length||null,who,text})
 const source=t.quest&&t.branch.toUpperCase().includes(v.path)
 if(source)speak('Tích nhiệm vụ · '+t.contact,t.quest)
 speak(n.name,site.history)
 function options(){
  if(phase===0)return [['ask','Xin kể rõ việc cần làm.'],['observe','Ta sẽ tự xem dấu tích trước.']]
  if(phase===1)return flip?[['practice',p.good],['shortcut',p.bad]]:[['shortcut',p.bad],['practice',p.good]]
  if(phase===2)return flip?[['rush',site.v],['verify',site.c]]:[['verify',site.c],['rush',site.v]]
  if(phase===3)return [['reflect','Đối chiếu việc vừa làm với Vọng và Chân.']]
  return []
 }
 for(const a of steps){
  const opt=options().find(x=>x[0]===a);check(opt,'Sai thứ tự nhiệm vụ')
  speak('Bạn',opt[1])
  if(phase===0){speak(a==='ask'?n.name:'Ghi chép tại '+site.name,p.task);phase++}
  else if(phase===1){
   if(a==='shortcut'){speak(n.name,p.lesson);attempt++}
   else{speak(n.name,'Đã nhận chứng cứ “'+p.proof+'”. Còn chuyện ở '+site.name+', người sẽ xử trí thế nào?');phase++}
  }else if(phase===2){
   if(a==='rush'){speak('Vọng',u.vong+' · Hãy xét lại dấu tích.');attempt++}
   else{speak('Hệ quả',site.result);phase++}
  }else{speak(u.group,u.chan+' · '+u.verse);phase++}
 }
 return {site:site.id,place:t.id,npc:n.id,path:v.path,phase,attempt,log,options:options(),gift:p.gift,skill:p.skill,proof:phase>=2?p.proof:null,uan:u.id,insight:phase===4,points:phase===4?1:0}
}
module.exports={extra,catalog,trial,preset,add,bind,data}
