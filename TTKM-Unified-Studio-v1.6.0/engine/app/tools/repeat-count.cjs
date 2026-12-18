// Exact count of (matrix, repeated word) pairs. Each subset forces equalities
// on cells in matching positions. Count free connected components via union-find.
const fs=require('node:fs'),path=require('node:path')
const U=require('../core/assets/population.cjs')
const cells=U.cells
const a=Array(20).fill(0n),choose=(n,k)=>k===0?1n:choose(n-1,k-1)*BigInt(n)/BigInt(k)
function walk(start,first,labels,count,k){
 if(k>0)a[k]+=9n**BigInt(count)
 for(let j=start;j<19;j++){
  const next=labels.slice()
  let c=count
  if(first)for(let i=0;i<4;i++){
   const x=next[first[i]],y=next[cells[j][i]]
   if(x!==y){c--;for(let t=0;t<16;t++)if(next[t]===x)next[t]=y}
  }
  walk(j+1,first||cells[j],next,c,k+1)
 }
}
walk(0,null,Array.from({length:16},(_,i)=>i),16,0)
for(let k=19;k>=1;k--)for(let j=k+1;j<=19;j++)a[k]-=choose(j,k)*a[j]
if(a.reduce((v,x,i)=>v+BigInt(i)*x,0n)!==19n*9n**16n)throw Error('count')
for(let i=18;i>=2;i--)a[i]+=a[i+1]
a[0]=a[1]=9n**16n
fs.writeFileSync(path.join(__dirname,'../../data/assets/repeat-count.json'),JSON.stringify(a.map(Number)))
console.log(a.map((n,k)=>[k,Number(a[0])/Number(n)]))
