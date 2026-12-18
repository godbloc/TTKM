'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {digest}=require('./hash.cjs'), E=require('../../app/core/engine.cjs');
const b=require('./baseline.hash.json');
assert.equal(E.engineHash,b.sourceEngineHash,'Engine identity changed');
assert.deepEqual(Object.keys(E).sort(),b.exports);
assert.deepEqual(E.files,b.legacyFiles);
for(const {input,sha256} of b.results)assert.equal(digest(E.calculate(input)),sha256,'calculate '+JSON.stringify(input));
const catalogs={masters:E.masters(),skills:E.skillRegistry(),effects:E.cultivationEffectRegistry(),celestial:E.celestialRegistry()};
for(const [key,v] of Object.entries(catalogs))assert.equal(digest(v),b.catalogs[key],key);
const full=path.join(__dirname,'baseline.json');
if(fs.existsSync(full)){const a=JSON.parse(fs.readFileSync(full,'utf8'));for(const [i,c] of a.results.entries()){assert.deepEqual(c.input,b.results[i].input);assert.equal(digest(c.output),b.results[i].sha256);assert.deepEqual(JSON.parse(JSON.stringify(E.calculate(c.input))),c.output);}for(const [key,v] of Object.entries(catalogs))assert.deepEqual(JSON.parse(JSON.stringify(v)),a.catalogs[key]);console.log('PASS: optional full fixture');}
console.log('PASS: '+b.results.length+' calculations, 4 catalogs, exports, original Engine hash');
