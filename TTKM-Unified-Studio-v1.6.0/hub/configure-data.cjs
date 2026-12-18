'use strict';
const fs=require('node:fs'),path=require('node:path'),readline=require('node:readline/promises'),storage=require('./storage.cjs');
const bundle=path.resolve(__dirname,'..');
async function main(){
 if(process.argv.includes('--show')){console.log(JSON.stringify({profile:storage.profile,selection:storage.load(),suggested:storage.suggested},null,2));return}
 const leases=require('./session-lock.cjs'),bundleLock=leases.acquire(path.join(bundle,'workspace-data','run','bundle.lock'));let lock,rl;
 try{
  lock=storage.lockProfile();
  const prev=storage.load();
  if(process.argv.includes('--check')){const result=storage.resolve(prev);console.log(JSON.stringify(result,null,2));return}
  rl=readline.createInterface({input:process.stdin,output:process.stdout});
  console.log('\nTTKM Unified Studio — Storage Binding\n');
  console.log('Profile: '+storage.profile+'\nThis tool links directories. It does not copy, merge or delete databases.\nExisting mode allows Engine to perform its normal migrations/writes after launch.');
  console.log('Close every old TTKM Engine / SDK / Platform, and back up the whole data directories before linking.');
  if((await rl.question('Type YES if all old services are stopped and backups are complete: ')).trim().toUpperCase()!=='YES'){console.log('Cancelled. No profile change.');return}
  const next={...storage.defaults(),...(prev.world?{world:prev.world}:{})};
  for(const k of ['engine','platform']){
   console.log('\n'+(k==='engine'?'ENGINE / Character data':'PLATFORM / Projects and World data'));
   console.log('Current mode: '+prev[k]?.mode+(prev[k]?.root?' | '+prev[k].root:''));
   const choice=(await rl.question('[1] Existing directory\n[2] Isolated bundle directory\n[K] Keep current (default)\nChoose: ')).trim().toUpperCase()||'K';
   if(choice==='K')next[k]=prev[k];
   else if(choice==='2')next[k]={mode:'isolated'};
   else if(choice==='1'){const def=prev[k]?.root||storage.suggested[k];let p=(await rl.question('Enter FULL data directory ['+def+']: ')).trim();p=storage.expand(p||def);next[k]={mode:'existing',root:p}}
   else throw Error('Invalid option. No profile change.');
  }
  const b=storage.resolve(next);console.log('\nVerified selection:\n'+JSON.stringify(b,null,2));
  if((await rl.question('Type SAVE to store these bindings for future Studio versions: ')).trim().toUpperCase()!=='SAVE'){console.log('Cancelled. No profile change.');return}
  // Confirm no other Unified instance owns either selected external directory.
  const locks=storage.lockExisting(b);
  try{storage.save(next)}finally{locks.reverse().forEach(storage.release)}
  console.log('\nSaved: '+storage.profile+'\nRun Start-TTKM.bat. Verify active path and character count in Hub.');
 }finally{rl?.close();storage.release(lock);leases.release(bundleLock)}
}
main().catch(e=>{console.error('TTKM STORAGE: '+e.message);process.exitCode=1});
