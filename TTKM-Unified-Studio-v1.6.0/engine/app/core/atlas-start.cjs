'use strict'
const {port}=require('./server-settings.cjs').read()
const version=require('../package.json').version
const root='http://127.0.0.1:'+port, page=root+'/du-dia-chi/'
const get=path=>fetch(root+path,{redirect:'error',signal:AbortSignal.timeout(6000),headers:{Connection:'close'}})
async function verify(){
 const health=await (await get('/health')).json()
 const active=String(health.version||'').match(/^\d+\.\d+\.\d+$/)?.[0]||'unknown'
 console.log('TTKM port '+port+' | active v'+active+' | package v'+version)
 if(active!==version||health.status!=='ok')throw Error('Sai phien ban dang chay. Dong server cu bang Ctrl+C, roi mo lai DuDiaChi.bat.')
 const response=await get('/du-dia-chi/')
 if(!response.ok||!response.headers.get('content-type')?.includes('text/html')||!(await response.text()).includes('Dư Địa Chí'))throw Error('Du Dia Chi HTTP '+response.status+' - kiem tra app/public/atlas.html')
 const api=await get('/api/chan-nhan/atlas')
 if(!api.ok)throw Error('Atlas API HTTP '+api.status)
 const data=await api.json()
 if(data.places?.length!==24||data.uan?.length!==30||data.sects?.length!==8)throw Error('Thieu du lieu data/atlas')
 console.log('TTKM_ATLAS_OK 24 dia danh, 8 mon phai, 30 Uan | '+page)
 return page
}
async function open(){
 const url=await verify()
 require('./browser-launch.cjs').openWorkspace(url)
}
function warn(e){
 console.error('TTKM '+version+' | '+root+' | '+e.message)
 console.error('Kiem tra '+root+'/health . Neu cong bi chiem, kiem tra tien trinh truoc khi dung AdminStart.bat.')
}
if(require.main===module){
 // Check the listener before opening any databases in a second server.
 const socket=require('node:net').connect(port,'127.0.0.1')
 socket.once('connect',()=>{socket.destroy();open().catch(e=>{warn(e);process.exitCode=1})})
 socket.once('error',e=>{
  if(e.code!=='ECONNREFUSED'){warn(e);process.exitCode=1;return}
  process.argv.push('--atlas')
  require('../server.cjs')
 })
}
module.exports={verify,open,warn}
