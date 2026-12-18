'use strict'
const fs=require('node:fs'),path=require('node:path')
function read(file=path.resolve(__dirname,'../../conf/settings.json')){
 const cfg=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
 const port=cfg?.server?.port
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('conf/settings.json: server.port must be an integer from 1 to 65535')
 return {host:'127.0.0.1',port}
}
// Local file signalling only. No HTTP shutdown route.
function watch(port,stop){
 const dir=path.join(process.env.LOCALAPPDATA||require('node:os').homedir(),'TTKM','Run')
 const marker=path.join(dir,'server-'+port+'-'+process.pid+'.json')
 const nonce=require('node:crypto').randomUUID()
 const flag=path.join(dir,nonce+'.stop')
 try{
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(marker,JSON.stringify({root:path.resolve(__dirname,'..'),nonce}),{flag:'wx'})
 }catch(e){console.warn('TTKM: restart signal unavailable: '+e.message);return ()=>{}}
 const clean=()=>{
  clearInterval(timer)
  for(const file of [marker,flag])try{fs.unlinkSync(file)}catch{}
 }
 const timer=setInterval(()=>{if(fs.existsSync(flag)){clean();stop()}},300)
 timer.unref()
 process.once('exit',clean)
 return clean
}
module.exports={read,watch}
if(require.main===module)console.log(read().port)
