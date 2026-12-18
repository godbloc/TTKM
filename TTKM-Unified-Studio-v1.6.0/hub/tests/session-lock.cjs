'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),A=require('node:assert/strict'),{spawn}=require('node:child_process'),L=require('../session-lock.cjs');
const lease=require('../../dds/bridge/lease.cjs'),runtime=require('../runtime-lease.cjs');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-os-lease-')),f=path.join(tmp,'storage.json.lock');
const waitExit=c=>new Promise(r=>c.once('exit',r));
async function writer(file){
 const c=spawn(process.execPath,['-e','const l=require(process.argv[1]).acquire(process.argv[2]);console.log("READY");setInterval(()=>{},1000)',require.resolve('../../dds/bridge/lease.cjs'),file],{stdio:['ignore','pipe','pipe']});
 await new Promise((r,j)=>{c.stdout.once('data',r);c.once('exit',()=>j(Error('writer exited before readiness')));c.once('error',j)});
 return c
}
(async()=>{
 try{
  for(const marker of ['{',JSON.stringify({pid:process.pid,host:'another-host'}),'']){
   fs.writeFileSync(f,marker);fs.mkdirSync(f+'.recovery');
   const a=L.acquire(f);A(!fs.existsSync(f));A(!fs.existsSync(f+'.recovery'));
   A.throws(()=>L.acquire(f),/active writer lease/);L.release(a);
  }
  console.log('PASS malformed, empty, reused PID and abandoned recovery markers do not block');
  // Cross-process contention and actual abrupt termination.
  const db=L.leaseFile(f),c=await writer(db);try{A.throws(()=>L.acquire(f),/active writer lease/);A.equal(L.inspect(f).state,'active')}finally{const done=waitExit(c);c.kill('SIGKILL');await done}
  A(fs.existsSync(db));const b=L.acquire(f);L.release(b);A.equal(L.inspect(f).state,'free');console.log('PASS OS lock releases after forced termination; persistent file does not block');
  const root=path.join(tmp,'world'),dir=path.join(root,'projects','p','worlds','runtime');fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'demo.json'),'sentinel');fs.writeFileSync(path.join(dir,'demo.json.lock'),'');fs.writeFileSync(path.join(dir,'keep.tmp'),'important');
  const w=runtime.acquireWriter(root);try{A.throws(()=>runtime.acquireWriter(root),/active writer lease/);runtime.cleanWorld(root);A.equal(fs.readFileSync(path.join(dir,'demo.json'),'utf8'),'sentinel');A(!fs.existsSync(path.join(dir,'demo.json.lock')));A(fs.existsSync(path.join(dir,'keep.tmp')))}finally{lease.release(w)}
  console.log('PASS only known transient world locks cleared; actual data and unknown temp retained');
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
