'use strict'
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const S=require('../core/server-settings.cjs'),root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-port-')),port=S.read().port
const target='http://127.0.0.1:'+port,dir=path.join(root,'TTKM','Run')
const live=new Set()
async function launch(ok){
 const p=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,LOCALAPPDATA:root,TTKM_DATA_ROOT:path.join(root,'db'),TTKM_DB:''},stdio:['ignore','pipe','pipe']})
 live.add(p);p.once('exit',()=>live.delete(p))
 let log=''
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error(log)),18000)
  p.stdout.on('data',d=>{log+=d;if(ok&&log.includes('TTKM_READY '+target+'\n')){clearTimeout(timer);resolve(p)}})
  p.stderr.on('data',d=>log+=d)
  p.once('exit',c=>{clearTimeout(timer);if(!ok&&c===1&&log.includes('AdminStart.bat'))resolve();else reject(Error(log))})
 })
}
async function run(){
 const tmp=path.join(root,'temp.json')
 for(const v of [0,-1,65536,1.2,'6969',null]){
  fs.writeFileSync(tmp,JSON.stringify({server:{port:v}}));A.throws(()=>S.read(tmp))
 }
 fs.writeFileSync(tmp,'\uFEFF{"server":{"port":7981}}');A.equal(S.read(tmp).port,7981)
 let p=await launch(true)
 const health=async()=>A.equal((await (await fetch(target+'/health')).json()).version,require('../package.json').version)
 await health()
 await launch(false)
 await health()
 const exit=once(p,'exit')
 if(process.platform==='win32'){
  const marker=JSON.parse(fs.readFileSync(path.join(dir,'server-'+port+'-'+p.pid+'.json')))
  fs.writeFileSync(path.join(dir,marker.nonce+'.stop'),'')
 }else p.kill('SIGTERM')
 A.equal((await exit)[0],0)
 p=await launch(true);await health()
 const stopped=once(p,'exit');p.kill();await stopped
 process.env.LOCALAPPDATA=root
 const signal=new Promise(resolve=>S.watch(port,resolve))
 const m=path.join(dir,'server-'+port+'-'+process.pid+'.json'),flag=path.join(dir,JSON.parse(fs.readFileSync(m)).nonce+'.stop')
 fs.writeFileSync(flag,'')
 const timer=setTimeout(()=>{throw Error('timeout')},5000)
 await signal;clearTimeout(timer);A.ok(!fs.existsSync(m)&&!fs.existsSync(flag))
 console.log('PASS fixed port '+port+', conflict, health, shutdown, restart, signal cleanup and validation')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{for(const p of live)p.kill();fs.rmSync(root,{force:true,recursive:true})})
