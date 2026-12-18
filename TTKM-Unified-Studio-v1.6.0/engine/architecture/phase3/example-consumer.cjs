'use strict';
// Integration example only. The production graph scheduler/compiler belongs to Game Platform.
const A=require('node:assert/strict'),S=require('../../packages/sdk');
const catalog=require('./TTKM-node-catalog.json'),graph=require('./example-graph.json');
A.deepEqual(catalog,S.nodeCatalog(),'export must match live contract');
A.equal(graph.catalogHash,catalog.catalogHash);
const byId=new Map(catalog.nodes.map(n=>[n.id,n]));
const graphNodes=new Map(graph.nodes.map(n=>[n.id,n]));
const results=new Map();
for(const n of graph.nodes){
 const d=byId.get(n.functionId);A.ok(d);A.equal(n.functionVersion,d.version);
 const inputs={...n.inputs};
 for(const edge of graph.edges.filter(e=>e.to.node===n.id)){
  const source=graphNodes.get(edge.from.node),sourceDesc=byId.get(source.functionId);
  const out=sourceDesc.outputs.find(p=>p.id===edge.from.port),inp=d.inputs.find(p=>p.id===edge.to.port);
  A.ok(out&&inp);A.equal(out.typeId,inp.typeId,'wire type mismatch');
  A.ok(!Object.hasOwn(inputs,inp.id),'duplicate input binding');
  A.ok(results.has(source.id),'example requires topological order');
  const values=results.get(source.id);A.ok(Object.hasOwn(values,out.id),'output missing');
  inputs[inp.id]=values[out.id];
 }
 const r=S.execute({functionId:n.functionId,functionVersion:n.functionVersion,catalogHash:graph.catalogHash,context:graph.context,inputs,select:n.select});
 results.set(n.id,r.outputs);
}
A.ok(results.get('snapshot').stats.HP>0);
console.log('PASS catalog import, typed wire, state -> snapshot, combat node',results.get('snapshot'),results.get('damage'));
