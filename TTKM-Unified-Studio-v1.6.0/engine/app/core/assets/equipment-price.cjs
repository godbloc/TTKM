'use strict'
const profiles=require('./profiles.cjs'),calc=require('../../public/equipment-price.js'),{evaluate}=require('./appraisal.cjs')
function price(typeId,grade,mechanism){
 const p=profiles[typeId]
 if(!Object.hasOwn(profiles,typeId))throw Error('Sai chủng loại')
 return calc(p,evaluate(p.category,grade),mechanism)
}
module.exports={price,profiles}
if(require.main===module){
 console.log('Mã,Loại,Phẩm,kg,Độ bền,Chỉ số 1,Điểm 1,% 1,Chỉ số 2,Điểm 2,% 2,Chỉ số 3,Điểm 3,% 3,Điểm chuẩn,TB nhóm,Hệ số loại,Gốc nhóm,Hệ số phẩm,Giá chuẩn,Mua,Bán')
 for(const p of Object.values(profiles))for(const grade of ['E','D','B','A','S']){
 const q=price(p.id,grade)
 console.log([p.id,p.name,grade,p.weight,100,...p.fields.flatMap(f=>[f.label,f.default,f.share]),p.budget.toFixed(2),p.mean.toFixed(5),q.type.toFixed(5),q.base,q.factor,q.value,q.buy,q.sell].join(','))
 }
}
