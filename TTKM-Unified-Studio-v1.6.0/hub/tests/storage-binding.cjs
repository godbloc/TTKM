'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),A=require('node:assert/strict');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-storage-test-'));process.env.TTKM_STORAGE_CONFIG=path.join(tmp,'profile','storage.json');
const B=require('../storage.cjs'),L=require('../../engine/app/core/db-runtime.cjs'),D=require('../../engine/app/core/database.cjs'),P=require('../../engine/packages/platform/storage.cjs');
function group(name,fn){fn();console.log('PASS '+name)}
try{
 const e=path.join(tmp,'old-engine'),p=path.join(tmp,'old-platform');fs.mkdirSync(e);const rt=L.open(e,path.join(e,'core.sqlite'));rt.prepareWrite('/api/drafts/create');D.createDraft(rt.db,{name:'Storage Sentinel',birthDate:'0600-01-01',gender:'nam',createdAtUtc:'0618-01-01T00:00:00.000Z'});rt.close();P.createStore(p).createProject({id:'old-project',name:'Old Project'});
 const selection={format:'TTKM.StorageBinding',version:1,engine:{mode:'existing',root:e},platform:{mode:'existing',root:p}};
 group('default isolated; bind real split DB and old projects',()=>{A.equal(B.resolve().engine.mode,'isolated');const b=B.resolve(selection);A.equal(b.engine.inspection.characters,1);A(b.platform.inspection.projects.includes('old-project'));});
 group('persist config external to bundle and re-read',()=>{const lock=B.lockProfile();try{B.save(selection)}finally{B.release(lock)}A.equal(B.resolve().engine.root,e);A.equal(B.resolve().platform.root,p)});
 group('reject missing root, empty directory, nested directory and file path',()=>{for(const x of [tmp,path.join(tmp,'missing'),path.join(e,'databases','characters.sqlite')])A.throws(()=>B.resolve({...selection,engine:{mode:'existing',root:x}}));A.throws(()=>B.resolve({...selection,platform:{mode:'existing',root:e}}));});
 group('missing saved domain refused; no new database',()=>{const f=path.join(e,'databases','characters.sqlite'),bak=f+'.bak';fs.renameSync(f,bak);try{A.throws(()=>B.resolve(selection),/empty|missing/i);A(!fs.existsSync(f))}finally{fs.renameSync(bak,f)}});
 group('unknown newer layout/hash refused',()=>{const f=path.join(e,'database-layout.json'),raw=fs.readFileSync(f);try{const m=JSON.parse(raw);m.engineHash='0'.repeat(64);fs.writeFileSync(f,JSON.stringify(m));A.throws(()=>B.resolve(selection),/Unknown\/newer/)}finally{fs.writeFileSync(f,raw)}});
 group('exclusive binding/profile lock and clean release',()=>{let lock=B.lockProfile();try{A.throws(()=>B.lockProfile(),/lock/)}finally{B.release(lock)}const b=B.resolve(),locks=B.lockExisting(b);try{A.throws(()=>B.lockExisting(b),/lock/)}finally{locks.reverse().forEach(B.release)}A(!fs.existsSync(path.join(e,'.ttkm-unified-storage.lock')));A(!fs.existsSync(B.profile+'.lock'))});
 group('rebind refusal preserves old profile',()=>{const old=fs.readFileSync(B.profile);A.throws(()=>B.save({...selection,engine:{mode:'existing',root:tmp}}));A.deepEqual(fs.readFileSync(B.profile),old)});
 console.log('7 grouped checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
