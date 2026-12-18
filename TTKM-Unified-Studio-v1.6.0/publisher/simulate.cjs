'use strict';
// Read-only scenario runner: same World engine, detached in-memory state, no stores.
const W=require('../engine/packages/world');
function run(v){
 if(!v||Object.keys(v).some(k=>!['graph','ticks','events','seed'].includes(k))||!v.graph||!Number.isInteger(v.ticks)||v.ticks<1||v.ticks>24||!Array.isArray(v.events)||v.events.length>16)throw Error('Scenario requires graph, 1–24 ticks, at most 16 injected events');
 const graph=structuredClone(v.graph);if(v.seed!==undefined){if(!Number.isInteger(v.seed)||v.seed<0||v.seed>0xffffffff)throw Error('Seed must be uint32');graph.clock.seed=v.seed}
 const plan=W.compile(graph),s=W.initial(plan),initial=structuredClone(s.state),timeline=[];
 const inject=v.events.map((x,i)=>{if(!x||Object.keys(x).some(k=>!['beforeTick','topic','payload','eventId'].includes(k))||!Number.isInteger(x.beforeTick)||x.beforeTick<1||x.beforeTick>v.ticks)throw Error('Invalid injected event timing');return {...x,eventId:x.eventId||'sim:'+i}});
 for(let n=1;n<=v.ticks;n++){
  for(const e of inject.filter(e=>e.beforeTick===n))W.enqueue(s,plan,{eventId:e.eventId,topic:e.topic,payload:e.payload});
  const before=s.ledger.length;
  W.advanceOne(s,plan);
  const events=s.ledger.slice(before);timeline.push({tick:s.tick,clock:new Date(Date.parse(graph.clock.start)+s.tick*graph.clock.tickMs).toISOString(),state:structuredClone(s.state),processed:events.length,committed:events.filter(e=>e.status==='committed').length,rejected:events.filter(e=>e.status!=='committed').length,queued:s.queue.length});
  if(Buffer.byteLength(JSON.stringify(s))>W.MAX_BYTES)throw Error('Simulation memory snapshot exceeds World limit');
 }
 const events=s.ledger.map(e=>({id:e.event.id,topic:e.event.topic,causeEventId:e.event.causeEventId,origin:e.event.origin,tick:e.tick,status:e.status,error:e.error,changes:e.stateChanges,emitted:e.emitted}));
 const report={format:'TTKM.ScenarioReport',version:1,mode:'in-memory',graphId:graph.id,revision:plan.revision,catalogHash:plan.cat.world.catalogHash,seed:graph.clock.seed,ticks:s.tick,scenario:{graph,events:inject,ticks:v.ticks},initial,final:s.state,metrics:{processed:events.length,committed:events.filter(e=>e.status==='committed').length,rejected:events.filter(e=>e.status!=='committed').length,pending:s.queue.length},timeline,events,pending:s.queue.map(e=>({id:e.id,topic:e.topic,dueTick:e.dueTick,causeEventId:e.causeEventId}))};
 if(Buffer.byteLength(JSON.stringify(report))>4*1024*1024)throw Error('Scenario report exceeds 4 MiB');return {...report,digest:W.digest(report)}
}
if(require.main===module){process.on('disconnect',()=>process.exit(0));process.once('message',v=>{try{process.send({ok:true,data:run(v)},()=>process.exit(0))}catch(e){process.send({ok:false,error:e.message},()=>process.exit(0))}})}
module.exports={run};
