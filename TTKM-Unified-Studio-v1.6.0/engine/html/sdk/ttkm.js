(function(global){
'use strict'
const script=document.currentScript
const defaultURL=script?.dataset.api||new URL('/api/v1/',script?.src||location.href).href
function create({baseURL=defaultURL,timeout=12000}={}){
 const root=new URL(baseURL.replace(/\/?$/,'/'),location.href)
 async function request(name,input={},options={}){
  if(!/^[a-z][a-z0-9-]*$/.test(name))throw Error('Tên API không hợp lệ')
  const url=new URL(name,root),method=options.method||'GET',ac=new AbortController()
  const stop=()=>ac.abort()
  if(options.signal?.aborted)stop()
  options.signal?.addEventListener('abort',stop,{once:true})
  const timer=setTimeout(stop,timeout)
  try{
   const init={method,signal:ac.signal,credentials:'omit'}
   if(method==='GET'){for(const [k,v] of Object.entries(input))if(v!=null)url.searchParams.set(k,v)}
   else{init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(input)}
   const res=await fetch(url,init),j=await res.json()
   if(!res.ok||!j.ok)throw Object.assign(Error(j.error||'TTKM '+res.status),{status:res.status,code:j.code,path:j.path})
   return j.data
  }catch(e){
   if(e.name==='AbortError')throw Error('Yêu cầu bị hủy hoặc quá thời gian')
   if(e instanceof TypeError)throw Error('Không kết nối được TTKM. Kiểm tra máy chủ và nguồn trang.')
   throw e
  }finally{clearTimeout(timer);options.signal?.removeEventListener('abort',stop)}
 }
 const client={create,request,baseURL:root.href}
 for(const key of ['info','pages','skills','assets','cultivation','tuong','koan','npcs','registry','functions','schemas','node-catalog'])client[key]=(input,options)=>request(key,input,options)
 for(const key of ['calculate','character','trial','score','matrix','roll','judge','validate','execute','execute-batch'])client[key]=(input,options)=>request(key,input,{...options,method:'POST'})
 return Object.freeze(client)
}
global.TTKM=create()
})(globalThis)
