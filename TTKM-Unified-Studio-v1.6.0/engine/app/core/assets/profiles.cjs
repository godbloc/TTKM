'use strict'
const types=require('./catalog.cjs').types
const weapons=require('../equipment.cjs').reference().types
// Reference points, followed by relative importance in percent.
const presets={
 ARMOR:[
 [90,65,25,55,30,15],[45,81,68,20,50,30],[62,56,35,50,35,15],
 [48,35,65,45,15,40],[32,28,90,20,15,65],[28,44,77,20,30,50],[70,42,38,60,25,15]],
 ACCESSORY:[
 [80,65,48,50,35,15],[72,36,70,50,10,40],[52,60,62,25,40,35],
 [32,58,55,15,50,35],[40,72,48,20,55,25],[65,35,58,45,15,40],[55,88,35,25,65,10]]
}
const labels={
 WEAPON:{physicalBase:'Lực cơ bản',sharpness:'Độ sắc',flexibility:'Linh hoạt'},
 ARMOR:{defense:'Phòng ngự',ward:'Kháng tính',mobility:'Cơ động'},
 ACCESSORY:{focus:'Tụ khí',protection:'Hộ thân',recovery:'Hồi phục'}
}
const profiles={}
for(const t of types.filter(t=>t.mode==='EQUIP')){
 const category=t.category
 let row
 if(category==='WEAPON'){
  const [a,b,c]=weapons.find(w=>w.id===t.weaponTypeId).dyn
  row=[20+80*a,100*b,100*c,40,30,30]
 }else row=presets[category][Number(t.id.split('_')[1])-1]
 const fields=Object.entries(labels[category]).map(([id,label],i)=>({
  id,label,kind:'number',min:0,max:100,default:Math.round(row[i]),share:row[i+3]
 }))
 const budget=fields.reduce((s,f)=>s+f.default*f.share,0)/100
 profiles[t.id]={id:t.id,name:t.suffix,category,weight:t.weight,fields,budget}
}
for(const p of Object.values(profiles)){
 const group=Object.values(profiles).filter(t=>t.category===p.category)
 p.mean=group.reduce((s,t)=>s+t.budget,0)/group.length
}
module.exports=profiles
