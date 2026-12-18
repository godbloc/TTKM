'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),W=require('../../engine/packages/world'),B=require('../building-contract.cjs'),S=require('../store.cjs');
let root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-world-unit-')),s;
try{
 s=S.open(root);const p='project-one',g=B.demoGraph(),w=g.id,rev=W.digest(g);s.deploy(p,g,rev);
 const b=B.example(p,w);A.equal(s.build(p,w,b,B.validate(b)).added,6);
 const changed=structuredClone(b);changed.definitions[0].name='New name';A.throws(()=>s.build(p,w,changed,B.validate(changed)),/migration required/);A.equal(s.entities(p,w).length,6);
 const invalid={...b,instances:[{id:'x',definitionId:'merchant',locationId:'missing',initialState:{}}]};A.throws(()=>s.build(p,w,invalid,B.validate(invalid)),/location/);A.equal(s.entities(p,w).length,6);
 const event={eventId:'external-combat',topic:'world.combat.calculate',payload:{power:10,absorb:1,reflect:1}};s.enqueue(p,w,event);s.step(p,w,2);A.equal(s.event(p,w,event.eventId).event.id,event.eventId);
 const c=s.session().token,v={project:p,world:w,locationId:'luu-ly-tran',requestId:'entry-unit',input:{name:'Sentinel',birthDate:'0600-01-01',gender:'nam'}};const player=s.join(c,v);
 A.equal(s.join(c,v).id,player.id);A.equal(s.characters(s.session().token).length,0);
 const legacy=W.initial(W.compile({...g,id:'old-world'}));W.enqueue(legacy,W.compile(legacy.graph),event);W.advanceOne(legacy,W.compile(legacy.graph));const copy=JSON.stringify(legacy);s.importLegacy(p,legacy);A.equal(JSON.stringify(legacy),copy);A.throws(()=>s.importLegacy(p,legacy),/already exists/);A.equal(s.readRuntime(p,'old-world').summary.tick,1);A.equal(s.enqueue(p,'old-world',event).duplicate,true);
 s.close();s=null;A.equal(S.inspect(root).worlds,2);s=S.open(root);A.equal(s.characters(c)[0].id,player.id);A.equal(s.enqueue(p,w,event).duplicate,true);A.throws(()=>s.enqueue(p,w,{...event,payload:{...event.payload,power:11}}),/conflict/);A.equal(s.readRuntime(p,w).summary.tick,2);
 console.log('PASS additive atomic design, invalid references, SDK player, owner isolation, persisted event dedup, legacy import no overwrite and restart');
}finally{if(s)s.close();fs.rmSync(root,{force:true,recursive:true})}
