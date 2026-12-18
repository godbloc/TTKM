'use strict';
// Compatibility adapter: the old path is only a marker to clean, never a lock.
const lease=require('../dds/bridge/lease.cjs');
const leaseFile=f=>f+'.lease.sqlite';
function acquire(f,options={}){
 const l=lease.acquire(leaseFile(f));
 try{if(options.clean!==false)lease.cleanLegacy(f);return {...l,f}}catch(e){lease.release(l);throw e}
}
function inspect(f){return lease.probe(leaseFile(f))}
module.exports={acquire,release:lease.release,inspect,leaseFile};
