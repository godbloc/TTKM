'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sdk=require('../sdk'),X=require('../engine/extensions.cjs'),G=require('../platform/web/graph-core.js');
const version=require('./package.json').version, FORMAT='TTKM.WorldGraph', MAX_TICK=1000000, MAX_QUEUE=512, MAX_LEDGER=2000, MAX_BYTES=16*1024*1024, MAX_DEPTH=16;
const own=(o,k)=>Object.hasOwn(o,k),clone=structuredClone,canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
class WorldError extends Error{constructor(code,msg,status=400){super(msg);this.code=code;this.status=status}}
const assert=(b,m,code='WORLD_INVALID',status=400)=>{if(!b)throw new WorldError(code,m,status)};
const idOK=v=>typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const eventIdOK=v=>typeof v==='string'&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const KINDS=[
 {id:'event',title:'Event Trigger',config:[],description:'Typed payload, clock and event identity. Exactly one root per route.'},
 {id:'state.read',title:'Read World State',config:['key'],description:'Read event-start snapshot of a declared world variable.'},
 {id:'sdk.call',title:'Native SDK Function',config:['functionId','functionVersion'],description:'Execute native deterministic SDK function through pinned catalog.'},
 {id:'graph.call',title:'Authored SDK Graph',config:['graph'],description:'Run an immutable snapshot of a user-authored pure SDK graph with the event context; expose Graph Inputs/Outputs.'},
 {id:'extension.call',title:'Plugin Function',config:['functionId','packageVersion'],description:'Execute active extension function through pinned catalog.'},
 {id:'addon.dispatch',title:'Addon Dispatch',config:['topic'],description:'Collect typed consequence proposals; does not commit them.'},
 {id:'logic.compare',title:'Compare / Condition',config:['op'],description:'Compare typed scalars; connect boolean result to an optional $guard input.'},
 {id:'state.set',title:'Set World State',config:['key'],description:'Stage a validated variable assignment. Commit only on event success.'},
 {id:'event.emit',title:'Emit Event',config:['topic','delayTicks'],description:'Stage an event with declared topic and positive tick delay.'},
 {id:'proposal.accept',title:'Accept Proposals',config:['topics','delayTicks'],description:'Accept only allowlisted proposals from a dispatch node, stage child events.'}
];
function implementationHash(){const h=crypto.createHash('sha256');function visit(dir,root){for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){if(e.isSymbolicLink())throw Error('Symlink in runtime source');const f=path.join(dir,e.name);if(e.isDirectory())visit(f,root);else if(e.isFile()&&/\.(?:cjs|js|json)$/.test(e.name))h.update(JSON.stringify([path.relative(root,f).replaceAll('\\','/'),crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')]))}}for(const rel of ['engine','sdk']){const d=path.join(__dirname,'..',rel);h.update(rel);visit(d,d)};for(const rel of ['../platform/index.cjs','../platform/web/graph-core.js','../platform/web/game-nodes.js']){h.update(rel);h.update(fs.readFileSync(path.join(__dirname,rel)))};for(const n of ['index.cjs','store.cjs','package.json']){const f=path.join(__dirname,n);if(fs.existsSync(f)){h.update(n);h.update(fs.readFileSync(f))}}return h.digest('hex')}
const LOADED_IMPLEMENTATION_HASH=implementationHash();
function catalogs(){assert(implementationHash()===LOADED_IMPLEMENTATION_HASH,'Runtime source changed; restart Platform before running','RUNTIME_RESTART',409);const native=sdk.nodeCatalog(),extension=sdk.extensions.catalog(),base={format:'TTKM.WorldNodeCatalog',version,graphFormat:FORMAT,graphVersion:1,nodeKinds:KINDS,nativeCatalogHash:native.catalogHash,extensionCatalogHash:extension.catalogHash,implementationHash:LOADED_IMPLEMENTATION_HASH,limits:{maxRoutes:24,maxNodesPerRoute:48,maxQueue:MAX_QUEUE,maxLedger:MAX_LEDGER,maxDepth:MAX_DEPTH,maxTick:MAX_TICK,maxFileBytes:MAX_BYTES},semantics:['event-transaction','ordered-ticks','positive-child-delay','typed-state','causal-ledger','catalog-pinned','viewer-read-only']};return {world:{...base,catalogHash:digest(base)},native,extension}}
function schemaMap(s){X.schemaMap(s);return s}
function validatePayload(schema,p){X.jsonGuard(p);X.values(schema,p)}
function validTopic(s){return X.fullId(s)}
function schemaForPort(s){if(s==='object'||s==='array'||s==='unknown')return {type:s};if(['number','boolean','string'].includes(s?.type))return s;return {type:'unknown'}}
function nativeType(port){const typ=port.schema?.type;return {type:typ==='integer'?'number':typeof typ==='string'?typ:'unknown'}}
function assignable(a,b){return !a||!b||a.type==='unknown'||b.type==='unknown'||a.type===b.type}
function descriptors(graph,route,cat){
 const native=new Map(cat.native.nodes.map(n=>[n.id,n])),ext=new Map(cat.extension.functions.map(n=>[n.id,n])),topics=new Map(cat.extension.rules.map(r=>[r.topic,r.inputs])),routes=new Map(graph.routes.map(r=>[r.topic,r])),out=new Map();
 for(const n of route.nodes){
  let inputs={},outputs={},required=[],conf=n.config;
  switch(n.kind){
   case 'event':X.exact(conf,[]);outputs={...route.payload,event: {type:'object'}};break;
   case 'state.read':X.exact(conf,['key']);assert(own(graph.state.schema,conf.key),'Unknown state variable: '+conf.key);outputs={value:graph.state.schema[conf.key]};break;
   case 'logic.compare':X.exact(conf,['op']);assert(['eq','neq','gt','gte','lt','lte'].includes(conf.op),'Invalid compare op');inputs={left:{type:'unknown'},right:{type:'unknown'}};outputs={result:{type:'boolean'}};break;
   case 'state.set':X.exact(conf,['key']);assert(own(graph.state.schema,conf.key),'Unknown state variable: '+conf.key);inputs={value:graph.state.schema[conf.key]};outputs={value:inputs.value};break;
   case 'sdk.call':{X.exact(conf,['functionId','functionVersion']);const d=native.get(conf.functionId);assert(d&&d.version===conf.functionVersion&&d.execution.stateWrites===false&&d.execution.deterministic,'Unavailable native function/version');inputs=Object.fromEntries(d.inputs.map(p=>[p.id,nativeType(p)]));outputs=Object.fromEntries(d.outputs.map(p=>[p.id,nativeType(p)]));required=d.inputs.filter(p=>p.required).map(p=>p.id);break}
   case 'graph.call':{X.exact(conf,['graph']);assert(Array.isArray(conf.graph?.nodes)&&conf.graph.nodes.every(x=>['input','constant','property','sdk','output'].includes(x.kind)),'Only pure SDK graphs can be embedded');const plan=G.compile(conf.graph,cat.native);assert(plan.valid,'Embedded SDK graph invalid: '+plan.issues.map(x=>x.message).join('; '));inputs=Object.fromEntries(plan.inputs.map(p=>[p.name,nativeType(plan.descs.get(p.nodeId).outputs[0])]));outputs=Object.fromEntries(plan.outputs.map(p=>[p.name,nativeType(plan.descs.get(p.nodeId).inputs[0])]));required=plan.inputs.filter(p=>!own(p,'default')).map(p=>p.name);break}
   case 'extension.call':{X.exact(conf,['functionId','packageVersion']);const d=ext.get(conf.functionId);assert(d&&d.packageVersion===conf.packageVersion,'Unavailable extension function/version');inputs=d.inputs;outputs=d.outputs;break}
   case 'addon.dispatch':X.exact(conf,['topic']);assert(topics.has(conf.topic),'Unavailable addon topic');inputs=topics.get(conf.topic);outputs={proposals:{type:'array'},count:{type:'number'}};break;
   case 'event.emit':X.exact(conf,['topic','delayTicks']);assert(routes.has(conf.topic)&&int(conf.delayTicks,1,10000),'Unknown target topic or delay invalid');inputs=routes.get(conf.topic).payload;outputs={eventId:{type:'string'}};break;
   case 'proposal.accept':X.exact(conf,['topics','delayTicks']);assert(Array.isArray(conf.topics)&&conf.topics.length>0&&conf.topics.length<=24&&new Set(conf.topics).size===conf.topics.length&&conf.topics.every(t=>routes.has(t))&&int(conf.delayTicks,1,10000),'Unknown accept topic or delay invalid');inputs={proposals:{type:'array'}};outputs={accepted:{type:'number'},rejected:{type:'number'}};break;
   default:assert(false,'Unknown node kind: '+n.kind)
  }
  if(!['sdk.call','graph.call'].includes(n.kind))required=Object.keys(inputs);if(n.kind!=='event'){assert(!own(inputs,'$guard'),'Reserved port');inputs={...inputs,'$guard':{type:'boolean'}}}out.set(n.id,{inputs,outputs,required});
 }
 return out
}
function compile(g,cat=catalogs(),{checkCatalog=true}={}){
 G.jsonSafe(g);X.exact(g,['format','graphVersion','id','name','worldCatalogHash','clock','state','routes','schedules']);
 assert(g.format===FORMAT&&g.graphVersion===1&&idOK(g.id)&&typeof g.name==='string'&&g.name.trim().length>0&&g.name.length<=120,'Invalid world graph');
 assert(typeof g.worldCatalogHash==='string'&&/^[a-f0-9]{64}$/.test(g.worldCatalogHash),'Invalid catalog hash');
 if(checkCatalog)assert(g.worldCatalogHash===cat.world.catalogHash,'World catalog changed; create/review a new deployment','CATALOG_MISMATCH',409);
 assert(Buffer.byteLength(JSON.stringify(g))<=256*1024,'World graph too large');X.exact(g.clock,['start','tickMs','seed']);assert(typeof g.clock.start==='string'&&Number.isFinite(Date.parse(g.clock.start))&&new Date(g.clock.start).toISOString()===g.clock.start&&int(g.clock.tickMs,1,86400000)&&int(g.clock.seed,0,0xffffffff)&&Number.isFinite(Date.parse(g.clock.start)+MAX_TICK*g.clock.tickMs)&&Date.parse(g.clock.start)+MAX_TICK*g.clock.tickMs<=8640000000000000,'Invalid clock');
 X.exact(g.state,['schema','initial']);schemaMap(g.state.schema);validatePayload(g.state.schema,g.state.initial);
 assert(Array.isArray(g.routes)&&g.routes.length>0&&g.routes.length<=24,'World must have 1–24 routes');const plans=new Map(),seenTopics=new Set();
 for(const r of g.routes){X.exact(r,['topic','payload','nodes']);assert(validTopic(r.topic)&&!seenTopics.has(r.topic),'Invalid/duplicate topic');seenTopics.add(r.topic);schemaMap(r.payload);assert(!own(r.payload,'event'),'Reserved payload port event');assert(Array.isArray(r.nodes)&&r.nodes.length>0&&r.nodes.length<=48,'Invalid node count');
 const ids=new Set();let events=0;
 for(const n of r.nodes){X.exact(n,['id','kind','config','inputs'],['label','position']);assert(idOK(n.id)&&!ids.has(n.id),'Invalid/duplicate node ID');ids.add(n.id);assert(KINDS.some(k=>k.id===n.kind),'Unknown node kind');if(n.label!==undefined)assert(typeof n.label==='string'&&n.label.length<=100,'Bad node label');if(n.position!==undefined){X.exact(n.position,['x','y']);assert(int(n.position.x,0,10000)&&int(n.position.y,0,10000),'Bad node position')}if(n.kind==='event')events++}
 assert(events===1,'Each route needs exactly one Event Trigger');
 }
 for(const r of g.routes){const byId=new Map(r.nodes.map(n=>[n.id,n])),ds=descriptors(g,r,cat),deps=new Map(),writes=new Set(),event=r.nodes.find(n=>n.kind==='event').id;
 for(const n of r.nodes){let d=ds.get(n.id);assert(n.inputs&&typeof n.inputs==='object'&&!Array.isArray(n.inputs),'Invalid node inputs');assert(d.required.every(k=>own(n.inputs,k))&&Object.keys(n.inputs).every(k=>own(d.inputs,k)),'Missing/unknown input on '+n.id);
 const upstream=new Set(n.id===event?[]:[event]);
 for(const [port,b] of Object.entries(n.inputs)){assert(b&&typeof b==='object'&&!Array.isArray(b),'Invalid binding: '+n.id+'.'+port);
 if(own(b,'ref')){X.exact(b,['ref']);X.exact(b.ref,['node','port']);const source=ds.get(b.ref.node);assert(source&&own(source.outputs,b.ref.port)&&b.ref.node!==n.id,'Unknown output reference');assert(assignable(schemaForPort(source.outputs[b.ref.port]),schemaForPort(d.inputs[port])),'Port type mismatch: '+n.id+'.'+port);upstream.add(b.ref.node)}
 else{X.exact(b,['value']);G.jsonSafe(b.value);const t=d.inputs[port].type;assert(t==='unknown'||(t==='array'?Array.isArray(b.value):t==='object'?b.value&&typeof b.value==='object'&&!Array.isArray(b.value):typeof b.value===t),'Literal type mismatch: '+n.id+'.'+port)}
 }
 if(n.kind==='state.set'){assert(!writes.has(n.config.key),'Multiple writers for '+n.config.key+' in one event');writes.add(n.config.key)}
 if(n.kind==='proposal.accept'){const src=n.inputs.proposals?.ref;assert(src&&src.port==='proposals'&&byId.get(src.node)?.kind==='addon.dispatch','Acceptance requires directly connected Addon Dispatch proposals')}
 deps.set(n.id,upstream)}
 const order=[],remaining=new Set(byId.keys());while(remaining.size){const ready=[...remaining].filter(id=>[...deps.get(id)].every(p=>!remaining.has(p))).sort();assert(ready.length>0,'Graph cycle');for(const id of ready){order.push(id);remaining.delete(id)}}
 plans.set(r.topic,{route:r,byId,descriptors:ds,order})
 }
 assert(Array.isArray(g.schedules)&&g.schedules.length<=12,'Invalid schedule count');const scheduleIds=new Set();for(const s of g.schedules){X.exact(s,['id','topic','everyTicks','startTick','payload']);assert(idOK(s.id)&&!scheduleIds.has(s.id)&&plans.has(s.topic)&&int(s.everyTicks,1,100000)&&int(s.startTick,1,MAX_TICK),'Invalid schedule');scheduleIds.add(s.id);validatePayload(plans.get(s.topic).route.payload,s.payload)}
 return {plans,cat,graph:g,revision:digest(g)}
}
function publicPlan(p){return {valid:true,revision:p.revision,worldCatalogHash:p.cat.world.catalogHash,routes:[...p.plans.values()].map(x=>({topic:x.route.topic,order:x.order,nodes:[...x.descriptors].map(([id,d])=>({id,...d}))}))}}
function initial(p){return {format:'TTKM.WorldRuntime',version:1,graph:clone(p.graph),revision:p.revision,plan:publicPlan(p),tick:0,state:clone(p.graph.state.initial),queue:[],ledger:[],nextSequence:1,lastCommit:0}}
function known(s,eventId){return s.queue.find(e=>e.id===eventId)||s.ledger.find(e=>e.event.id===eventId)?.event}
function enqueue(s,p,request){X.exact(request,['eventId','topic','payload']);assert(eventIdOK(request.eventId)&&!request.eventId.startsWith('sys:'),'Invalid external event ID');const r=p.plans.get(request.topic);assert(r,'Unknown topic');validatePayload(r.route.payload,request.payload);const prior=known(s,request.eventId);
 if(prior){assert(prior.causeEventId===null&&prior.origin==='external'&&prior.topic===request.topic&&digest(prior.payload)===digest(request.payload),'Event ID conflict','EVENT_CONFLICT',409);return {duplicate:true,event:prior}}
 assert(s.tick<MAX_TICK&&s.queue.length<MAX_QUEUE&&s.ledger.length+s.queue.length<MAX_LEDGER,'World capacity reached','WORLD_LIMIT',409);
 const e={id:request.eventId,topic:request.topic,payload:clone(request.payload),dueTick:s.tick+1,causeEventId:null,depth:0,origin:'external',sequence:s.nextSequence++};s.queue.push(e);return {duplicate:false,event:e}
}
function context(s,e){let now=new Date(Date.parse(s.graph.clock.start)+s.graph.clock.tickMs*s.tick).toISOString(),seed=parseInt(digest([s.graph.clock.seed,e.id]).slice(0,8),16);return {now,seed,id:'world-'+digest([s.graph.id,e.id]).slice(0,36)}}
function bounded(v){const raw=JSON.stringify(v);assert(raw!==undefined&&Buffer.byteLength(raw)<=256*1024,'Node result exceeds 256 KiB');return clone(v)}
function traceValue(v){const raw=JSON.stringify(v);return Buffer.byteLength(raw)<=8192?clone(v):{truncated:true,sha256:digest(v),bytes:Buffer.byteLength(raw)}}
function executeEvent(s,p,e){const plan=p.plans.get(e.topic),values=new Map(),stage=clone(s.state),children=[],trace=[],ctx=context(s,e),changes=[];let seq=s.nextSequence,failed=null;const skipped=new Set();
 function child(topic,payload,delay,node,extra=null){assert(e.depth<MAX_DEPTH&&s.tick+delay<=MAX_TICK,'Causal depth/tick limit');const target=p.plans.get(topic);assert(target,'Unknown emitted topic');validatePayload(target.route.payload,payload);assert(s.queue.length+children.length<MAX_QUEUE&&s.ledger.length+s.queue.length+children.length+1<MAX_LEDGER,'Queue/ledger capacity');const id='sys:'+digest([e.id,node,children.length,extra]).slice(0,64);assert(!known(s,id)&&!children.some(x=>x.id===id),'Duplicate derived event ID');children.push({id,topic,payload:clone(payload),dueTick:s.tick+delay,causeEventId:e.id,depth:e.depth+1,origin:extra?'proposal':'emit',proposalId:extra,sequence:seq++});return id}
 try{
 for(const id of plan.order){const n=plan.byId.get(id),input={},d=plan.descriptors.get(id);let out,subtrace=null;
 try{
 const blocked=Object.values(n.inputs).some(b=>b.ref&&skipped.has(b.ref.node));
 if(blocked){skipped.add(id);trace.push({nodeId:id,kind:n.kind,status:'skipped',reason:'upstream skipped'});continue}
 const guard=n.inputs.$guard;if(guard){const value=own(guard,'value')?guard.value:values.get(guard.ref.node)?.[guard.ref.port];assert(typeof value==='boolean','Guard requires boolean');if(!value){skipped.add(id);trace.push({nodeId:id,kind:n.kind,status:'skipped',reason:'guard false'});continue}}
 for(const [k,b] of Object.entries(n.inputs)){if(k==='$guard')continue;if(own(b,'value'))input[k]=clone(b.value);else{const v=values.get(b.ref.node);assert(v&&own(v,b.ref.port),'Missing upstream output '+b.ref.port);input[k]=clone(v[b.ref.port])}}
 switch(n.kind){
 case 'event':out={...clone(e.payload),event:{...clone(e),tick:s.tick,context:ctx}};break;
 case 'state.read':out={value:clone(s.state[n.config.key])};break;
 case 'logic.compare':{const a=input.left,b=input.right,op=n.config.op;assert(['number','string','boolean'].includes(typeof a)&&typeof a===typeof b,'Compare requires same scalar types');if(!['eq','neq'].includes(op))assert(typeof a==='number','Ordered comparison requires numbers');out={result:op==='eq'?a===b:op==='neq'?a!==b:op==='gt'?a>b:op==='gte'?a>=b:op==='lt'?a<b:a<=b};break}
 case 'state.set':{const k=n.config.key;validatePayload({[k]:s.graph.state.schema[k]},{[k]:input.value});stage[k]=clone(input.value);out={value:input.value};break}
 case 'sdk.call':{const f=p.cat.native.nodes.find(f=>f.id===n.config.functionId),context={now:ctx.now,seed:ctx.seed,...(f.context.required.includes('id')?{id:'world-'+digest([ctx.id,id]).slice(0,36)}:{})};out=sdk.execute({functionId:f.id,functionVersion:f.version,catalogHash:p.cat.native.catalogHash,context,inputs:input}).outputs;break}
 case 'graph.call':{const r=require('../platform').run(n.config.graph,input,{debug:true,context:{now:ctx.now,seed:ctx.seed,id:'world-'+digest([ctx.id,id]).slice(0,36)}});out=r.outputs;subtrace=traceValue(r.trace);break}
 case 'extension.call':out=sdk.extensions.execute({catalogHash:p.cat.extension.catalogHash,functionId:n.config.functionId,packageVersion:n.config.packageVersion,inputs:input,context:{now:ctx.now,seed:ctx.seed}}).outputs;break;
 case 'addon.dispatch':{const r=sdk.extensions.dispatch({catalogHash:p.cat.extension.catalogHash,topic:n.config.topic,eventId:e.id,inputs:input,context:{now:ctx.now,seed:ctx.seed}});out={proposals:r.proposals,count:r.proposals.length};break}
 case 'event.emit':out={eventId:child(n.config.topic,input,n.config.delayTicks,id)};break;
 case 'proposal.accept':{let accepted=0,rejected=0;assert(Array.isArray(input.proposals),'Invalid proposals');for(const q of input.proposals){assert(q.causeEventId===e.id&&q.stateWrites===false,'Proposal identity mismatch');if(!n.config.topics.includes(q.topic)){rejected++;continue}child(q.topic,q.payload,n.config.delayTicks,id,q.id);accepted++}out={accepted,rejected};break}
 }
 values.set(id,bounded(out));trace.push({nodeId:id,kind:n.kind,status:'ok',inputs:traceValue(input),outputs:traceValue(out),...(subtrace?{subtrace}: {})})
 }catch(err){trace.push({nodeId:id,kind:n.kind,status:'error',error:String(err.message).slice(0,500),...(err.detail?.trace?{subtrace:traceValue(err.detail.trace)}:{})});throw err}
 }
 for(const k of Object.keys(stage))if(digest(stage[k])!==digest(s.state[k]))changes.push({key:k,before:s.state[k],after:stage[k]})
 }catch(err){failed=String(err.message).slice(0,500)}
 if(!failed){s.state=stage;s.queue.push(...children);s.nextSequence=seq;s.lastCommit++}
 const complete=new Set(trace.map(x=>x.nodeId));for(const id of plan.order)if(!complete.has(id))trace.push({nodeId:id,kind:plan.byId.get(id).kind,status:'skipped'});
 s.ledger.push({event:e,tick:s.tick,context:ctx,revision:s.revision,status:failed?'rolled-back':'committed',error:failed,stateChanges:failed?[]:changes,emitted:failed?[]:children.map(x=>({id:x.id,topic:x.topic,dueTick:x.dueTick,proposalId:x.proposalId})),trace});return !failed
}
function advanceOne(s,p){assert(s.tick<MAX_TICK,'Maximum tick reached','WORLD_LIMIT',409);s.tick++;
 for(const x of [...s.graph.schedules].sort((a,b)=>a.id.localeCompare(b.id))){if(s.tick<x.startTick||(s.tick-x.startTick)%x.everyTicks!==0)continue;assert(s.queue.length<MAX_QUEUE&&s.ledger.length+s.queue.length<MAX_LEDGER,'Scheduler capacity','WORLD_LIMIT',409);s.queue.push({id:'sys:'+digest(['schedule',s.graph.id,x.id,s.tick]),topic:x.topic,payload:clone(x.payload),dueTick:s.tick,causeEventId:null,depth:0,origin:'schedule',sequence:s.nextSequence++})}
 const due=s.queue.filter(e=>e.dueTick<=s.tick).sort((a,b)=>a.dueTick-b.dueTick||a.sequence-b.sequence);
 for(const e of due){assert(s.ledger.length<MAX_LEDGER,'Ledger full','WORLD_LIMIT',409);s.queue=s.queue.filter(x=>x.id!==e.id);executeEvent(s,p,e)}
 return s
}
module.exports={version,catalogs,compile,publicPlan,initial,enqueue,advanceOne,digest,WorldError,idOK,eventIdOK,MAX_BYTES,MAX_LEDGER,MAX_QUEUE,MAX_TICK};
