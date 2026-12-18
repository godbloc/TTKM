const A=require('node:assert/strict'),price=require('../core/assets/matrix-price.cjs')
for(const [x,k] of [[1,.6],[5,1],[9,1.4]]){
 const z=price(Array(16).fill(x),1000)
 A.equal(z.full.value,k*1000)
 A.equal(z.legacy.value,z.full.value)
}
for(let i=0;i<16;i++){
 const a=Array(16).fill(5);a[i]++
 const z=price(a,1000)
 A.equal(z.full.value,1006.25)
 A.equal(z.legacy.value,i>=8&&i<12?1025:1000)
}
for(const a of [[],Array(16).fill(10),[1,2,3,4],Array(16).fill(0)])A.throws(()=>price(a,10))
const m=require('../core/destiny/engine.cjs').matrix('asset-genesis-v1',['ASSET_ARMOR_01','ARMOR_01','0001-01-01T00:00:00.000Z','demo'])
const z=price(m,4021)
A.equal(z.full.value,4423.1)
A.equal(z.full.score,62.5)
A.equal(z.legacy.value,3920.475)
console.log('PASS matrix')
