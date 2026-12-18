'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),A=require('node:assert/strict'),z=require('node:zlib');
const t=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-portable-test-')),P=require('../portable-data.cjs'),L=require('../../engine/app/core/db-runtime.cjs'),S=require('../../engine/packages/platform/storage.cjs');
(async()=>{
 try{
  const engine=path.join(t,'engine'),platform=path.join(t,'platform'),plugins=path.resolve(__dirname,'../../engine/plugins');
  fs.mkdirSync(engine);const rt=L.open(engine,path.join(engine,'core.sqlite'));rt.close();S.createStore(platform);fs.mkdirSync(path.join(engine,'assets'),{recursive:true});fs.writeFileSync(path.join(engine,'assets','asset.bin'),Buffer.alloc(1024,42));
  const guard=require('../session-lock.cjs'),writer=require('../runtime-lease.cjs');
  for(const r of [engine,platform]){guard.release(guard.acquire(path.join(r,'.ttkm-unified-storage.lock')));writer.release(writer.acquireWriter(r))}
  const fingerprints={engine:'a'.repeat(64),platform:'b'.repeat(64)};
  const b=await P.create({engine,platform,plugins,parent:t,fingerprints});A(b.compressedBytes<b.bytes);
  const v=await P.verify(b.file);A.equal(v.files,b.files);
  const restored=await P.restore({file:b.file,parent:t,fingerprints});A.deepEqual(fs.readFileSync(path.join(restored.engine,'assets','asset.bin')),Buffer.alloc(1024,42));A.equal(restored.inspection.engine.layout,'split-seed-only');console.log('PASS seed-only store, binary asset, compress/verify/restore');
  await A.rejects(()=>P.restore({file:b.file,parent:t,fingerprints:{...fingerprints,engine:'c'.repeat(64)}}),/source differs/);console.log('PASS incompatible runtime refused');
  const raw=z.gunzipSync(fs.readFileSync(b.file)),magic=10,len=raw.readUInt32BE(magic),m=JSON.parse(raw.subarray(magic+4,magic+4+len)),data=raw.subarray(magic+4+len);A(m.entries.every(e=>!e.path.endsWith('.lease.sqlite')&&!e.path.endsWith('.ttkm-runtime-lease.sqlite')));console.log('PASS lease files excluded from backup');const corrupt=path.join(t,'corrupt.ttkm.gz');
  data[data.length-1]^=1;fs.writeFileSync(corrupt,z.gzipSync(raw));await A.rejects(()=>P.verify(corrupt),/Checksum mismatch/);console.log('PASS changed data with valid gzip CRC refused');
  m.entries.find(x=>x.type==='file').path='engine/../../evil';const j=Buffer.from(JSON.stringify(m)),n=Buffer.alloc(4);n.writeUInt32BE(j.length);fs.writeFileSync(corrupt,z.gzipSync(Buffer.concat([raw.subarray(0,magic),n,j,data])));await A.rejects(()=>P.restore({file:corrupt,parent:t,fingerprints}),/Non-portable filename|Missing parent/);A(!fs.existsSync(path.join(t,'evil')));console.log('PASS path traversal refused');
  await A.rejects(()=>P.create({engine,platform,plugins,parent:engine,fingerprints}),/inside/);console.log('PASS recursive backup destination refused');
 }finally{fs.rmSync(t,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
