'use strict';
const P=require('./index.cjs'),G=P.Graph,c=P.catalog();
const gnode=(id,templateId,x,y,inputs)=>({id,kind:'game',templateId,templateVersion:1,x,y,inputs:inputs??G.clone(G.gameNodes.find(n=>n.id===templateId).example)});
const sdk=(id,functionId,x,y,inputs={})=>({id,kind:'sdk',functionId,functionVersion:c.nodes.find(n=>n.id===functionId).version,x,y,inputs});
const out=(id,name,type,x,y)=>({id,kind:'output',name,typeId:'ttkm.type.'+type,x,y});
const e=(a,p,b,q)=>({from:{node:a,port:p},to:{node:b,port:q}});
const inputCharacter={input:{name:'Lý An',birthDate:'0600-01-01',gender:'nu'}};
function template(id,name,description,nodes,edges){return {id,version:1,name,description,graph:{...G.makeGraph(c,id,name),nodes,edges}}}
const character=()=>[sdk('create','ttkm.character.create',40,60,inputCharacter),gnode('profile','game.character.profile',375,60)];
const templates=[
 template('tpl-character','Hồ sơ nhân vật','SDK Create Character → Profile với avatar, tiểu sử và media.',[...character(),out('output','character','GameCharacter',715,60)],[e('create','state','profile','state'),e('profile','character','output','value')]),
 template('tpl-weapon','Tạo vũ khí','Tạo weapon có Attack, Durability, slot, rarity và icon.',[gnode('weapon','game.item.weapon',80,60),out('output','weapon','GameItem',420,60)],[e('weapon','item','output','value')]),
 template('tpl-item','Tạo vật phẩm','Tạo item có stack, giá trị, icon và media.',[gnode('item','game.item.create',80,60),out('output','item','GameItem',420,60)],[e('item','item','output','value')]),
 template('tpl-inventory','Tạo túi đồ','Inventory trống → Add Item → Inventory mới.',[gnode('bag','game.inventory.create',40,60),gnode('item','game.item.create',40,390),gnode('add','game.inventory.add',375,130),out('output','inventory','GameInventory',715,130)],[e('bag','inventory','add','inventory'),e('item','item','add','item'),e('add','inventory','output','value')]),
 template('tpl-character-media','Nhân vật + media','Chọn file tại Media Reference; gắn ảnh avatar và link portrait.',[...character().map(n=>({...n,y:n.y+160})),gnode('asset','game.media.asset',40,-110,{}),gnode('link','game.media.link',375,-110,{role:'portrait',label:'Ảnh nhân vật'}),out('output','character','GameCharacter',715,220)],[e('create','state','profile','state'),e('asset','asset','profile','avatar'),e('asset','asset','link','asset'),e('link','media','profile','media'),e('profile','character','output','value')]),
 template('tpl-loadout','Nhân vật + vũ khí + Inventory','Tạo hồ sơ hoàn chỉnh, túi đồ đúng owner và 2 item khởi đầu.',[...character(),gnode('bag','game.inventory.create',715,150,{capacity:20}),gnode('weapon','game.item.weapon',375,400),gnode('add-weapon','game.inventory.add',1055,150,{quantity:1}),gnode('item','game.item.create',715,500),gnode('add-item','game.inventory.add',1395,150,{quantity:5}),gnode('record','game.character.record',1735,70,{}),out('output','record','GameCharacterRecord',2075,70)],[e('create','state','profile','state'),e('profile','ownerId','bag','ownerId'),e('profile','character','record','character'),e('bag','inventory','add-weapon','inventory'),e('weapon','item','add-weapon','item'),e('add-weapon','inventory','add-item','inventory'),e('item','item','add-item','item'),e('add-item','inventory','record','inventory'),e('record','record','output','value')])
];
module.exports={list:()=>G.clone(templates)};
