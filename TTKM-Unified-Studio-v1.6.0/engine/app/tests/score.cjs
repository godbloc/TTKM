const A=require('node:assert/strict'),score=require('../core/assets/score.cjs'),fs=require('node:fs')
let prev=0
for(let purity=0;purity<=100;purity++){
 const z=score('MATERIAL_01',{params:{purity}})
 A.equal(z.grade,['E','D','B','A','S'][Math.min(4,Math.floor(purity/20))])
 A.ok(z.value>=prev);prev=z.value
}
for(const p of Object.values(require('../core/assets/profiles.cjs'))){
 const m={weight:p.weight,durability:100}
 const q=score(p.id,m)
 A.deepEqual(q,score(p.id,{...m,value:1e8,grade:'S'}))
 A.ok(q.score>score(p.id,{...m,durability:0}).score)
 for(const f of p.fields)A.ok(q.score>score(p.id,{...m,params:{[f.id]:0}}).score)
}
A.equal(score('TRADE_01',{params:{utility:90,finish:80,tradable:false}}).value,null)
A.equal(score('QUEST_01',{}).score,null)
A.equal(score('DOCUMENT_01',{}).score,null)
new Function(fs.readFileSync(__dirname+'/../public/assets-library.html','utf8').split('<script>')[1].split('</script>')[0])
console.log('PASS score')
if(process.argv[2]){
 const rows=JSON.parse(fs.readFileSync(process.argv[2])).map(x=>({...x,...score(x.typeId,x.mechanism)}))
 A.equal(rows.length,85)
 rows.sort((a,b)=>(b.score??-1)-(a.score??-1))
 const lines=['Mã loại,Tên loại,Nhóm,Điểm,Hạng đề xuất,Giá đề xuất,Mua,Bán,Ghi chú']
 const types=require('../core/assets/catalog.cjs').types
 for(const x of rows)lines.push([x.typeId,types.find(t=>t.id===x.typeId).suffix,x.category,x.score,x.score==null?'':x.grade,x.value,x.buy,x.sell,x.reason].join(','))
 fs.writeFileSync(require('node:path').join(__dirname,'../../data/Diem_Assets.csv'),'\uFEFF'+lines.join('\r\n')+'\r\n')
 console.log(rows.filter(x=>x.score!=null).length,'scored')
}
