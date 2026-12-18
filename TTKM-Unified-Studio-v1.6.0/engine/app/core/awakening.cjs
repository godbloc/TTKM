'use strict'
const E=require('./engine.cjs'),crypto=require('node:crypto')
const paths={
 'Binh Đạo':['BINH','Binh','Điểm Binh','Chọn người phù hợp từng vị trí từ các hồ sơ đã lưu.',['Điểm quân','Giữ tuyến','Điều viện','Hợp đội','Hội quân']],
 'Thương Đạo':['THUONG','Thương','Tuệ Nhãn','Nhìn phẩm quý hiếm và giá sưu tầm trước khi mua tại Ty Hộ.',['Kiểm hàng','Tính lãi','Định giá','Cân thuế','Đối sổ']],
 'Văn Đạo':['VAN','Văn','Giải Nghĩa','Đọc điều kiện còn thiếu của các chiêu chưa học.',['Đọc giản','Đối chiếu','Phục nguyên','Hiệu đính','Hợp quyển']],
 'Võ Đạo':['VO','Võ','Quan Kình','Phân tích kháng tính của đối thủ để chọn hành có lợi.',['Đếm nhịp','Vận lực','Giữ sức','Liên chiêu','Điều tức']],
 'Đạo Đồ':['DAO','Hành','Vọng Khí','Dự báo Tượng và cặp Đạo theo thời gian trong thế giới.',['Định hướng','Đếm bước','Định giờ','Chuyển trạm','Quy trình']]
}
const benefit={
 BINH:['Chọn tiên phong theo công','Thêm hộ vệ theo sinh lực','Thêm trinh sát theo né tránh'],
 THUONG:['Thấy phẩm và giá sưu tầm','Thấy số Cục trùng tối đa và hệ số','Đọc chuỗi số trùng cùng vị trí các Cục'],
 VAN:['Tra 3 chiêu gần đủ điều kiện','Tra 8 chiêu','Tra toàn bộ chiêu chưa học'],
 VO:['Biết hành kháng thấp nhất','So ba hành kháng thấp nhất','So đủ năm hành và lực công của bản thân'],
 DAO:['Xem trước 1 ngày','Xem trước 3 ngày','Xem trước 5 ngày']
}
function check(ok,msg){if(!ok)throw Error(msg)}
function load(db,id){
 check(typeof id==='string'&&id.length<=100,'Thiếu ID')
 const row=db.prepare('SELECT body FROM character_drafts WHERE id=?').get(id)
 check(row,'Hãy lưu nhân vật trước')
 const s=E.validateProfile(JSON.parse(row.body))
 check(s.identity.id===id&&s.destiny?.sealed,'Thiếu Phong Mệnh')
 require('./database.cjs').verifySeal(db,s)
 return s
}
const table=db=>db.prepare("SELECT 1 FROM main.sqlite_schema WHERE name='awakening'").get()
function record(db,id){return table(db)&&db.prepare('SELECT * FROM main.awakening WHERE id=?').get(id)}
function reset(db,id){if(table(db))db.prepare('DELETE FROM main.awakening WHERE id=?').run(id)}
function level(db,s){
 const row=record(db,s.identity.id)
 return row&&row.path===s.mind.path?Math.max(0,row.step-2):0
}
function challenge(id,key,i){
 const h=crypto.createHash('sha256').update(JSON.stringify([id,key,i])).digest()
 const a=12+h[0]%20,b=2+h[1]%7,c=2+h[2]%5
 const q={
 BINH:[[`Có ${b} đội, mỗi đội ${a} người. Tổng quân số?`,a*b],[`Tuyến có ${a} người, rút ${b}. Còn bao nhiêu?`,a-b],[`${b} đội mỗi đội ${a} người, thêm ${c} người. Tổng?`,a*b+c],[`Chia đều ${a*c} người vào ${c} đội. Mỗi đội?`,a],[`${b} đội cần đủ ${a} người mỗi đội. Đã có ${c} người. Cần thêm?`,a*b-c]],
 THUONG:[[`${b} kiện, mỗi kiện ${a} món. Tổng số món?`,a*b],[`Mua ${b} món giá ${a}, bán mỗi món giá ${a+c}. Lãi bao nhiêu đồng?`,b*c],[`Vật có giá nền ${a*10} đồng, hệ số 1,5. Giá sưu tầm?`,a*15],[`Doanh thu ${a*100} đồng, thuế ${b}%. Tiền thuế?`,a*b],[`Vốn ${a*10} đồng, mua ${b} món giá ${c}, thu thêm ${a} đồng. Còn bao nhiêu?`,a*11-b*c]],
 VAN:[[`Đọc từ trang ${a} đến ${a+b}, tính cả hai đầu. Bao nhiêu trang?`,b+1],[`Bản gốc có ${a} dòng, bản chép còn ${a-b}. Thiếu mấy dòng?`,b],[`Điền số kế tiếp của dãy cách đều ${a}, ${a+c}, ${a+2*c}.`,a+3*c],[`Hai bản có ${a} và ${b} câu, trùng 2 câu. Có bao nhiêu câu riêng biệt?`,a+b-2],[`${c} quyển mỗi quyển ${a} trang. Mất ${b} trang, còn bao nhiêu?`,a*c-b]],
 VO:[[`Mỗi lượt ${b} nhịp. Sau ${c} lượt có bao nhiêu nhịp?`,b*c],[`Nội lực ${a}, vận công tốn ${b}. Còn bao nhiêu?`,a-b],[`Có ${a} thể lực, mỗi chiêu tốn ${c}. Dùng tối đa mấy lần?`,Math.floor(a/c)],[`${b} chiêu tốn ${c} mỗi chiêu. Hồi 2 sau chuỗi. Hao thực?`,b*c-2],[`Có ${a} nội lực, hồi ${b} mỗi lượt trong ${c} lượt, không giới hạn. Tổng?`,a+b*c]],
 DAO:[[`Đi ${a} bước đông rồi ${b} bước tây. Cách gốc mấy bước?`,a-b],[`Qua ${b} trạm, mỗi chặng ${a} bước. Tổng sau ${b} chặng?`,a*b],[`Bắt đầu giờ 0, sau ${a+b} giờ là mấy giờ theo vòng 24?`,(a+b)%24],[`Qua ${c} chặng, mỗi chặng ${a} phút, nghỉ ${b} phút một lần. Tổng phút?`,a*c+b],[`Vòng 60 Tượng bắt đầu từ 1. Từ Tượng ${a} tiến ${b*10} bước đến Tượng nào?`,(a+b*10-1)%60+1]]
 }[key][i]
 return {question:q[0],answer:q[1]}
}
function status(db,s){
 const id=s.identity.id,row=record(db,id),path=row?.path??s.mind.path
 check(Object.hasOwn(paths,path),'Chọn Ngũ Đạo và lưu hồ sơ trước')
 const [key,line,name,desc,tasks]=paths[path],step=row?.step??0
 const score=row?.score??E.snapshot({state:s,balanceMode:'natural'}).astro.talentSystem.paths.find(t=>t.key===key).score
 const cap=score>=36?3:score>=24?2:1
 const active=path===s.mind.path
 return {id,key,line,name,desc,tasks,step,score,cap,active,level:level(db,s),benefits:benefit[key],
 question:active&&step<cap+2?challenge(id,key,step).question:null}
}
function run(db,v){
 const s=load(db,v.id),x=status(db,s)
 if(v.op==='view')return x
 if(v.op==='use'){
  check(x.level>0,'Chưa thức tỉnh hoặc sai dòng')
  return {...x,result:use(db,s,x,v)}
 }
 check(v.op==='answer'&&x.question&&v.step===x.step&&v.key===x.key,'Nhiệm vụ không còn hiệu lực')
 check(v.answer===challenge(x.id,x.key,x.step).answer,'Chưa đúng, hãy thử lại')
 db.exec('CREATE TABLE IF NOT EXISTS main.awakening(id TEXT PRIMARY KEY,path TEXT NOT NULL,score INTEGER NOT NULL,step INTEGER NOT NULL CHECK(step BETWEEN 1 AND 5))')
 const r=x.step===0?db.prepare('INSERT OR IGNORE INTO main.awakening VALUES(?,?,?,1)').run(x.id,s.mind.path,x.score):
 db.prepare('UPDATE main.awakening SET step=step+1 WHERE id=? AND step=? AND path=?').run(x.id,x.step,s.mind.path)
 check(r.changes===1,'Tải lại tiến độ')
 return status(db,s)
}
function use(db,s,x,v){
 const n=x.level
 if(x.key==='THUONG')return ['Mở Ty Hộ, chọn đúng hồ sơ và Genesis ID, bấm Dùng Tuệ Nhãn.']
 if(x.key==='VAN')return E.skillInspect(s).filter(t=>!t.learned).map(t=>({t,needs:t.checks.filter(c=>!c[1])})).sort((a,b)=>a.needs.length-b.needs.length).slice(0,[0,3,8,9999][n]).map(({t,needs})=>t.name+' · '+(needs.map(([k,ok,a,b])=>k+' '+a+' → '+b).join(', ')||'Đủ điều kiện'))
 const stats=t=>E.journey({state:t,worldMinute:0}).combatStats
 if(x.key==='BINH'){
  check(Array.isArray(v.team)&&v.team.length>0&&v.team.length<=8,'Chọn 1–8 người')
  const team=[...new Set(v.team)].map(id=>{const t=load(db,id);return {name:t.identity.displayName||t.identity.name,stats:stats(t)}})
  return [['ATK','Tiên phong'],['HP','Hộ vệ'],['AVD','Trinh sát']].slice(0,Math.min(n,team.length)).map(([k,title])=>{
   team.sort((a,b)=>b.stats[k]-a.stats[k]);const best=team.shift()
   return title+' · '+best.name+' · '+k+' '+best.stats[k].toFixed(2)
  })
 }
 if(x.key==='VO'){
  const opp=stats(load(db,v.target)),own=stats(s)
  return Object.entries(opp.ERES).sort((a,b)=>a[1]-b[1]).slice(0,2*n-1).map(([el,value])=>el+' · Kháng '+value.toFixed(2)+(n===3?' · Công của ta '+own.EATK[el].toFixed(2):''))
 }
 check(Number.isSafeInteger(v.minute)&&v.minute>=0&&v.minute<=1e9,'Phút thế giới không hợp lệ')
 return Array.from({length:2*n-1},(_,i)=>{
  const worldMinute=v.minute+1440*(i+1),c=E.journey({state:s,worldMinute,links:require('./database.cjs').affinityLinks(db,s.identity.id)}).celestial
  const best=[...c.candidates].sort((a,b)=>b.score-a.score)[0]
  return 'Ngày +'+(i+1)+' · Tượng '+c.tuongId+' · Cặp Đạo '+best.daoPairId+' · Điểm '+best.score.toFixed(3)
 })
}
module.exports={run,level,reset,challenge,paths}
