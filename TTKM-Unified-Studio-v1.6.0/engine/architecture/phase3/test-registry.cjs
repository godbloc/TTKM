'use strict';
const A=require('node:assert/strict'),S=require('../../packages/sdk'),E=require('../../packages/engine'),C=S.nodeCatalog();
const ctx={now:'0620-01-01T00:00:00.000Z',seed:17,id:'phase3-left'};
const request=(id,inputs={},extra={})=>({functionId:id,functionVersion:1,catalogHash:C.catalogHash,inputs,context:ctx,...extra});
const all=new Set(),run=(id,inputs,extra)=>{const d=C.nodes.find(n=>n.id===id);A.ok(d,id);const q=request(id,inputs,extra);A.ok(S.validate(q).valid);const r=S.execute(q);all.add(d.engineFunction);A.equal(r.catalogHash,C.catalogHash);return r.outputs};
const fail=(fn,code)=>A.throws(fn,e=>e.code===code,e=>e.message);
A.equal(C.nodes.length,30);A.deepEqual(C.nodes.map(n=>n.engineFunction).sort(),[...E.functions].sort());
A.equal(S.functions({category:'combat'}).items.length,4);A.equal(S.functions({id:'ttkm.character.create'}).id,'ttkm.character.create');
const input={name:'Lý An',birthDate:'0600-01-01',gender:'nu'};
const state=run('ttkm.character.create',{input},{select:['state']}).state;
const other=run('ttkm.character.create',{input:{...input,name:'Tô Minh'}},{context:{...ctx,id:'phase3-right'},select:['state']}).state;
A.deepEqual(state,E.execute('createCharacter',[input,ctx.now,'player'],ctx).state);
const untouched=JSON.stringify(state);
const snap=run('ttkm.character.snapshot',{state},{select:['stats','astro']});A.deepEqual(snap.stats,E.execute('snapshot',[{state}],ctx).growth.stats);
const dmg=run('ttkm.combat.resolveElementalDamage',{P:100,A:20,R:10});A.deepEqual(dmg,E.execute('resolveElementalDamage',[100,20,10],ctx));
const hit=run('ttkm.combat.resolveElementalHit',{P:100,A:20,R:10,defenderMP:40,attackerMP:10,castCost:5});
A.equal(hit.cast,true);A.equal(run('ttkm.combat.resolveElementalHit',{P:100,A:20,R:10,defenderMP:40,attackerMP:0,castCost:5}).cast,false);
const used=run('ttkm.character.validate',{state}).state;A.deepEqual(used,state);
for(const n of C.nodes)if(n.example!==null&&!all.has(n.engineFunction))run(n.id,n.example);
for(const id of ['ttkm.journey.entry','ttkm.journey.calculate','ttkm.huyen.forms','ttkm.koan.inspect','ttkm.cultivation.effects','ttkm.celestial.inspect','ttkm.cultivation.recover','ttkm.skill.inspect'])run(id,{state});
run('ttkm.spirit.action',{state,actionId:'ENDURE_PRESSURE'});
run('ttkm.koan.resolve',{state,koanId:1,side:'VONG'});
run('ttkm.skill.transition',{previous:state,next:state});
run('ttkm.combat.trial',{left:state,right:other,maxRounds:3});
A.equal(JSON.stringify(state),untouched);
const blocked=[
 ['ttkm.cultivation.sudden',{state,layer:1}],
 ['ttkm.huyen.claim',{state,formId:1,signature:'invalid'}],
 ['ttkm.huyen.cancel',{state,formId:1,signature:'invalid'}]
];
for(const [id,i] of blocked){const q=request(id,i);A.equal(S.validate(q).valid,true);fail(()=>S.execute(q),'ENGINE_REJECTED');all.add(C.nodes.find(n=>n.id===id).engineFunction);}
// Satisfy real Engine domain conditions without writing or using database fixtures.
const form=run('ttkm.huyen.forms',{state}).result[0],path=form.paths[0];
const reqs=new Map(path.daoRequirements.map(x=>[x.koanId,x.outcome]));
let ready=state;
for(let i=1;i<=30;i++)ready=run('ttkm.koan.resolve',{state:ready,koanId:i,side:reqs.get(i)==='V'?'VONG':'CHAN'}).state;
A.equal(run('ttkm.cultivation.sudden',{state:ready,layer:1}).state.cultivationLevel,1);
// Test fixture for final cultivation level; not a live state writer or gameplay shortcut.
ready={...ready,cultivationLevel:60,tuVi:{...ready.tuVi,haos:Array.from({length:60},()=>Array(6).fill(4))}};
const claimed=run('ttkm.huyen.claim',{state:ready,formId:form.id,signature:path.signature}).state;
A.equal(claimed.huyenClaims[form.id],path.signature);
const canceled=run('ttkm.huyen.cancel',{state:claimed,formId:form.id,signature:path.signature}).state;
A.deepEqual(canceled,ready);
A.equal(all.size,30);
fail(()=>S.execute(request('unknown')),'FUNCTION_NOT_FOUND');
fail(()=>S.execute({...S.example(),functionVersion:2}),'VERSION_MISMATCH');
fail(()=>S.execute({...S.example(),catalogHash:'stale'}),'CATALOG_MISMATCH');
fail(()=>S.execute({...S.example(),inputs:{P:'100',A:20,R:10}}),'INVALID_INPUT');
fail(()=>S.execute({...S.example(),inputs:{P:100,A:20,R:10,unsafe:true}}),'INVALID_INPUT');
fail(()=>S.execute({...S.example(),context:{now:ctx.now}}),'INVALID_INPUT');
fail(()=>S.execute({...S.example(),context:{now:'2026-02-30T00:00:00.000Z',seed:1}}),'INVALID_INPUT');
fail(()=>S.execute({...S.example(),inputs:JSON.parse('{"P":1,"A":2,"R":3,"__proto__":{}}')}),'UNSAFE_KEY');
fail(()=>S.execute(request('ttkm.character.create',{input},{context:{now:ctx.now,seed:1}})),'INVALID_CONTEXT');
fail(()=>S.execute({...S.example(),select:['missing']}),'INVALID_INPUT');
fail(()=>S.executeBatch({calls:Array(9).fill(S.example())}),'INVALID_REQUEST');
A.deepEqual(S.executeBatch({calls:[S.example(),S.example()]}).results,[S.execute(S.example()),S.execute(S.example())]);
A.deepEqual(S.execute(S.example()),S.execute(S.example()));
// Machine-readable edge: exact shared type, named output & input, pinned registry.
const a=C.nodes.find(n=>n.id==='ttkm.character.create'),b=C.nodes.find(n=>n.id==='ttkm.character.snapshot');
A.equal(a.outputs.find(p=>p.id==='state').typeId,b.inputs.find(p=>p.id==='state').typeId);
console.log('PASS 30 descriptors, 30 successful functions, 3 domain rejections, state connection, deterministic combat, typed schema, pinning, unsafe keys, batch');
