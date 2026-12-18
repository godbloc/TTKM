'use strict'
const fs=require('node:fs'),path=require('node:path')
const factors={E:1,D:1.5,B:2.5,A:4,S:7}
const groups=new Map()
// Only the first three fields are used. Quoted notes follow the price fields.
for(const row of fs.readFileSync(path.join(__dirname,'../../../data/Bang_gia.csv'),'utf8').trim().split(/\r?\n/).slice(1)){
 const [key,base,tax]=row.split(',')
 if(!/^[A-Z]+$/.test(key)||groups.has(key)||!/^\d+$/.test(base)||
   (key==='QUEST'?base!=='0'||tax!=='':+base<=0||!/^\d{1,2}%$/.test(tax)))throw Error('Sai bảng giá '+key)
 groups.set(key,{base:+base,rate:tax?parseInt(tax,10):null})
}
function evaluate(category,grade){
 if(!groups.has(category)||!Object.hasOwn(factors,grade))throw Error('Sai nhóm hoặc phẩm')
 const {base,rate}=groups.get(category),factor=factors[grade]
 const value=Math.round(base*factor)
 const buy=Math.ceil(value*1.15),sell=Math.floor(value*.85)
 return {category,grade,base,factor,value,rate,
  buy:rate===null?null:buy+Math.ceil(buy*rate/100),
  sell:rate===null?null:sell-Math.ceil(sell*rate/100)}
}
const table=Object.fromEntries([...groups.keys()].map(k=>[k,Object.fromEntries(Object.keys(factors).map(g=>[g,evaluate(k,g)]))]))
module.exports={evaluate,table}
if(require.main===module){
 console.log('Nhóm,Phẩm,Gốc nhóm,Hệ số,Giá phẩm,Thuế %,Mua gồm thuế,Bán sau thuế')
 for(const group of Object.values(table))for(const q of Object.values(group))
 console.log([q.category,q.grade,q.base,q.factor,q.value,q.rate,q.buy,q.sell].join(','))
}
