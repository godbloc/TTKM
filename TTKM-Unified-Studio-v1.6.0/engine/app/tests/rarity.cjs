const u=require('../core/assets/population.cjs'),r=require('../core/assets/rarity.cjs'),assert=require('node:assert/strict')
for(const [s,k,level] of [['4488123567912345',1,0],['1234567812345678',2,1],['1234123412345678',3,2],['1234123412341212',4,3],['4488'.repeat(4),5,4],['1111111111156789',7,5],['4848'.repeat(4),11,6],['8'.repeat(16),19,7]]){
 const z=r(u.culs(u.pack([...s].map(Number))).map(c=>c.numbers.join('')),1000)
 assert.equal(z.k,k);assert.equal(z.level,level);assert.equal(z.collector,z.factor*1000)
 if(k===19)assert.equal(z.odds,9**15)
}
console.log('PASS 8 tiers')
