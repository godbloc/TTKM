'use strict';
const P=require('./index.cjs'),G=P.Graph,c=P.catalog();
const edge=(a,p,b,q)=>({from:{node:a,port:p},to:{node:b,port:q}});
const sdk=(id,functionId,x,y,inputs={})=>({id,kind:'sdk',functionId,functionVersion:c.nodes.find(d=>d.id===functionId).version,x,y,inputs});
const native=(id,kind,typeId,x,y,other={})=>({id,kind,typeId,x,y,...other});
function samples(){
 const char=G.makeGraph(c,'character-build','Khởi tạo nhân vật');char.nodes=[
 native('character','input','ttkm.type.CharacterInput',50,150,{name:'character',value:{name:'Lý An',birthDate:'0600-01-01',gender:'nu'}}),
 sdk('create','ttkm.character.create',365,125),sdk('snapshot','ttkm.character.snapshot',680,125),
 native('hp','property','ttkm.type.BaseStats',1015,100,{property:'HP'}),
 native('stats','output','ttkm.type.BaseStats',1015,310,{name:'stats'}),
 native('health','output','json.number',1320,100,{name:'health'})
 ];char.edges=[edge('character','value','create','input'),edge('create','state','snapshot','state'),edge('snapshot','stats','hp','object'),edge('snapshot','stats','stats','value'),edge('hp','value','health','value')];
 const combat=G.makeGraph(c,'elemental-damage','Sát thương ngũ hành');combat.nodes=[
 native('attack','input','json.number',75,65,{name:'power',value:100}),
 native('absorb','constant','json.number',75,225,{value:20}),
 native('reflect','constant','json.number',75,385,{value:10}),
 sdk('damage','ttkm.combat.resolveElementalDamage',420,175),
 native('dmg','output','json.number',785,65,{name:'damage'}),
 native('refl','output','json.number',785,225,{name:'reflect'}),
 native('absorbed','output','json.number',785,385,{name:'absorbed'})
 ];combat.edges=[edge('attack','value','damage','P'),edge('absorb','value','damage','A'),edge('reflect','value','damage','R'),edge('damage','damage','dmg','value'),edge('damage','reflect','refl','value'),edge('damage','absorbed','absorbed','value')];
 return [char,combat];
}
module.exports={samples};
