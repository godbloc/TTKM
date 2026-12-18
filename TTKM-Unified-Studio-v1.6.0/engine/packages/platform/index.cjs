'use strict';
const G=require('./web/graph-core.js'),sdk=require('../sdk'),{performance}=require('node:perf_hooks');
const Game=require('./web/game-nodes.js'),c=sdk.nodeCatalog();
class PlatformError extends Error{constructor(code,message,status=400,detail){super(message);this.code=code;this.status=status;this.detail=detail}}
const reject=(code,msg,status=400,detail)=>{throw new PlatformError(code,msg,status,detail)};
function compile(graph){return G.publicPlan(G.compile(graph,c))}
function run(graph,parameters={},options={}){
 G.jsonSafe(parameters);G.jsonSafe(options);G.jsonSafe(graph);
 if(!graph||typeof graph!=='object'||Array.isArray(graph))reject('GRAPH_INVALID','Cần graph JSON',422);
 if(options.context!==undefined&&(!options.context||Array.isArray(options.context)||typeof options.context!=='object'))reject('BAD_CONTEXT','Context phải là JSON object');
 if(!parameters||Array.isArray(parameters)||typeof parameters!=='object')reject('BAD_PARAMETERS','Parameters phải là JSON object');
 const effective={...graph,context:{...graph.context,...(options.context||{})}},plan=G.compile(effective,c);
 if(!plan.valid)reject('GRAPH_INVALID','Graph chưa hợp lệ',422,G.publicPlan(plan));
 for(const k of Object.keys(parameters))if(!plan.inputs.some(i=>i.name===k))reject('BAD_PARAMETERS','Parameter không tồn tại: '+k);
 const paramValues=new Map();
 for(const i of plan.inputs){const n=plan.byId.get(i.nodeId),v=G.own(parameters,i.name)?parameters[i.name]:n.value;
  if(v===undefined)reject('MISSING_PARAMETER','Thiếu parameter '+i.name,422);try{G.schemaCheck(v,plan.descs.get(n.id).outputs[0].schema,c,i.name)}catch(e){reject('BAD_PARAMETERS',e.message,422)}paramValues.set(n.id,v)}
 const values=new Map(),outputs=Object.create(null),trace=[],debug=options.debug===true,start=performance.now();let bytes=0;
 for(const id of plan.order){const n=plan.byId.get(id),d=plan.descs.get(id),t=performance.now();let result;
  try{
   const input=['sdk','game'].includes(n.kind)?G.clone(n.inputs):{};
   for(const e of plan.incoming.get(id)){const upstream=values.get(e.from.node);if(!G.own(upstream,e.from.port))throw Error('Output tùy chọn không khả dụng: '+e.from.port);input[e.to.port]=upstream[e.from.port]}
   for(const p of d.inputs)if(G.own(input,p.id))G.schemaCheck(input[p.id],p.schema,c,p.id);
   if(n.kind==='input')result={value:paramValues.get(id)};
   else if(n.kind==='constant')result={value:n.value};
   else if(n.kind==='property'){if(!G.own(input.object,n.property))throw Error('Field không tồn tại trong giá trị');result={value:input.object[n.property]};G.schemaCheck(result.value,d.outputs[0].schema,c,'field')}
   else if(n.kind==='game'){result=Game.run(n,input);for(const p of d.outputs)G.schemaCheck(result[p.id],p.schema,c,p.id)}
   else if(n.kind==='output'){outputs[n.name]=input.value;result={value:input.value}}
   else{
    const select=[...plan.used.get(id)];const request={functionId:n.functionId,functionVersion:n.functionVersion,catalogHash:c.catalogHash,context:{...effective.context,...(d.context.required.includes('id')?{id:n.contextId||effective.context.id+':'+id}:{})},inputs:input,...(select.length?{select}:{})};
    sdk.validate(request);result=sdk.execute(request).outputs;
   }
   bytes+=Buffer.byteLength(JSON.stringify(result));if(bytes>8*1024*1024)throw Error('Kết quả vượt 8 MiB');
   values.set(id,result);trace.push({nodeId:id,title:n.label||d.title,status:'ok',ms:Math.round((performance.now()-t)*100)/100,...(debug?{outputs:result}:{})});
  }catch(e){trace.push({nodeId:id,title:n.label||d.title,status:'error',ms:Math.round((performance.now()-t)*100)/100,message:e.message});reject('NODE_EXECUTION',e.message,422,{nodeId:id,trace});}
 }
 return {graphId:graph.id,catalogHash:c.catalogHash,elapsedMs:Math.round((performance.now()-start)*100)/100,outputs,trace};
}
module.exports={catalog:()=>G.clone(c),compile,run,Graph:G,PlatformError,version:require('./package.json').version};
