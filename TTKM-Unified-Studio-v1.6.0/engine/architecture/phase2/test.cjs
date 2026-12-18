'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../../packages/engine'),base=require('../phase1/baseline.hash.json'),{digest}=require('../phase1/hash.cjs');
const ctx={now:'2026-12-16T00:00:00.000Z',seed:123,id:'phase2-test'};
assert.equal(E.manifest.legacyEngineHash,base.sourceEngineHash);
for(const c of base.results)assert.equal(digest(E.execute('calculate',[c.input],ctx)),c.sha256,JSON.stringify(c.input));
for(const [key,fn] of Object.entries({masters:'masters',skills:'skillRegistry',effects:'cultivationEffectRegistry',celestial:'celestialRegistry'}))assert.equal(digest(E.execute(fn,[],ctx)),base.catalogs[key],key);
const input={name:'Phase 2',birthDate:'2000-01-01',gender:'nam'};
const a=E.execute('createCharacter',[input],ctx),b=E.execute('createCharacter',[input],ctx);
assert.deepEqual(a,b);assert.equal(a.state.identity.id,ctx.id);assert.throws(()=>E.execute('createCharacter',[input],{now:ctx.now}));assert.throws(()=>E.execute('calculate',[]));assert.throws(()=>E.execute('unknown',[],ctx));
for(const f of E.manifest.legacyFiles){assert.ok(fs.statSync(path.join(__dirname,'../../packages/engine/algorithms',f)).isFile());assert.ok(!fs.existsSync(path.join(__dirname,'../../app/core/legacy',f)),'duplicate '+f);}
assert.ok(!fs.existsSync(path.join(__dirname,'../../packages/engine/legacy-bundle.cjs')));
console.log('PASS: 18 calculations, 4 catalogs, deterministic creation, canonical scripts');
