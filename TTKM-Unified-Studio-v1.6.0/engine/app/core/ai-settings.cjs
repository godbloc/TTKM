'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const dir=path.join(require('./project-data.cjs').root(),'settings','ai')
function file(p){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(p.id))throw Error('ID không hợp lệ')
 return path.join(dir,'provider-'+p.id+'.json')
}
const binding=p=>Buffer.from(JSON.stringify([p.id,p.type,p.endpoint]))
function windows(data,entropy,action){
 const cmd='Add-Type -AssemblyName System.Security; $inBytes=[Convert]::FromBase64String([Console]::ReadLine());$salt=[Convert]::FromBase64String([Console]::ReadLine());[Console]::Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::'+action+'($inBytes,$salt,[Security.Cryptography.DataProtectionScope]::CurrentUser)))'
 const out=require('node:child_process').spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',cmd],{input:data.toString('base64')+'\n'+entropy.toString('base64')+'\n',windowsHide:true,timeout:12000,encoding:'utf8'})
 if(out.status!==0||!out.stdout.trim())throw Error('Không thể dùng Windows DPAPI')
 return Buffer.from(out.stdout.trim(),'base64')
}
function master(create){
 const home=path.join(require('node:os').homedir(),'.ttkm'),f=path.join(home,'ai.key')
 if(create&&!fs.existsSync(f)){
  fs.mkdirSync(home,{recursive:true,mode:0o700})
  fs.writeFileSync(f,crypto.randomBytes(32),{flag:'wx',mode:0o600})
 }
 return fs.readFileSync(f)
}
function protect(p,k){
 const buf=Buffer.from(k)
 if(process.platform==='win32')return windows(buf,binding(p),'Protect')
 const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',master(true),iv)
 c.setAAD(binding(p))
 return Buffer.concat([iv,c.update(buf),c.final(),c.getAuthTag()])
}
function read(p){
 if(!fs.existsSync(file(p)))return ''
 try{
  const raw=Buffer.from(JSON.parse(fs.readFileSync(file(p),'utf8')).sealed,'base64')
  if(process.platform==='win32')return windows(raw,binding(p),'Unprotect').toString()
  const c=crypto.createDecipheriv('aes-256-gcm',master(false),raw.subarray(0,12))
  c.setAAD(binding(p));c.setAuthTag(raw.subarray(-16))
  return Buffer.concat([c.update(raw.subarray(12,-16)),c.final()]).toString()
 }catch{throw Error('Không đọc được khóa đã lưu. Nhập lại API key và kiểm tra.')}
}
function replace(p,body){
 const dest=file(p)
 if(!body){fs.rmSync(dest,{force:true});return}
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const tmp=dest+'.'+crypto.randomUUID()
 try{fs.writeFileSync(tmp,body,{mode:0o600,flag:'wx'});fs.renameSync(tmp,dest)}
 finally{fs.rmSync(tmp,{force:true})}
}
function update(p,k,commit){
 const old=fs.existsSync(file(p))?fs.readFileSync(file(p)):null
 replace(p,k?JSON.stringify({version:1,sealed:protect(p,k).toString('base64')}):null)
 try{commit()}catch(e){replace(p,old);throw e}
}
module.exports={read,update}
