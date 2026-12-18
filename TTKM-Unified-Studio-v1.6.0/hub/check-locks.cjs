'use strict';
const path=require('node:path'),fs=require('node:fs'),net=require('node:net'),locks=require('./session-lock.cjs'),storage=require('./storage.cjs'),lease=require('../dds/bridge/lease.cjs'),runtime=require('./runtime-lease.cjs');
const bundle=path.resolve(__dirname,'..'),cfg=require('../bundle.config.json'),run=path.join(bundle,'workspace-data','run');
function free(port){return new Promise(resolve=>{const s=net.createServer();s.once('error',()=>resolve(false));s.listen(port,'127.0.0.1',()=>s.close(()=>resolve(true)))})}
(async()=>{
 const list=[locks.leaseFile(path.join(run,'bundle.lock')),locks.leaseFile(storage.profile+'.lock'),path.join(run,'registry-writer.lease.sqlite'),path.join(bundle,'dds','bridge-data','build.lock.lease.sqlite')];
 try{const b=storage.resolve();for(const k of ['engine','platform','world'])if(fs.existsSync(b[k].root))list.push(locks.leaseFile(path.join(b[k].root,'.ttkm-unified-storage.lock')),runtime.writerFile(b[k].root))}catch(e){console.log('Selection: '+e.message)}
 for(const p of Object.values(cfg.ports))console.log('Port '+p+': '+(await free(p)?'free':'occupied/unavailable'));
 for(const f of list){const i=fs.existsSync(f)?lease.probe(f):{state:'not created'};console.log(f+' | '+i.state+(i.reason?' | '+i.reason:''))}
 console.log('Persistent lease files are not stale locks. OS releases active locks on process exit. Never delete lease databases. Legacy markers are cleaned at startup. No game data changed.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
