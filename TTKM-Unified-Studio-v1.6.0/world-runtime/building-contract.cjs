'use strict';
const W=require('../engine/packages/world'),G=require('../engine/packages/platform/web/graph-core.js');
const types=['location','character','building','object','asset','organization','resource'];
const A=(x,m)=>{if(!x)throw new W.WorldError('BUILDING_INVALID',m,400)};
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function validate(b){
 G.jsonSafe(b);A(exact(b,['format','version','project','world','definitions','instances'])&&b.format==='TTKM.WorldBuilding'&&b.version===1&&W.idOK(b.project)&&W.idOK(b.world),'Invalid WorldBuilding package');
 A(Array.isArray(b.definitions)&&Array.isArray(b.instances)&&b.definitions.length<=200&&b.instances.length<=500&&Buffer.byteLength(JSON.stringify(b))<=512*1024,'Building package limits');
 const ds=new Set(),is=new Set();
 for(const d of b.definitions){A(exact(d,['id','type','name','data'])&&W.idOK(d.id)&&types.includes(d.type)&&typeof d.name==='string'&&d.name.trim()&&d.name.length<=120&&obj(d.data)&&!ds.has(d.id),'Invalid or duplicate definition');ds.add(d.id)}
 for(const i of b.instances){A(exact(i,['id','definitionId','locationId','initialState'])&&W.idOK(i.id)&&W.idOK(i.definitionId)&&(i.locationId===null||W.idOK(i.locationId))&&i.id!==i.locationId&&obj(i.initialState)&&!is.has(i.id),'Invalid or duplicate instance');is.add(i.id)}
 return W.digest(b)
}
function example(project,world){return {format:'TTKM.WorldBuilding',version:1,project,world,definitions:[
 {id:'luu-ly',type:'location',name:'Lưu Ly Trấn',data:{entryRole:'Dân cư',x:0,y:0}},
 {id:'inn',type:'building',name:'Tửu quán',data:{capacity:30}},
 {id:'merchant',type:'character',name:'Thương nhân',data:{profession:'THƯƠNG'}},
 {id:'grain',type:'resource',name:'Lương thực',data:{unit:'đơn vị'}},
 {id:'chest',type:'object',name:'Rương',data:{}},
 {id:'sword',type:'asset',name:'Kiếm mẫu',data:{}}
 ],instances:[{id:'luu-ly-tran',definitionId:'luu-ly',locationId:null,initialState:{}},{id:'inn-01',definitionId:'inn',locationId:'luu-ly-tran',initialState:{stock:120,customers:0}},{id:'merchant-01',definitionId:'merchant',locationId:'luu-ly-tran',initialState:{status:'idle'}},{id:'grain-01',definitionId:'grain',locationId:'luu-ly-tran',initialState:{quantity:100}},{id:'chest-01',definitionId:'chest',locationId:'luu-ly-tran',initialState:{}},{id:'sword-01',definitionId:'sword',locationId:'luu-ly-tran',initialState:{}}]}}
function demoGraph(){
 const g=require('../engine/packages/world/demo.cjs').demo();
 g.routes.push({topic:'character.enter-world',payload:{characterId:{type:'string',maxLength:64},locationId:{type:'string',maxLength:64}},nodes:[{id:'entry',kind:'event',config:{},inputs:{},position:{x:30,y:70},label:'Nhập thế'}]});
 W.compile(g);return g
}
module.exports={demoGraph,validate,example,types};
