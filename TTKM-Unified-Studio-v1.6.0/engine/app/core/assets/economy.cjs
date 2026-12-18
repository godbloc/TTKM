'use strict'
const U=require('./population.cjs'),{integer,check}=U
// Chi phí trọn gói, số lượt trong ba lịch chơi.
const plan=[
 ['Ăn uống',15,3,3,3],['Trọ',30,1,1,1],['Di chuyển',20,1,2,4],
 ['Tu luyện',40,1,2,3],['Chữa thương',50,0,1,2],['Tu sửa',35,0,1,2],
 ['Thuê lò',80,0,1,2],['Học chiêu',120,0,0,1]
]
const insight=require('./insight.cjs')
const rates={CONSUMABLE:1,MATERIAL:2,TRADE:3,ARMOR:5,WEAPON:5,ACCESSORY:5,QUEST:null}
const safe=x=>integer(x,0,Number.MAX_SAFE_INTEGER)
module.exports=function(db,v,write){
 const char=U.location(v.char),shop=U.location(v.shop)
 check(char.startsWith('CHAR:')&&/^(SHOP|REGION):/.test(shop),'Kiểm tra mã nhân vật và tiệm')
 const exists=()=>db.prepare("SELECT 1 FROM builder.sqlite_schema WHERE name='eco_wallet'").get()
 const cash=id=>exists()?db.prepare('SELECT balance FROM builder.eco_wallet WHERE id=?').get(id)?.balance??0:0
 function change(id,n){
  const left=cash(id)+n
  check(left>=0,'Thiếu tiền tại '+id)
  db.prepare('INSERT OR REPLACE INTO builder.eco_wallet VALUES(?,?)').run(id,safe(left))
 }
 function quote(){
  const {op,genesisId}=v,n=integer(v.quantity,1,1000),buy=op==='BUY'
  check(buy||op==='SELL','Sai chiều giao dịch')
  const g=U.get(db,genesisId),rate=Object.hasOwn(rates,g.category)?rates[g.category]:3
  check(rate!==null&&g.innate.value>0,'Vật phẩm nhiệm vụ hoặc chưa định giá')
  const args={genesisId,location:shop},p=U.price(db,args),held=U.qty(db,g.id,char)
  check(p.policy,'Cần đặt định mức thị trường trong Manager')
  check((buy?p.stock:held)>=n,'Không đủ hàng')
  // Hai chiều dùng cùng mốc tồn cao hơn của từng bước thay đổi kho.
  let gross=0
  for(let i=0;i<n;i++){
   const line=U.price(db,args,p.stock+(buy?-i:i+1))
   gross+=buy?line.buy:line.sell
  }
  const tax=Math.ceil(safe(gross*rate)/100),net=buy?gross+tax:gross-tax
  check(net>0,'Giá trị quá nhỏ để giao dịch')
  return {op,genesisId,name:g.name,quantity:n,stock:p.stock,held,gross,rate,tax,net,delta:buy?-net:net}
 }
 if(!write){
  const history=exists()?db.prepare('SELECT body FROM builder.eco_log WHERE actor=? ORDER BY seq DESC LIMIT 30').all(char).map(x=>JSON.parse(x.body)):[]
  return {plan,rates,viewer:insight.profile(db,char),inspection:v.inspectId?insight.inspect(db,char,shop,v.inspectId):null,wallet:cash(char),merchant:cash(shop),treasury:cash('TAX'),history,
   markets:db.prepare('SELECT genesis FROM builder.asset_market WHERE location=? ORDER BY genesis LIMIT 500').all(shop).map(x=>x.genesis),
   quote:v.op?quote():null}
 }
 return U.tx(db,{...v,domain:'economy'},()=>{
  db.exec(`CREATE TABLE IF NOT EXISTS builder.eco_wallet(id TEXT PRIMARY KEY,balance INTEGER NOT NULL CHECK(balance>=0));
  CREATE TABLE IF NOT EXISTS builder.eco_log(seq INTEGER PRIMARY KEY,actor TEXT,body TEXT);
  CREATE INDEX IF NOT EXISTS builder.eco_actor ON eco_log(actor,seq)`)
  let r={op:v.op,tax:0}
  if(v.op==='APPRAISE'){
   const g=U.get(db,v.genesisId)
   insight.certify(db,g,char)
   r.name='Bảo Đồ Khảo Thí · '+g.name;r.delta=0;r.genesisId=g.id
  }else if(v.op==='OPEN'){
   const id=v.merchant===true?shop:char
   check(!db.prepare('SELECT 1 FROM builder.eco_wallet WHERE id=?').get(id),'Ví đã mở')
   r.delta=id===char?300:0
   r.issued=id===char?300:10000
   r.name='Vốn đầu '+id
   change(id,r.issued)
  }else if(v.op==='REWARD'){
   r.name='Thưởng hoạt động (quản trị)';r.delta=r.issued=integer(v.amount,1,10000);change(char,r.delta)
  }else if(v.op==='SERVICE'){
   const [name,cost]=plan[integer(v.index,0,plan.length-1)]
   r.name=name;r.delta=-cost
   change(char,-cost);change('SERVICE',cost)
  }else{
   r=quote()
   check(r.net===v.expected,'Giá đã đổi, hãy xem lại')
   const g=U.get(db,r.genesisId),buy=v.op==='BUY'
   change(char,r.delta);change(shop,buy?r.gross:-r.gross);change('TAX',r.tax)
   U.add(db,g,buy?shop:char,-r.quantity)
   U.add(db,g,buy?char:shop,r.quantity)
  }
  Object.assign(r,{at:Date.now(),char,shop,balance:cash(char),merchantBalance:cash(shop),actionId:v.actionId})
  db.prepare('INSERT INTO builder.eco_log(actor,body) VALUES(?,?)').run(char,JSON.stringify(r))
  return r
 })
}
