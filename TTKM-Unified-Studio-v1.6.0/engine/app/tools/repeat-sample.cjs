const {cells}=require('../core/assets/population.cjs')
const hist=Array(20).fill(0),m=new Uint8Array(16),freq=new Uint8Array(6561),keys=new Uint16Array(19)
let seed=910231
const n=5000000
for(let i=0;i<n;i++){
 for(let j=0;j<16;j++){
  seed=(seed+0x6D2B79F5)|0
  let t=Math.imul(seed^seed>>>15,1|seed)
  t^=t+Math.imul(t^t>>>7,61|t)
  m[j]=Math.floor(((t^t>>>14)>>>0)*9/4294967296)
 }
 let max=1
 for(let j=0;j<19;j++){
  const r=cells[j],x=m[r[0]]*729+m[r[1]]*81+m[r[2]]*9+m[r[3]]
  keys[j]=x;max=Math.max(max,++freq[x])
 }
 hist[max]++
 for(let j=0;j<19;j++)freq[keys[j]]=0
}
console.log(hist)
