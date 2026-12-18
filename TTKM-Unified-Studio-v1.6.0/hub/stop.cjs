'use strict';
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const config=JSON.parse(fs.readFileSync(path.join(__dirname,'..','bundle.config.json'),'utf8')),origin='http://127.0.0.1:'+config.ports.hub;
 const r=await fetch(origin+'/api/status',{signal:AbortSignal.timeout(2000)});if(!r.ok)throw Error('Hub not available');
 const v=await r.json();
 // Verify exact bundle path; no on-disk lock marker is required.
 const own=fs.realpathSync(path.join(__dirname,'..'));
 if(!v.bundleRoot||fs.realpathSync(v.bundleRoot)!==own||!v.token||v.version!=='1.6.0')throw Error('This bundle instance is not running');
 const res=await fetch(origin+'/api/action/stop',{method:'POST',headers:{Origin:origin,'X-TTKM-Session':v.token},signal:AbortSignal.timeout(3000)});
 if(!res.ok)throw Error('Stop rejected');console.log('TTKM accepted stop request. Wait for its console to exit.');
})().catch(e=>{console.error('TTKM: '+e.message);process.exitCode=1});
