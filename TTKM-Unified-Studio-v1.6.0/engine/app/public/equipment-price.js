'use strict'
function equipmentPrice(profile,quote,m={}){
 if(profile.category!==quote.category)throw Error('Sai nhóm')
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 function number(v,min,max){
  if(!Number.isFinite(v)||v<min||v>max)throw Error('Kiểm tra thông số')
  return v
 }
 const weight=number(m.weight??profile.weight,.001,10000)
 const durability=number(m.durability??100,0,1000000)
 const parts=profile.fields.map(f=>{
  const x=number(m.params?.[f.id]??f.default,0,100)
  if(!Number.isInteger(x))throw Error('Cần điểm nguyên')
  return {label:f.label,x,points:x*f.share/100}
 })
 const points=parts.reduce((s,p)=>s+p.points,0)
 const type=profile.budget/profile.mean
 const stats=1+.7*(points/profile.budget-1)
 const wear=.75+.25*clamp(durability/100,0,1.5)
 const mass=1+.08*clamp(1-weight/profile.weight,-1,1)
 const value=Math.round(quote.base*quote.factor*type*stats*wear*mass)
 const buy=Math.ceil(value*1.15),sell=Math.floor(value*.85)
 return {...quote,type,stats,wear,mass,points,parts,value,
 buy:buy+Math.ceil(buy*quote.rate/100),sell:sell-Math.ceil(sell*quote.rate/100)}
}
if(typeof module!=='undefined')module.exports=equipmentPrice

// Score first. Neither the declared grade nor the entered value is an input.
function assetScore(reg,item){
 const {category:c,typeId,mechanism:m}=item,p=reg.profiles[typeId],a=m.params||{}
 if(c==='QUEST')return {score:null,grade:null,value:null,reason:'Nhiệm vụ · cấm giao dịch'}
 const parts=[]
 function num(x,max=100){
  if(!Number.isFinite(x)||x<0||x>max)throw Error('Thông số ngoài giới hạn')
  return x
 }
 const add=(label,v)=>parts.push({label,v})
 if(p){
  if(p.category!==c)throw Error('Sai nhóm')
  for(const f of p.fields)add(f.label,.85*num(a[f.id]??f.default)*f.share/100)
  add('Bền',Math.min(10,num(m.durability,1e6)/10))
  if(num(m.weight,10000)<.001)throw Error('Thiếu khối lượng')
  add('Khối lượng',5*Math.min(1,p.weight/m.weight))
 }else if(c==='MATERIAL')add('Tinh khiết',num(a.purity??50))
 else if(c==='CONSUMABLE'||c==='TALISMAN'){
  const units=num(m.amount,1e6)*num(a.charges??1)
  if(!units||!['HP','MP','SP'].includes(m.resource))return {score:null,reason:'Chưa có lượng hồi trực tiếp'}
  add('Hiệu lực',100*units/(units+20*(1+num(m.cooldown,86400)/60)))
 }else{
  const rubrics={TOOL:['Hiệu suất','Độ chính xác'],FURNITURE:['Tiện ích','Chế tác'],DOCUMENT:['Nội dung','Toàn vẹn'],TRADE:['Chất lượng','Độ hiếm']}
  const labels=rubrics[c]
  if(!labels)throw Error('Sai nhóm')
  if([a.utility,a.finish].some(x=>x==null||x===-1))return {score:null,reason:'Thiếu điểm '+labels.join(' / ')}
  add(labels[0],num(a.utility)*(c==='TOOL'?.5:.6))
  add(labels[1],num(a.finish)*.4)
  if(c==='TOOL')add('Bền',Math.min(10,num(m.durability,1e6)/10))
 }
 const score=Math.round(parts.reduce((s,b)=>s+b.v,0)*100)/100
 const grades=['E','D','B','A','S'],group=reg.appraisals[c]
 const grade=grades[Math.min(4,Math.floor(score/20))]
 const anchors=[[0,.5],...grades.map((g,i)=>[10+20*i,group[g].factor]),[100,8.5]]
 const i=anchors.findIndex(([x],i)=>i>0&&x>=score)
 const [l,b]=anchors[i-1],[r,d]=anchors[i]
 const factor=b+(score-l)*(d-b)/(r-l)
 const {base,rate}=group[grade]
 if(c==='TRADE'&&a.tradable===false)return {score,grade,parts,value:null,reason:'Khóa giao dịch'}
 const value=Math.round(base*factor+1e-9),buy=Math.ceil(value*1.15),sell=Math.floor(value*.85)
 return {score,grade,parts,factor,value,buy:buy+Math.ceil(buy*rate/100),sell:sell-Math.ceil(sell*rate/100)}
}
if(typeof module!=='undefined')module.exports.assetScore=assetScore
