'use strict';
const W=require('./index.cjs');
const num=(min,max)=>({type:'number',min,max}),ref=(node,port)=>({ref:{node,port}}),val=value=>({value});
const node=(id,kind,config,inputs,x,y,label)=>({id,kind,config,inputs,position:{x,y},label});
function demo(cat=W.catalogs()){
 return {format:'TTKM.WorldGraph',graphVersion:1,id:'market-world',name:'Lưu Ly Trấn · Market pilot',worldCatalogHash:cat.world.catalogHash,clock:{start:'0620-01-01T00:00:00.000Z',tickMs:3600000,seed:41},state:{schema:{supply:num(0,1000000),demand:num(0,1000000),pressure:num(0,2),shortageSeverity:num(0,1),damage:num(0,1000000)},initial:{supply:10,demand:16,pressure:0,shortageSeverity:0,damage:0}},routes:[
 {topic:'world.market.tick',payload:{supply:num(0,1000000),demand:num(0,1000000)},nodes:[
 node('trigger','event',{}, {},30,70,'Market tick'),
 node('pressure','extension.call',{functionId:'ext.world.market.pressure',packageVersion:'1.0.0'},{supply:ref('trigger','supply'),demand:ref('trigger','demand')},300,30,'Market pressure'),
 node('setPressure','state.set',{key:'pressure'},{value:ref('pressure','pressure')},590,30,'Commit pressure'),
 node('setSupply','state.set',{key:'supply'},{value:ref('trigger','supply')},300,215,'Commit supply'),
 node('setDemand','state.set',{key:'demand'},{value:ref('trigger','demand')},300,365,'Commit demand'),
 node('dispatch','addon.dispatch',{topic:'world.market.tick'},{supply:ref('trigger','supply'),demand:ref('trigger','demand')},590,250,'Shortage rule'),
 node('accept','proposal.accept',{topics:['world.market.shortage.proposed'],delayTicks:1},{proposals:ref('dispatch','proposals')},880,250,'Accept shortage')
 ]},
 {topic:'world.market.shortage.proposed',payload:{pressure:num(0,2),severity:num(0,1)},nodes:[
 node('trigger','event',{}, {},30,70,'Accepted shortage'),
 node('writeSeverity','state.set',{key:'shortageSeverity'},{value:ref('trigger','severity')},320,70,'Commit shortage severity')
 ]},
 {topic:'world.combat.calculate',payload:{power:num(0,1000000),absorb:num(0,1000000),reflect:num(0,1000000)},nodes:[
 node('trigger','event',{}, {},30,70,'Combat request'),
 node('calculate','sdk.call',{functionId:'ttkm.combat.resolveElementalDamage',functionVersion:1},{P:ref('trigger','power'),A:ref('trigger','absorb'),R:ref('trigger','reflect')},300,70,'Native SDK damage'),
 node('writeDamage','state.set',{key:'damage'},{value:ref('calculate','damage')},590,70,'Store demo result')
 ]}
 ],schedules:[{id:'market-clock',topic:'world.market.tick',everyTicks:4,startTick:1,payload:{supply:10,demand:16}}]}
}
module.exports={demo};
