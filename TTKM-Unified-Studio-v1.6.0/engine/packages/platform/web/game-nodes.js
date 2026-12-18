/* Platform-owned typed content definitions. No SDK or Engine modifications. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.TTKMGameNodes=factory()})(globalThis,function(){
'use strict';
const VERSION=1,ref=n=>({$ref:'#/$defs/'+n}),str=(max=160,min=0)=>({type:'string',minLength:min,maxLength:max}),id={type:'string',pattern:'^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$'},owner=str(100,1),integer=(min,max)=>({type:'integer',minimum:min,maximum:max}),en=(...v)=>({type:'string',enum:v}),array=(items,maxItems)=>({type:'array',items,maxItems}),object=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const mediaMime=en('image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/ogg','audio/wav','video/mp4','video/webm');
const defs={
 GameMediaRef:object({format:en('TTKM.media.ref'),projectId:id,assetId:{type:'string',pattern:'^[a-f0-9]{64}$'},name:str(160,1),mime:mediaMime}),
 GameMediaLink:object({role:en('portrait','icon','sprite','sound','video','attachment'),label:str(120),asset:ref('GameMediaRef')}),
 GameMediaList:array(ref('GameMediaLink'),32),
 GameWeaponStats:object({attack:integer(0,100000000),durability:integer(1,1000000),damageType:en('physical','elemental','mixed'),slot:en('main-hand','off-hand','two-hand')}),
 GameItem:object({format:en('TTKM.game.item'),version:integer(1,1),id,name:str(160,1),category:en('weapon','armor','consumable','material','quest','misc'),rarity:en('common','uncommon','rare','epic','legendary'),description:str(2000),stackLimit:integer(1,9999),value:integer(0,1000000000),weapon:ref('GameWeaponStats'),icon:ref('GameMediaRef'),media:ref('GameMediaList')},['format','version','id','name','category','rarity','description','stackLimit','value','media']),
 GameInventorySlot:object({item:ref('GameItem'),quantity:integer(1,9999)}),
 GameInventory:object({format:en('TTKM.game.inventory'),version:integer(1,1),ownerId:owner,capacity:integer(1,256),slots:array(ref('GameInventorySlot'),256),icon:ref('GameMediaRef'),media:ref('GameMediaList')},['format','version','ownerId','capacity','slots','media']),
 GameCharacter:object({format:en('TTKM.game.character'),version:integer(1,1),id:owner,displayName:str(160,1),biography:str(4000),state:ref('CharacterState'),avatar:ref('GameMediaRef'),media:ref('GameMediaList')},['format','version','id','displayName','biography','state','media']),
 GameCharacterRecord:object({format:en('TTKM.game.character-record'),version:integer(1,1),character:ref('GameCharacter'),inventory:ref('GameInventory')})
};
const typeId=s=>s.$ref?'ttkm.type.'+s.$ref.split('/').at(-1):'json.'+s.type;
const port=(id,label,schema,required=true)=>({id,label,schema,required,typeId:typeId(schema)}),opt=(id,label,schema)=>port(id,label,schema,false);
const withDefault=(s,v)=>({...s,default:v}),name=str(160,1),desc=str(2000),rarity=en('common','uncommon','rare','epic','legendary'),icon=opt('icon','Icon ảnh',ref('GameMediaRef')),media=opt('media','Media liên kết',ref('GameMediaList'));
const make=(id,title,category,description,inputs,outputs,example={})=>({id,title,category,description,inputs,outputs,example,version:VERSION});
const nodes=[
 make('game.media.asset','Media Reference','media','Tham chiếu asset trong project, không nhúng file vào graph.',[port('asset','Media asset',ref('GameMediaRef'))],[port('asset','Media asset',ref('GameMediaRef'))]),
 make('game.media.link','Link Media','media','Ghép 1 asset vào danh sách liên kết theo vai trò.',[opt('media','Media hiện có',ref('GameMediaList')),port('asset','Media asset',ref('GameMediaRef')),port('role','Vai trò',en('portrait','icon','sprite','sound','video','attachment')),opt('label','Nhãn',str(120))],[port('media','Media liên kết',ref('GameMediaList'))],{role:'attachment',label:''}),
 make('game.character.profile','Character Profile','character','Gắn tên hiển thị, tiểu sử, avatar và media vào state từ SDK.',[port('state','Character state',ref('CharacterState')),opt('displayName','Tên hiển thị',str(160)),opt('biography','Tiểu sử',str(4000)),opt('avatar','Avatar',ref('GameMediaRef')),media],[port('character','Character Profile',ref('GameCharacter')),port('ownerId','Character ID',owner)],{biography:'',displayName:''}),
 make('game.item.weapon','Create Weapon','item','Tạo định nghĩa vũ khí game; chỉ số do nhà thiết kế nhập, không thay công thức Engine.',[port('id','Item ID',id),port('name','Tên vũ khí',name),port('attack','Attack',integer(0,100000000)),port('durability','Durability',integer(1,1000000)),port('damageType','Loại sát thương',en('physical','elemental','mixed')),port('slot','Slot',en('main-hand','off-hand','two-hand')),port('rarity','Độ hiếm',rarity),opt('description','Mô tả',desc),opt('value','Giá trị',integer(0,1000000000)),icon,media],[port('item','Item definition',ref('GameItem'))],{id:'kiem-thanh',name:'Kiếm Thanh',attack:20,durability:100,damageType:'physical',slot:'main-hand',rarity:'common',description:'Vũ khí khởi đầu',value:100}),
 make('game.item.create','Create Item','item','Tạo định nghĩa vật phẩm, tài nguyên hoặc vật phẩm nhiệm vụ.',[port('id','Item ID',id),port('name','Tên item',name),port('category','Loại',en('armor','consumable','material','quest','misc')),port('rarity','Độ hiếm',rarity),port('stackLimit','Stack tối đa',integer(1,9999)),opt('description','Mô tả',desc),opt('value','Giá trị',integer(0,1000000000)),icon,media],[port('item','Item definition',ref('GameItem'))],{id:'linh-thao',name:'Linh thảo',category:'material',rarity:'common',stackLimit:99,description:'Nguyên liệu',value:5}),
 make('game.inventory.create','Create Inventory','inventory','Tạo túi đồ trống theo số ô, có owner.',[port('ownerId','Owner ID',owner),port('capacity','Số ô',integer(1,256)),icon,media],[port('inventory','Inventory',ref('GameInventory'))],{ownerId:'character-001',capacity:20}),
 make('game.inventory.add','Add Item','inventory','Thêm số lượng, gộp stack và kiểm tra sức chứa.',[port('inventory','Inventory',ref('GameInventory')),port('item','Item',ref('GameItem')),port('quantity','Số lượng',integer(1,999999))],[port('inventory','Inventory mới',ref('GameInventory'))],{quantity:1}),
 make('game.inventory.remove','Remove Item','inventory','Trừ số lượng theo Item ID, không cho âm.',[port('inventory','Inventory',ref('GameInventory')),port('itemId','Item ID',id),port('quantity','Số lượng',integer(1,999999))],[port('inventory','Inventory mới',ref('GameInventory'))],{itemId:'linh-thao',quantity:1}),
 make('game.character.record','Character Record','character','Kết hợp profile và inventory đúng chủ sở hữu.',[port('character','Character Profile',ref('GameCharacter')),port('inventory','Inventory',ref('GameInventory'))],[port('record','Character Record',ref('GameCharacterRecord'))])
];
const clone=x=>JSON.parse(JSON.stringify(x)),own=(x,k)=>Object.hasOwn(x,k),checkImage=(a,field)=>{if(a&&!a.mime.startsWith('image/'))throw Error(field+' phải là ảnh')};
function mediaList(xs=[]){const out=clone(xs),set=new Set();for(const x of out){const k=x.role+'/'+x.asset.assetId+'/'+x.asset.projectId;if(set.has(k))throw Error('Media link trùng');set.add(k);if(['portrait','icon','sprite'].includes(x.role))checkImage(x.asset,x.role);if(x.role==='sound'&&!x.asset.mime.startsWith('audio/'))throw Error('Sound cần audio');if(x.role==='video'&&!x.asset.mime.startsWith('video/'))throw Error('Video cần video')}return out}
function itemCheck(item){if(item.category==='weapon'&&(!item.weapon||item.stackLimit!==1)||item.category!=='weapon'&&item.weapon)throw Error('Weapon schema không phù hợp category');checkImage(item.icon,'Icon');mediaList(item.media)}
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
function inventoryCheck(inv){checkImage(inv.icon,'Inventory icon');mediaList(inv.media);if(inv.slots.length>inv.capacity)throw Error('Inventory vượt sức chứa');const map=new Map();for(const s of inv.slots){itemCheck(s.item);if(s.quantity>s.item.stackLimit)throw Error('Stack vượt giới hạn');const hash=canonical(s.item);if(map.has(s.item.id)&&map.get(s.item.id)!==hash)throw Error('Trùng Item ID khác định nghĩa');map.set(s.item.id,hash)}}
function run(node,input){
 const i=clone(input),id=node.templateId;
 switch(id){
 case 'game.media.asset':return {asset:i.asset};
 case 'game.media.link':return {media:mediaList([...(i.media||[]),{role:i.role,label:i.label||'',asset:i.asset}])};
 case 'game.character.profile':{
  const state=i.state,id=state.identity.id;checkImage(i.avatar,'Avatar');return {character:{format:'TTKM.game.character',version:1,id,displayName:i.displayName?.trim()||state.identity.name,biography:i.biography||'',state,...(i.avatar?{avatar:i.avatar}:{}),media:mediaList(i.media)},ownerId:id};
 }
 case 'game.item.weapon':case 'game.item.create':{
  const weapon=id==='game.item.weapon',item={format:'TTKM.game.item',version:1,id:i.id,name:i.name,category:weapon?'weapon':i.category,rarity:i.rarity,description:i.description||'',stackLimit:weapon?1:i.stackLimit,value:i.value??0,...(weapon?{weapon:{attack:i.attack,durability:i.durability,damageType:i.damageType,slot:i.slot}}:{}),...(i.icon?{icon:i.icon}:{}),media:mediaList(i.media)};itemCheck(item);return {item};
 }
 case 'game.inventory.create':return {inventory:{format:'TTKM.game.inventory',version:1,ownerId:i.ownerId,capacity:i.capacity,slots:[],...(i.icon?{icon:(checkImage(i.icon,'Inventory icon'),i.icon)}:{}),media:mediaList(i.media)}};
 case 'game.inventory.add':{
  const inv=i.inventory;inventoryCheck(inv);itemCheck(i.item);let left=i.quantity;for(const s of inv.slots)if(s.item.id===i.item.id){if(canonical(s.item)!==canonical(i.item))throw Error('Trùng Item ID khác định nghĩa');const n=Math.min(left,s.item.stackLimit-s.quantity);s.quantity+=n;left-=n}
  const needed=Math.ceil(left/i.item.stackLimit);if(inv.slots.length+needed>inv.capacity)throw Error('Inventory không đủ ô');while(left>0){const n=Math.min(left,i.item.stackLimit);inv.slots.push({item:clone(i.item),quantity:n});left-=n}return {inventory:inv};
 }
 case 'game.inventory.remove':{
  const inv=i.inventory;inventoryCheck(inv);let left=i.quantity;const total=inv.slots.filter(s=>s.item.id===i.itemId).reduce((a,s)=>a+s.quantity,0);if(total<left)throw Error('Không đủ số lượng vật phẩm');for(const s of inv.slots)if(s.item.id===i.itemId){const n=Math.min(left,s.quantity);s.quantity-=n;left-=n}inv.slots=inv.slots.filter(s=>s.quantity>0);return {inventory:inv};
 }
 case 'game.character.record':inventoryCheck(i.inventory);if(i.character.id!==i.character.state.identity.id||i.character.id!==i.inventory.ownerId)throw Error('Inventory không thuộc nhân vật');checkImage(i.character.avatar,'Avatar');mediaList(i.character.media);return {record:{format:'TTKM.game.character-record',version:1,character:i.character,inventory:i.inventory}};
 default:throw Error('Unknown game template');
 }
}
function extendCatalog(c){return {...c,$defs:{...c.$defs,...defs},gameNodes:nodes,gameTemplateVersion:VERSION}}
return {VERSION,defs,nodes,extendCatalog,run};
});
