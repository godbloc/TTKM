'use strict'
// Permit only the named character workspace on the published host.
// A reverse proxy may pass its local upstream Host instead of the public name.
module.exports=function allowed(req,p,port){
 const {host,origin}=req.headers
 const local=['localhost:'+port,'127.0.0.1:'+port].includes(host)
 if(local&&(!origin||['http://localhost:'+port,'http://127.0.0.1:'+port].includes(origin)))return true
 const workspace=/^\/api\/(chan-nhan(?:\/|$)|character-engine\/|portraits(?:\/|$)|language\/|characters\/(rename|import)$|assets\/(viewers|awakening)$)/.test(p)
 const domain='ttkm.xnest.info'
 if(!workspace||!(local||[domain,domain+':443'].includes(host)))return false
 return origin==='https://'+domain||(!origin&&req.method==='GET')
}
