'use strict';
const {createHash}=require('node:crypto');
const E=require('../engine/index.cjs');
const {defs,catalog,obj}=require('./registry/definitions.cjs');
const {version:sdkVersion}=require('./package.json');
const contractVersion='1.0.0',engineHash=E.manifest.legacyEngineHash;
const clone=v=>JSON.parse(JSON.stringify(v));
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const typeId=s=>s.$ref?'ttkm.type.'+s.$ref.split('/').at(-1):'json.'+(Array.isArray(s.type)?s.type.join('|'):s.type)+(s.items?'['+typeId(s.items)+']':'');
const publicNodes=catalog.map(({bindings, ...d})=>({
 ...d,inputs:d.inputs.map(p=>({...p,typeId:typeId(p.schema)})),outputs:d.outputs.map(p=>({...p,typeId:typeId(p.schema)})),kind:'function',execution:{transport:'ttkm-sdk-registry',method:'POST',path:'/api/v1/execute',stateWrites:false,deterministic:true}, 
 inputSchema:obj(Object.fromEntries(d.inputs.map(p=>[p.id,p.schema])),d.inputs.filter(p=>p.required).map(p=>p.id)),
 outputSchema:obj(Object.fromEntries(d.outputs.map(p=>[p.id,p.schema])),d.outputs.filter(p=>p.required).map(p=>p.id))
}));
const meta={format:'TTKM.sdk.registry',contractVersion,sdkVersion,engineVersion:E.manifest.version,engineHash,functionCount:catalog.length};
const payload={...meta,$schema:'https://json-schema.org/draft/2020-12/schema', $defs:defs,nodes:publicNodes};
const catalogHash=hash(payload);
const nodes=new Map(catalog.map((d,i)=>[d.id,{d,p:publicNodes[i]}]));
if(nodes.size!==catalog.length||catalog.length!==E.functions.length||new Set(catalog.map(d=>d.engineFunction)).size!==E.functions.length||catalog.some(d=>!E.functions.includes(d.engineFunction)))throw Error('Registry/Engine export coverage mismatch');
function fail(code,message,path='',status=400){throw Object.assign(new Error(message),{code,path,status});}
const has=(x,k)=>Object.hasOwn(x,k);
function inspectJSON(v,path='$',depth=0,budget={n:0}){
 if(++budget.n>150000||depth>32)fail('INPUT_LIMIT','JSON vượt giới hạn cấu trúc',path,413);
 if(v===null||typeof v==='boolean'||typeof v==='string')return;
 if(typeof v==='number'&&Number.isFinite(v))return;
 if(!v||typeof v!=='object')fail('INVALID_JSON','Chỉ nhận JSON hợp lệ',path);
 if(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)fail('INVALID_JSON','Chỉ nhận object JSON',path);
 if(Array.isArray(v)&&(v.length!==Object.keys(v).length||Object.keys(v).some((k,i)=>k!==String(i))))fail('INVALID_JSON','Mảng phải là JSON liên tục',path);
 if(Object.getOwnPropertySymbols(v).length)fail('INVALID_JSON','Không nhận symbol',path);
 for(const k of Object.keys(v)){
  if(['__proto__','constructor','prototype','toJSON'].includes(k))fail('UNSAFE_KEY','Khóa JSON không được phép',path+'.'+k);
  if(!has(Object.getOwnPropertyDescriptor(v,k),'value'))fail('INVALID_JSON','Không nhận getter/setter',path+'.'+k);
  inspectJSON(v[k],path+'.'+k,depth+1,budget);
 }
}
function schemaCheck(v,s,path,code='INVALID_INPUT',status=400){
 if(s.$ref){const n=s.$ref.split('/').at(-1);return schemaCheck(v,defs[n],path,code,status);}
 const bad=m=>fail(code,m,path,status);
 const kind=v===null?'null':Array.isArray(v)?'array':typeof v;
 const types=Array.isArray(s.type)?s.type:[s.type];
 if(!types.includes(kind)&&!(kind==='number'&&types.includes('integer')&&Number.isSafeInteger(v)))bad('Cần kiểu '+types.join(' | '));
 if(s.enum&&!s.enum.includes(v))bad('Giá trị không thuộc danh sách');
 if(v===null)return;
 if(kind==='number'){if(!Number.isFinite(v)||types.includes('integer')&&!types.includes('number')&&!Number.isSafeInteger(v)||v<(s.minimum??-Infinity)||v>(s.maximum??Infinity))bad('Số ngoài phạm vi');}
 if(kind==='string'){
  if(v.length<(s.minLength??0)||v.length>(s.maxLength??Infinity)||s.pattern&&!new RegExp(s.pattern).test(v))bad('Chuỗi không đúng định dạng hoặc độ dài');
  if(s.format==='date-time'&&(!Number.isFinite(Date.parse(v))||new Date(v).toISOString()!==v))bad('Cần UTC ISO yyyy-mm-ddThh:mm:ss.sssZ');
  if(s.format==='date'&&(!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v||v.startsWith('0000')))bad('Ngày dân sự không hợp lệ');
 }
 if(kind==='array'){
  if(v.length<(s.minItems??0)||v.length>(s.maxItems??Infinity))bad('Số phần tử ngoài phạm vi');
  for(let i=0;i<v.length;i++)schemaCheck(v[i],s.items,path+'['+i+']',code,status);
 }
 if(kind==='object'){
  for(const key of s.required||[])if(!has(v,key))fail(code,'Thiếu trường bắt buộc',path+'.'+key,status);
  for(const [k,x] of Object.entries(v)){
   if(has(s.properties||{},k))schemaCheck(x,s.properties[k],path+'.'+k,code,status);
   else if(s.additionalProperties===false)fail(code,'Trường không nằm trong hợp đồng',path+'.'+k,status);
  }
 }
}
function node(id){if(!nodes.has(id))fail('FUNCTION_NOT_FOUND','Không tìm thấy function ID','$.functionId',404);return nodes.get(id);}
function exact(v,keys,path){if(!v||Array.isArray(v)||typeof v!=='object')fail('INVALID_REQUEST','Cần object JSON',path);for(const k of Object.keys(v))if(!keys.includes(k))fail('INVALID_REQUEST','Trường không nằm trong hợp đồng',path+'.'+k);}
function prepare(request){
 inspectJSON(request);
 exact(request,['functionId','functionVersion','catalogHash','inputs','context','select'],'$');
 const {d,p}=node(request.functionId);
 if(request.functionVersion!==d.version)fail('VERSION_MISMATCH','Function version không tương thích','$.functionVersion',409);
 if(request.catalogHash!==catalogHash)fail('CATALOG_MISMATCH','Catalog hash không tương thích; tải lại registry','$.catalogHash',409);
 const input=request.inputs,context=request.context;
 schemaCheck(input,p.inputSchema,'$.inputs');
 schemaCheck(context,defs.Context,'$.context');
 if(d.context.required.includes('id')&&!context.id)fail('INVALID_CONTEXT','Node cần ID nhân vật rõ ràng','$.context.id');
 if(request.select!==undefined){schemaCheck(request.select,{type:'array',items:{type:'string',enum:d.outputs.map(v=>v.id)},minItems:1,maxItems:d.outputs.length},'$.select');if(new Set(request.select).size!==request.select.length)fail('INVALID_INPUT','Cổng output trùng lặp','$.select');}
 const i=clone(input);
 for(const port of d.inputs)if(!has(i,port.id)&&has(port.schema,'default'))i[port.id]=clone(port.schema.default);
 if(d.engineFunction==='calculate'&&i.points.reduce((a,b)=>a+b,0)>i.level-1)fail('INVALID_INPUT','Tổng Hoán Mạch vượt Level - 1','$.inputs.points');
 if(d.engineFunction==='huyenResonance'&&new Set(i.requirements.map(x=>x.koanId)).size!==4)fail('INVALID_INPUT','Cần 4 công án khác nhau','$.inputs.requirements');
 if(d.engineFunction==='trialPool'&&i.minLevel>i.maxLevel)fail('INVALID_INPUT','minLevel phải <= maxLevel','$.inputs.minLevel');
 const pick=keys=>Object.fromEntries(keys.filter(k=>has(i,k)).map(k=>[k,i[k]]));
 const b=d.bindings;
 const args=b.object?[{...i,...(b.seed?{seed:context.seed}:{})}]:b.map(x=>typeof x==='string'?x==='$now'?context.now:i[x]:x.merge?{...i[x.merge[0]],...pick(x.merge.slice(1))}:{...pick(x.options),...(x.seed?{seed:context.seed}:{})});
 return {d,i,context:clone(context),args,select:request.select||d.outputs.map(x=>x.id)};
}
function validate(request){const t=prepare(request);return {valid:true,functionId:t.d.id,functionVersion:t.d.version,catalogHash,inputs:t.i,select:t.select,validation:'structural-only'};}
function pointer(v,path){if(!path)return v;return path.slice(1).split('/').reduce((x,k)=>x!==null&&typeof x==='object'&&has(x,k)?x[k]:undefined,v);}
function executePrepared(t){
 let result;
 try{result=E.execute(t.d.engineFunction,t.args,t.context);}catch(e){fail('ENGINE_REJECTED',e.message,'$.inputs',422);}
 const outputs={};
 // Validate all declared ports before exposing selected values. No mutation or persistence.
 for(const p of t.d.outputs){
  const value=pointer(result,p.pointer);
  if(value===undefined&&p.optional)continue;
  schemaCheck(value,p.schema,'$.outputs.'+p.id,'OUTPUT_CONTRACT',500);
  if(t.select.includes(p.id))outputs[p.id]=value;
 }
 return {functionId:t.d.id,functionVersion:t.d.version,catalogHash,engineHash,effect:t.d.effect,outputs};
}
function execute(request){return executePrepared(prepare(request));}
function executeBatch(request){
 inspectJSON(request);exact(request,['calls'],'$');
 if(!Array.isArray(request.calls)||request.calls.length<1||request.calls.length>8)fail('INVALID_REQUEST','Batch cần 1–8 calls','$.calls');
 // Prevalidate every invocation; no graph references, no writes, no implicit dependency ordering.
 const prepared=request.calls.map(prepare);return {catalogHash,results:prepared.map(executePrepared)};
}
function registry(){return clone({...meta,catalogHash,endpoints:{registry:'/api/v1/registry',functions:'/api/v1/functions',schemas:'/api/v1/schemas',nodeCatalog:'/api/v1/node-catalog',validate:'/api/v1/validate',execute:'/api/v1/execute',executeBatch:'/api/v1/execute-batch'},capabilities:{stateWrites:false,graphExecution:false,batchMax:8,explicitContext:true,selectOutputs:true}});}
function functions(query={}){if(query.id)return clone(node(query.id).p);return clone({catalogHash,items:publicNodes.filter(n=>!query.category||n.category===query.category)});}
function schemas(){return clone({$schema:payload.$schema,contractVersion,catalogHash,$defs:defs});}
function nodeCatalog(){return clone({...payload,catalogHash});}
const example={functionId:'ttkm.combat.resolveElementalDamage',functionVersion:1,catalogHash,context:{now:'0620-01-01T00:00:00.000Z',seed:1},inputs:{P:100,A:20,R:10}};
module.exports=Object.freeze({registry,functions,schemas,nodeCatalog,validate,execute,executeBatch,example:()=>clone(example),extensions:require('./extensions.cjs').defaultManager});
