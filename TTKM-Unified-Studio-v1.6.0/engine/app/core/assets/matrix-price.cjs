'use strict'
// Matrix quality is independent of the definition's grade.
module.exports=function matrixPrice(input,base){
 if(!Array.isArray(input)||!(input.length===16||input.length===4&&input.every(r=>Array.isArray(r)&&r.length===4)))throw Error('Cần ma trận 4×4')
 const m=input.length===16?Array.from(input):input.flat()
 if(m.length!==16||m.some(x=>!Number.isInteger(x)||x<1||x>9))throw Error('Ô ma trận phải từ 1 tới 9')
 if(!Number.isFinite(base)||base<0||base>1e9)throw Error('Giá gốc ngoài giới hạn')
 const sum=a=>a.reduce((s,x)=>s+x,0),round=x=>Math.round(x*1000)/1000
 const rows=[0,4,8,12].map(i=>sum(m.slice(i,i+4)))
 function result(total,n){
  const score=100*(total-n)/(8*n),factor=1+.4*(total-5*n)/(4*n)
  const value=Math.min(1e9,round(base*factor))
  return {total,score,grade:['E','D','B','A','S'][Math.min(4,Math.floor(score/20))],factor,value,delta:round(value-base)}
 }
 return {base,rows,full:result(sum(rows),16),legacy:result(rows[2],4)}
}
