const assert=require('node:assert/strict'),{evaluate,table}=require('../core/assets/appraisal.cjs')
const rows=require('fs').readFileSync(__dirname+'/../../data/Bang_gia.csv','utf8').trim().split(/\r?\n/).slice(1)
assert.equal(rows.length,11)
for(const row of rows){
 const [k,b,,buy,sell]=row.split(',')
 const e=evaluate(k,'E')
 assert.deepEqual([e.value,e.buy,e.sell],[+b,buy?+buy:null,sell?+sell:null])
 let last=0
 for(const g of ['E','D','B','A','S']){
  const x=table[k][g]
  if(k==='QUEST')assert.deepEqual([x.value,x.buy,x.sell],[0,null,null])
  else assert(x.value>last&&x.buy>x.value&&x.sell<x.value&&x.sell>0)
  last=x.value
 }
}
assert.throws(()=>evaluate('ARMOR','C'))
assert.throws(()=>evaluate('BAD','E'))
console.log('55 OK')
const script=require('fs').readFileSync(__dirname+'/../public/assets-lab.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(script)
const fields={type:{value:'ARMOR_01'},grade:{value:'S'},value:{value:0},valuation:{},refPrice:{}}
const assess=new Function('$','reg','assetScore','payload','document',script.slice(script.indexOf('function assess('),script.indexOf("$('refPrice').onclick"))+';return assess')(id=>fields[id],{profiles:require('../core/assets/profiles.cjs'),types:[{id:'ARMOR_01',category:'ARMOR'}],appraisals:table},require('../public/equipment-price.js').assetScore,()=>({mechanism:{weight:4,durability:100}}),{querySelectorAll:()=>[]})
assess(true)
assert.equal(fields.value.value,4021)
assert.equal(fields.grade.value,'A')
fields.grade.value='E'
assess()
assert.equal(fields.grade.value,'E')
assert.match(fields.valuation.textContent,/Hạng A/)
