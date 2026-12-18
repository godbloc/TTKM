'use strict';
const A=require('node:assert/strict'),P=require('../../packages/platform'),G=P.Graph,S=require('../../packages/sdk'),{samples}=require('../../packages/platform/samples.cjs'),{createStore}=require('../../packages/platform/storage.cjs'),os=require('node:os'),path=require('node:path'),fs=require('node:fs');
const c=P.catalog(),[character,combat]=samples(),copy=G.clone;
A.equal(c.nodes.length,30);A.deepEqual(c,S.nodeCatalog());
for(const graph of samples())A.equal(P.compile(graph).valid,true);
let a=P.run(character),b=P.run(combat,{power:100},{debug:true});
A.equal(a.outputs.health,a.outputs.stats.HP);A.equal(a.outputs.health,20);A.ok(Math.abs(b.outputs.damage-66.66666666666666)<1e-9);A.equal(b.trace.length,7);
A.deepEqual(P.run(combat,{power:150}).outputs,P.run(combat,{power:150}).outputs);
A.equal(P.run(combat,{power:200}).outputs.damage,2*b.outputs.damage);
const graph=copy(character);graph.nodes.reverse();A.equal(P.run(graph).outputs.health,a.outputs.health);A.ok(P.compile(graph).order.indexOf('create')<P.compile(graph).order.indexOf('snapshot'));
function invalid(mut,code){const g=copy(combat);mut(g);const p=P.compile(g);A.equal(p.valid,false);A.ok(p.issues.some(i=>i.code===code),JSON.stringify(p.issues));A.throws(()=>P.run(g),e=>e.code==='GRAPH_INVALID')}
invalid(g=>g.catalogHash='0'.repeat(64),'CATALOG_MISMATCH');
invalid(g=>g.nodes.find(n=>n.id==='damage').functionVersion=999,'NODE_INVALID');
invalid(g=>g.edges.splice(0,1),'MISSING_INPUT');
invalid(g=>g.nodes.find(n=>n.id==='attack').typeId='json.string','EDGE_INVALID');
invalid(g=>g.edges.push(copy(g.edges[0])),'EDGE_INVALID');
invalid(g=>g.nodes.push(copy(g.nodes[0])),'NODE_ID');
invalid(g=>g.nodes.find(n=>n.id==='attack').value='abc','NODE_INVALID');
invalid(g=>g.nodes.find(n=>n.id==='dmg').name='reflect','NODE_INVALID');
invalid(g=>g.context.seed=-1,'GRAPH_INVALID');
const cyc=copy(character);cyc.nodes.push({id:'v',kind:'sdk',x:80,y:90,functionId:'ttkm.character.validate',functionVersion:1,inputs:{}});cyc.edges.push({from:{node:'v',port:'state'},to:{node:'v',port:'state'}});A.equal(P.compile(cyc).valid,false);
const two=copy(character);two.nodes.push({id:'v1',kind:'sdk',x:0,y:0,functionId:'ttkm.character.validate',functionVersion:1,inputs:{}},{id:'v2',kind:'sdk',x:0,y:0,functionId:'ttkm.character.validate',functionVersion:1,inputs:{}});two.edges.push({from:{node:'v1',port:'state'},to:{node:'v2',port:'state'}},{from:{node:'v2',port:'state'},to:{node:'v1',port:'state'}});A.ok(P.compile(two).issues.some(i=>i.message.includes('vòng lặp')));
A.throws(()=>P.run(combat,{power:'wrong'}),e=>e.code==='BAD_PARAMETERS');
A.throws(()=>P.run(combat,{power:100,unknown:0}),e=>e.code==='BAD_PARAMETERS');
const noDefault=copy(combat);delete noDefault.nodes[0].value;A.throws(()=>P.run(noDefault),e=>e.code==='MISSING_PARAMETER');A.equal(P.run(noDefault,{power:100}).outputs.damage,b.outputs.damage);
const wrongDomain=copy(combat);wrongDomain.nodes.find(n=>n.id==='attack').value=-100;A.throws(()=>P.run(wrongDomain),e=>e.code==='NODE_EXECUTION'&&e.detail.nodeId==='damage');
const create2=copy(character);let n=copy(create2.nodes.find(n=>n.id==='create'));n.id='create2';n.inputs={input:{name:'Tô Minh',birthDate:'0600-01-02',gender:'nam'}};create2.nodes.push(n);let r=P.run(create2,{}, {debug:true});A.notEqual(r.trace.find(x=>x.nodeId==='create').outputs.state.identity.id,r.trace.find(x=>x.nodeId==='create2').outputs.state.identity.id);
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-platform-test-'));
try{
 const store=createStore(root);A.equal(store.settings().port,6980);A.equal(store.listProjects().length,1);A.equal(store.listGraphs('ttkm-demo').length,2);
 const pr=store.createProject({id:'test-project',name:'Game test'});A.equal(pr.id,'test-project');let saved=store.saveGraph(pr.id,combat);A.equal(saved.graph.name,combat.name);
 A.throws(()=>store.saveGraph(pr.id,combat),e=>e.code==='REVISION_CONFLICT');
 const newGraph=copy(combat);newGraph.name='Updated';let update=store.saveGraph(pr.id,newGraph,saved.revision);A.notEqual(update.revision,saved.revision);
 A.throws(()=>store.saveGraph(pr.id,combat,saved.revision),e=>e.code==='REVISION_CONFLICT');
 A.throws(()=>store.createProject({id:'../evil',name:'bad'}),e=>e.code==='BAD_ID');
 store.saveSettings({port:16981});let reopened=createStore(root);A.equal(reopened.settings().port,16981);A.deepEqual(reopened.getGraph(pr.id,combat.id),update);A.equal(P.run(reopened.getGraph(pr.id,combat.id).graph,{power:100}).outputs.damage,b.outputs.damage);
 console.log('PASS 30 SDK descriptors, 4 native node types, DAG scheduling, typed edges, cycle/duplicate/missing/version/domain rejection, inputs, distinct character IDs, deterministic runtime, project persistence and revision conflicts.');
}finally{fs.rmSync(root,{recursive:true,force:true})}
