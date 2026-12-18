'use strict';
const path=require('node:path'),{fork}=require('node:child_process');
let active=false;
async function run(v){
 if(active)throw Error('Simulation worker busy; wait for completion');
 active=true;try{return await new Promise((resolve,reject)=>{
  const c=fork(path.join(__dirname,'simulate.cjs'),[],{execArgv:['--max-old-space-size=128'],stdio:['ignore','ignore','ignore','ipc'],windowsHide:true});
  let settled=false;const finish=(err,val)=>{if(settled)return;settled=true;clearTimeout(timer);try{if(c.connected)c.disconnect()}catch{};if(err){try{c.kill()}catch{};reject(err)}else resolve(val)};
  const timer=setTimeout(()=>finish(Error('Simulation time limit (12 seconds)')),12000);
  c.once('message',x=>x?.ok?finish(null,x.data):finish(Error(x?.error||'Simulation failed')));c.once('error',e=>finish(e));c.once('exit',()=>finish(Error('Simulation worker exited')));c.send(v,e=>{if(e)finish(e)});
 })}finally{active=false}
}
module.exports={run};
