const A=require('node:assert/strict'),{price,profiles}=require('../core/assets/equipment-price.cjs')
A.equal(Object.keys(profiles).length,38)
for(const p of Object.values(profiles)){
 A.equal(p.fields.reduce((s,f)=>s+f.share,0),100)
 let last=0
 for(const grade of ['E','D','B','A','S']){
  const q=price(p.id,grade)
  A.ok(q.value>last&&q.sell<q.value&&q.buy>q.value)
  A.ok(Math.abs(q.stats-1)<1e-8)
  for(const f of p.fields){
   const cost=n=>price(p.id,grade,{params:{[f.id]:n}}).value
   A.ok(cost(0)<q.value&&q.value<cost(100))
   A.throws(()=>cost(-1))
  }
  A.ok(price(p.id,grade,{durability:50}).value<q.value)
  A.ok(price(p.id,grade,{weight:p.weight*2}).value<q.value)
  last=q.value
 }
}
console.log('PASS 190')
