'use strict';
// Persistent local backup repository. UI/API use archive IDs, not arbitrary file paths.
const fs=require('node:fs'),f=fs.promises,path=require('node:path'),crypto=require('node:crypto'),{Transform}=require('node:stream'),{pipeline}=require('node:stream/promises'),B=require('./storage.cjs'),portable=require('./portable-data.cjs');
const config=path.join(path.dirname(B.profile),'backup-repository.json'),defaultRoot=path.join(path.dirname(B.profile),'Backups');
const extension='.ttkm.gz',maxUpload=64*1024**3,assert=(v,m)=>{if(!v)throw Error(m)},idFor=n=>crypto.createHash('sha256').update(n).digest('hex');
function stamp(){return new Date().toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomUUID().slice(0,8)}
function label(raw){
 assert(raw===undefined||typeof raw==='string','Tên backup không hợp lệ');
 const n=(raw||'').trim().normalize('NFC');assert([...n].length<=64,'Tên backup tối đa 64 ký tự');
 assert(!/[\\/<>:"|?*\x00-\x1f]/.test(n),'Tên backup chỉ là tên, không phải đường dẫn');
 return n.replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'')||'Data'
}
function selection(){
 if(!fs.existsSync(config))return {root:defaultRoot,configured:false};
 const v=JSON.parse(fs.readFileSync(config,'utf8'));
 assert(v.format==='TTKM.BackupRepository'&&v.version===1&&typeof v.root==='string'&&path.isAbsolute(v.root),'Cấu hình kho backup không hợp lệ; chọn lại kho');
 return {root:v.root,configured:true}
}
function createManager({forbidden=()=>[] }={}){
 const tickets=new Map();
 function checkSafe(p){for(const r of forbidden().filter(Boolean))assert(!B.within(p,r),'Chọn kho ngoài thư mục chương trình và kho dữ liệu đang ghi');return p}
 function validate(p){
  assert(typeof p==='string'&&p.length<=4096,'Chọn thư mục kho lưu trữ');
  const a=B.expand(p);assert(path.isAbsolute(a),'Chọn thư mục có sẵn bằng Browse');
  const st=fs.lstatSync(a);assert(st.isDirectory()&&!st.isSymbolicLink(),'Kho phải là thư mục thực, không phải liên kết');
  const r=fs.realpathSync(a);checkSafe(r);fs.accessSync(r,fs.constants.R_OK|fs.constants.W_OK);return r
 }
 function root(){
  const s=selection();
  if(!s.configured&&!fs.existsSync(s.root)){
   // Only the default is created; never silently substitute a missing configured disk.
   checkSafe(s.root);fs.mkdirSync(s.root,{recursive:true});
  }
  const r=validate(s.root);if(s.configured)assert(B.same(s.root,r),'Kho đã đổi đường dẫn vật lý; chọn lại kho');return r
 }
 function describe(){try{const s=selection();return {...s,error:null}}catch(e){return {root:null,configured:false,error:e.message}}}
 function set(p){
  const r=validate(p),all=scan(r);fs.mkdirSync(path.dirname(config),{recursive:true});
  const t=config+'.'+crypto.randomUUID()+'.tmp';
  try{fs.writeFileSync(t,JSON.stringify({format:'TTKM.BackupRepository',version:1,root:r},null,2)+'\n',{flag:'wx',mode:0o600});fs.renameSync(t,config)}finally{fs.rmSync(t,{force:true})}
  tickets.clear();return {root:r,items:all.slice(0,2000),total:all.length,truncated:all.length>2000}
 }
 function scan(r){
  const entries=[];
  for(const e of fs.readdirSync(r,{withFileTypes:true})){
   if(!e.isFile()||e.isSymbolicLink()||!e.name.toLowerCase().endsWith(extension))continue;
   const file=path.join(r,e.name);let st;try{st=fs.lstatSync(file)}catch(err){if(err.code==='ENOENT')continue;throw err}
   if(!st.isFile()||st.isSymbolicLink())continue;
   entries.push({id:idFor(e.name),name:e.name,bytes:st.size,modifiedAt:st.mtime.toISOString()})
  }
  return entries.sort((a,b)=>b.modifiedAt.localeCompare(a.modifiedAt)||a.name.localeCompare(b.name))
 }
 function list(){const r=root(),all=scan(r);return {root:r,items:all.slice(0,2000),total:all.length,truncated:all.length>2000}}
 function locate(id){
  assert(typeof id==='string'&&/^[a-f0-9]{64}$/.test(id),'Chọn một bản backup trong danh sách');
  const r=root(),item=scan(r).find(x=>x.id===id);assert(item,'Không tìm thấy bản backup trong kho hiện tại; làm mới danh sách');
  const file=path.join(r,item.name),st=fs.lstatSync(file);assert(st.isFile()&&!st.isSymbolicLink()&&B.same(fs.realpathSync(file),file),'Tệp backup không hợp lệ');return {...item,file,root:r}
 }
 function restoreParent(r){
  assert(B.same(root(),r),'Kho đã đổi; chọn lại bản backup');
  const p=path.join(r,'restored');if(!fs.existsSync(p))fs.mkdirSync(p,{mode:0o700});
  const actual=validate(p);assert(B.same(p,actual),'Thư mục restored không hợp lệ');return actual
 }
 function ticket(id){
  const item=locate(id),now=Date.now();
  for(const [k,t] of tickets)if(t.exp<=now)tickets.delete(k);
  if(tickets.size>=128)tickets.delete(tickets.keys().next().value);
  const key=crypto.randomBytes(24).toString('hex');tickets.set(key,{id,root:item.root,name:item.name,bytes:item.bytes,modifiedAt:item.modifiedAt,exp:now+60000});
  return {url:'/api/storage/download/'+key,expiresIn:60}
 }
 function redeem(key){
  const t=tickets.get(key);tickets.delete(key);assert(t&&t.exp>Date.now(),'Link tải đã hết hạn; nhấn Download lại');
  const x=locate(t.id);assert(B.same(t.root,x.root)&&x.name===t.name&&x.bytes===t.bytes&&x.modifiedAt===t.modifiedAt,'Tệp backup đã thay đổi');return x
 }
 async function importFile(req,name,len){
  const r=root();assert(Number.isSafeInteger(len)&&len>0&&len<=maxUpload,'Import cần dung lượng xác định, tối đa 64 GiB');
  assert(typeof name==='string'&&name.toLowerCase().endsWith(extension),'Chọn tệp .ttkm.gz');
  const basename=name.slice(0,-extension.length).normalize('NFC');assert(!/[\\/<>:"|?*\x00-\x1f]/.test(basename),'Tên tệp không hợp lệ');
  const nice=label([...basename].slice(0,64).join(''));
  const st=await f.statfs(r,{bigint:true});assert(st.bavail*st.bsize>=BigInt(len)+1048576n,'Không đủ dung lượng ổ đĩa');
  const final=path.join(r,'TTKM-Import-'+nice+'-'+stamp()+extension),temp=final+'.partial';
  let bytes=0;const limiter=new Transform({transform(chunk,enc,cb){bytes+=chunk.length;cb(bytes>len?Error('Tệp vượt kích thước khai báo'):null,chunk)}});
  try{
   await pipeline(req,limiter,fs.createWriteStream(temp,{flags:'wx',mode:0o600}));assert(bytes===len,'Tệp import chưa đầy đủ');
   await portable.verify(temp);await f.rename(temp,final);return {id:idFor(path.basename(final)),name:path.basename(final),bytes}
  }finally{await f.rm(temp,{force:true})}
 }
 return {root,describe,set,list,locate,restoreParent,ticket,redeem,importFile};
}
module.exports={createManager,label,maxUpload};
