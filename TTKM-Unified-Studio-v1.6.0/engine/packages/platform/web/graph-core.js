/* Shared graph contract and static compiler. No Engine bindings or filesystem. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./game-nodes.js'));else root.TTKMGraph=factory(root.TTKMGameNodes)})(globalThis,function(Game){
'use strict';
const FORMAT='TTKM.platform.graph',VERSION=1,MAX_NODES=64,MAX_EDGES=256;
const own=(o,k)=>Object.hasOwn(o,k),obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),idOK=v=>typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(v),nameOK=v=>typeof v==='string'&&v.trim().length>0&&v.length<=120;
const forbidden=new Set(['__proto__','prototype','constructor','toJSON']);
function clone(v){return JSON.parse(JSON.stringify(v))}
function jsonSafe(v,depth=0,b={count:0}){if(++b.count>180000||depth>36)throw Error('JSON vượt giới hạn');if(v===null||['string','boolean'].includes(typeof v)||typeof v==='number'&&Number.isFinite(v))return;if(!v||typeof v!=='object'||!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)throw Error('Không phải JSON');if(Array.isArray(v)&&v.length!==Object.keys(v).length)throw Error('Mảng không liên tục');for(const k of Object.keys(v)){if(forbidden.has(k)||!own(Object.getOwnPropertyDescriptor(v,k),'value'))throw Error('Khóa JSON không hợp lệ');jsonSafe(v[k],depth+1,b)}}
function schemaType(s){return s.$ref?'ttkm.type.'+s.$ref.split('/').at(-1):'json.'+(Array.isArray(s.type)?s.type.join('|'):s.type)+(s.items?'['+schemaType(s.items)+']':'')}
function schemaCheck(v,s,c,path='value'){
 if(!s)throw Error(path+': schema không tồn tại');
 if(s.$ref){const key=s.$ref.split('/').at(-1);return schemaCheck(v,c.$defs[key]||Game.defs[key],c,path);}
 const k=v===null?'null':Array.isArray(v)?'array':typeof v,t=Array.isArray(s.type)?s.type:[s.type];
 const bad=m=>{throw Error(path+': '+m)};
 if(!t.includes(k)&&!(k==='number'&&t.includes('integer')&&Number.isSafeInteger(v)))bad('cần '+t.join('|'));
 if(s.enum&&!s.enum.includes(v))bad('không thuộc enum');if(k==='null')return;
 if(k==='number'&&(!Number.isFinite(v)||t.includes('integer')&&!t.includes('number')&&!Number.isSafeInteger(v)||v<(s.minimum??-Infinity)||v>(s.maximum??Infinity)))bad('số ngoài phạm vi');
 if(k==='string'){
  if(v.length<(s.minLength??0)||v.length>(s.maxLength??Infinity)||s.pattern&&!new RegExp(s.pattern).test(v))bad('chuỗi sai định dạng');
  if(s.format==='date-time'&&(!Number.isFinite(Date.parse(v))||new Date(v).toISOString()!==v))bad('cần UTC ISO có milliseconds');
  if(s.format==='date'&&(!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v||v.startsWith('0000')))bad('ngày không hợp lệ');
 }
 if(k==='array'){if(v.length<(s.minItems??0)||v.length>(s.maxItems??Infinity))bad('số phần tử ngoài phạm vi');for(let i=0;i<v.length;i++)schemaCheck(v[i],s.items,c,path+'['+i+']')}
 if(k==='object'){for(const key of s.required||[])if(!own(v,key))bad('thiếu '+key);for(const [key,x] of Object.entries(v)){if(own(s.properties||{},key))schemaCheck(x,s.properties[key],c,path+'.'+key);else if(s.additionalProperties===false)bad('trường lạ '+key)}}
}
function typeSchemas(c){
 const types={};for(const k of ['string','number','integer','boolean','null','object'])types['json.'+k]={type:k,...(k==='object'?{properties:{},additionalProperties:true}:{})};
 for(const k of Object.keys({...c.$defs,...Game.defs}))types['ttkm.type.'+k]={$ref:'#/$defs/'+k};
 const general=s=>s.$ref?s:{type:s.type,...(s.items?{items:general(s.items)}:{}),...(s.type==='object'?{properties:{},additionalProperties:true}:{})};
 for(const d of [...c.nodes,...Game.nodes])for(const p of [...d.inputs,...d.outputs])if(!own(types,p.typeId))types[p.typeId]=general(p.schema);
 return types;
}
const port=(id,typeId,schema,required=true)=>({id,label:id,typeId,schema,required});
function propertiesFor(type,c){const s=typeSchemas(c)[type];const r=s?.$ref?(c.$defs[s.$ref.split('/').at(-1)]||Game.defs[s.$ref.split('/').at(-1)]):s;return r?.properties||{}}
function descriptor(n,c){
 if(n.kind==='sdk'){const d=c.nodes.find(x=>x.id===n.functionId);if(!d||d.version!==n.functionVersion)throw Error('Function ID/version không tương thích: '+n.functionId);return d}
 if(n.kind==='game'){const d=Game.nodes.find(x=>x.id===n.templateId);if(!d||d.version!==n.templateVersion)throw Error('Game node template/version không tương thích');return d;}
 const t=typeSchemas(c)[n.typeId];if(!t)throw Error('Type ID không hợp lệ: '+n.typeId);
 if(n.kind==='input')return {title:'Graph Input',category:'platform',inputs:[],outputs:[port('value',n.typeId,t)]};
 if(n.kind==='constant')return {title:'Constant',category:'platform',inputs:[],outputs:[port('value',n.typeId,t)]};
 if(n.kind==='output')return {title:'Graph Output',category:'platform',inputs:[port('value',n.typeId,t)],outputs:[]};
 if(n.kind==='property'){const props=propertiesFor(n.typeId,c);if(!own(props,n.property))throw Error('Field không có trong schema: '+n.property);const s=props[n.property];return {title:'Get Field',category:'platform',inputs:[port('object',n.typeId,t)],outputs:[port('value',schemaType(s),s)]}}
 throw Error('Node kind không hợp lệ');
}
function defaultValue(s,c,depth=0){if(!s||depth>10)return null;if(own(s,'default'))return clone(s.default);if(s.$ref)return defaultValue(c.$defs[s.$ref.split('/').at(-1)]||Game.defs[s.$ref.split('/').at(-1)],c,depth+1);if(s.enum)return s.enum[0];const t=Array.isArray(s.type)?s.type[0]:s.type;
 if(t==='object')return Object.fromEntries((s.required||[]).map(k=>[k,defaultValue(s.properties[k],c,depth+1)]));if(t==='array')return Array.from({length:s.minItems||0},()=>defaultValue(s.items,c,depth+1));if(t==='number'||t==='integer')return Math.max(s.minimum||0,0);if(t==='string')return s.format==='date'?'2000-01-01':s.format==='date-time'?'0620-01-01T00:00:00.000Z':'';if(t==='boolean')return false;return null}
function edgeCheck(g,e,c){
 const src=g.nodes.find(n=>n.id===e.from.node),dst=g.nodes.find(n=>n.id===e.to.node);if(!src||!dst)throw Error('Node không tồn tại');if(src.id===dst.id)throw Error('Không nối node vào chính nó');
 const po=descriptor(src,c).outputs.find(p=>p.id===e.from.port),pi=descriptor(dst,c).inputs.find(p=>p.id===e.to.port);
 if(!po||!pi)throw Error('Port không tồn tại hoặc sai chiều');
 if(po.typeId!==pi.typeId)throw Error('Sai kiểu: '+po.typeId+' → '+pi.typeId);
 if(g.edges.some(x=>x.to.node===e.to.node&&x.to.port===e.to.port))throw Error('Input chỉ có một kết nối');
 const visited=new Set(),visit=(id)=>{if(id===src.id)return true;if(visited.has(id))return false;visited.add(id);return g.edges.filter(x=>x.from.node===id).some(x=>visit(x.to.node))};
 if(visit(dst.id))throw Error('Kết nối tạo vòng lặp');return true;
}
function compile(g,c){
 const issues=[],issue=(code,message,node=null,port=null)=>issues.push({code,message,node,port});
 let order=[],byId=new Map(),descs=new Map(),incoming=new Map(),used=new Map(),inputs=[],outputs=[];
 try{jsonSafe(g);if(!obj(g)||g.format!==FORMAT||g.graphVersion!==VERSION)throw Error('Graph format/version không hợp lệ');if(!idOK(g.id)||!nameOK(g.name))throw Error('Graph ID/name không hợp lệ');if(g.catalogHash!==c.catalogHash)issue('CATALOG_MISMATCH','Graph pin catalog khác; cần migrate có chủ đích');
 if(!Array.isArray(g.nodes)||!Array.isArray(g.edges)||g.nodes.length>MAX_NODES||g.edges.length>MAX_EDGES)throw Error('Graph vượt giới hạn 64 node/256 edge');
 schemaCheck(g.context,c.$defs.Context,c,'context');
 }catch(e){issue('GRAPH_INVALID',e.message);return {valid:false,issues,order,inputs,outputs}}
 const names={input:new Set(),output:new Set()};
 for(const n of g.nodes){
  if(!obj(n)||!idOK(n.id)||byId.has(n.id)){issue('NODE_ID','Node ID trùng hoặc không hợp lệ',n?.id);continue}
  byId.set(n.id,n);incoming.set(n.id,[]);used.set(n.id,new Set());
  try{
   if(!Number.isFinite(n.x)||!Number.isFinite(n.y)||Math.abs(n.x)>50000||Math.abs(n.y)>50000)throw Error('Tọa độ node ngoài phạm vi');
   if(n.label!==undefined&&!nameOK(n.label))throw Error('Node label không hợp lệ');
   const d=descriptor(n,c);descs.set(n.id,d);
   if(n.kind==='sdk'||n.kind==='game'){
    if(!obj(n.inputs))throw Error('Cần inputs object');
    for(const [k,v] of Object.entries(n.inputs)){const p=d.inputs.find(x=>x.id===k);if(!p)throw Error('Input không tồn tại: '+k);schemaCheck(v,p.schema,c,k)}
    if(n.contextId!==undefined)schemaCheck(n.contextId,c.$defs.Context.properties.id,c,'contextId');
    if(n.kind==='sdk'&&d.context.required.includes('id')&&!n.contextId&&!g.context.id)throw Error('Cần context.id hoặc contextId riêng');
   }else if(n.kind==='input'||n.kind==='output'){
    if(!idOK(n.name)||forbidden.has(n.name)||names[n.kind].has(n.name))throw Error('Tên input/output trùng hoặc sai định dạng');
    names[n.kind].add(n.name);
    if(n.kind==='input'&&own(n,'value'))schemaCheck(n.value,d.outputs[0].schema,c,'default');
    (n.kind==='input'?inputs:outputs).push({name:n.name,typeId:n.typeId,nodeId:n.id,...(n.kind==='input'&&own(n,'value')?{default:n.value}:{})});
   }else if(n.kind==='constant'){
    if(!own(n,'value'))throw Error('Thiếu constant value');schemaCheck(n.value,d.outputs[0].schema,c,'value');
   }
  }catch(e){issue('NODE_INVALID',e.message,n.id)}
 }
 const accepted=[],outgoing=new Map([...byId.keys()].map(id=>[id,[]]));
 for(const e of g.edges){try{
  if(!obj(e)||!obj(e.from)||!obj(e.to))throw Error('Edge không hợp lệ');
  if(!descs.has(e.from.node)||!descs.has(e.to.node))throw Error('Node/descriptor không tồn tại');
  edgeCheck({...g,edges:accepted},e,c);
  accepted.push(e);incoming.get(e.to.node).push(e);used.get(e.from.node).add(e.from.port);outgoing.get(e.from.node).push(e.to.node);
 }catch(err){issue('EDGE_INVALID',err.message,e?.to?.node,e?.to?.port)}}
 for(const [id,n] of byId){const d=descs.get(id);if(!d)continue;
  const connected=new Set(incoming.get(id).map(e=>e.to.port));
  for(const p of d.inputs)if(p.required&&!connected.has(p.id)&&!(['sdk','game'].includes(n.kind)&&own(n.inputs||{},p.id)))issue('MISSING_INPUT','Thiếu input '+p.id,id,p.id);
  if(n.kind==='sdk'&&d.context.required.includes('id')){
   const effective=n.contextId||((g.context.id||'')+':'+n.id);
   if(effective.length>100)issue('CONTEXT_ID','ID nhân vật phát sinh vượt 100 ký tự; nhập contextId riêng',id);
  }
 }
 // Reject duplicate explicit creation IDs: state candidates must remain distinct.
 const ids=new Set();for(const [id,n] of byId){const d=descs.get(id);if(n.kind==='sdk'&&d?.context.required.includes('id')){const v=n.contextId||g.context.id+':'+n.id;if(ids.has(v))issue('DUPLICATE_CONTEXT_ID','ID nhân vật trùng',id);ids.add(v)}}
 const indegree=new Map([...incoming].map(([id,e])=>[id,e.length])),queue=[...byId.keys()].filter(id=>indegree.get(id)===0);
 while(queue.length){const id=queue.shift();order.push(id);for(const dest of outgoing.get(id)){indegree.set(dest,indegree.get(dest)-1);if(indegree.get(dest)===0)queue.push(dest)}}
 if(order.length!==byId.size)issue('CYCLE','Graph có vòng lặp');
 if(!g.nodes.length)issue('EMPTY_GRAPH','Graph chưa có node');
 if(!outputs.length)issue('NO_OUTPUT','Cần ít nhất một Graph Output');
 return {valid:!issues.length,issues,order,inputs,outputs,incoming,used,byId,descs};
}
function publicPlan(p){return {valid:p.valid,issues:p.issues,order:p.order,inputs:p.inputs,outputs:p.outputs}}
function makeGraph(c,id,name){return {format:FORMAT,graphVersion:VERSION,id,name,catalogHash:c.catalogHash,context:{now:'0620-01-01T00:00:00.000Z',seed:17,id:'game-character'},nodes:[],edges:[]}}
return {gameNodes:Game.nodes,extendCatalog:Game.extendCatalog,FORMAT,VERSION,MAX_NODES,MAX_EDGES,clone,own,idOK,nameOK,jsonSafe,schemaCheck,schemaType,typeSchemas,descriptor,propertiesFor,defaultValue,edgeCheck,compile,publicPlan,makeGraph};
});
