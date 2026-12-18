'use strict';
// A dedicated SQLite connection holds an OS-backed RESERVED write lock.
// No schema or application data is written. Its file may persist indefinitely.
// Never unlink a lease database: another process may have it open.
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
function acquire(file){
 file=path.resolve(file);
 if(process.platform==='win32'&&/^[\\/]{2}/.test(file))throw Error('TTKM lease requires a local disk: '+file);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 try{const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink())throw Error('Not a regular lease database: '+file)}catch(e){if(e.code!=='ENOENT')throw e}
 let db;
 try{
  db=new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=0; BEGIN IMMEDIATE;');
  return {file,db};
 }catch(e){
  try{db?.close()}catch{}
  const busy=e.errcode===5||e.errcode===6||/database is locked|database table is locked/i.test(e.message);
  const err=Error(busy?'TTKM active writer lease: '+file+' — another process is still running; stop it and retry.':'TTKM lease I/O error: '+file+' — '+e.message);
  err.code=busy?'TTKM_LEASE_BUSY':'TTKM_LEASE_IO';throw err;
 }
}
function release(l){if(!l||l.released)return;l.released=true;try{l.db.exec('ROLLBACK')}finally{l.db.close()}}
function probe(file){let l;try{l=acquire(file);return {state:'free'}}catch(e){return {state:e.code==='TTKM_LEASE_BUSY'?'active':'error',reason:e.message}}finally{release(l)}}
function removeMarker(file){
 try{
  const s=fs.lstatSync(file);
  if(s.isFile()||s.isSymbolicLink())fs.unlinkSync(file);
  else if(s.isDirectory())fs.rmdirSync(file);
  else throw Error('Unexpected marker type');
  console.log('TTKM_LEGACY_LOCK_CLEARED '+file);
 }catch(e){if(e.code!=='ENOENT')console.warn('TTKM marker cleanup warning: '+file+' | '+e.message)}
}
function cleanLegacy(file){removeMarker(file);removeMarker(file+'.recovery')}
module.exports={acquire,release,probe,cleanLegacy,removeMarker};
