'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),P=require('./index.cjs');
const MAX_ASSET=16*1024*1024,MAX_TOTAL=512*1024*1024,MAX_COUNT=500;
const fail=(code,msg,status=400)=>{throw new P.PlatformError(code,msg,status)};
const ID=/^[a-f0-9]{64}$/;
function kind(b){
 const ascii=(start,end)=>b.toString('ascii',start,end);
 if(b.length>=24&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&ascii(12,16)==='IHDR')return ['image/png','png'];
 if(b.length>=4&&b[0]===255&&b[1]===216&&b[2]===255&&b.at(-2)===255&&b.at(-1)===217)return ['image/jpeg','jpg'];
 if(b.length>=16&&ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP')return ['image/webp','webp'];
 if(b.length>=13&&['GIF87a','GIF89a'].includes(ascii(0,6)))return ['image/gif','gif'];
 if(b.length>=12&&ascii(0,4)==='RIFF'&&ascii(8,12)==='WAVE')return ['audio/wav','wav'];
 if(b.length>=27&&ascii(0,4)==='OggS')return ['audio/ogg','ogg'];
 if(b.length>=10&&(ascii(0,3)==='ID3'||b[0]===255&&(b[1]&224)===224&&(b[1]&6)!==0))return ['audio/mpeg','mp3'];
 if(b.length>=12&&ascii(4,8)==='ftyp')return ['video/mp4','mp4'];
 if(b.length>=8&&b.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])))return ['video/webm','webm'];
 fail('MEDIA_TYPE','Chỉ nhận PNG, JPEG, WEBP, GIF, WAV, OGG, MP3, MP4, WebM có header phù hợp',415)
}
function safeName(name){if(typeof name!=='string'||name.length<1||name.length>160||/[\u0000-\u001f\u007f/\\]/.test(name)||name==='.'||name==='..')fail('MEDIA_NAME','Tên media không hợp lệ');return name}
function makeMediaStore(root,getProject){
 const dir=project=>{getProject(project);const d=path.join(root,'projects',project,'media');fs.mkdirSync(d,{recursive:true});return d};
 function get(project,id){if(!ID.test(id||''))fail('MEDIA_ID','Media ID không hợp lệ');const d=dir(project),file=path.join(d,id+'.json');if(!fs.existsSync(file))fail('MEDIA_MISSING','Không tìm thấy asset trong project',404);const m=JSON.parse(fs.readFileSync(file,'utf8'));if(m.assetId!==id||m.projectId!==project||!['png','jpg','webp','gif','wav','ogg','mp3','mp4','webm'].includes(m.ext))fail('MEDIA_META','Media metadata lỗi',500);const dataPath=path.join(d,id+'.'+m.ext);if(!fs.existsSync(dataPath)||fs.statSync(dataPath).size!==m.size)fail('MEDIA_MISSING','File media thiếu hoặc sai kích thước',404);return {...m,dataPath}}
 const publicMeta=m=>{const {dataPath,...rest}=m;return rest};
 function list(project){const d=dir(project);return fs.readdirSync(d).filter(f=>/^[a-f0-9]{64}\.json$/.test(f)).map(f=>publicMeta(get(project,f.slice(0,-5)))).sort((a,b)=>a.name.localeCompare(b.name))}
 function upload(project,name,b){
  name=safeName(name);if(!Buffer.isBuffer(b)||!b.length||b.length>MAX_ASSET)fail('MEDIA_SIZE','Media cần 1 byte–16 MiB',413);
  const [mime,ext]=kind(b),assetId=crypto.createHash('sha256').update(b).digest('hex'),d=dir(project);
  if(fs.existsSync(path.join(d,assetId+'.json')))return publicMeta(get(project,assetId));
  const current=list(project);if(current.length>=MAX_COUNT||current.reduce((s,m)=>s+m.size,0)+b.length>MAX_TOTAL)fail('MEDIA_QUOTA','Project tối đa 500 media / 512 MiB',413);
  const m={format:'TTKM.media.ref',projectId:project,assetId,name,mime,ext,size:b.length,createdAt:new Date().toISOString()},dest=path.join(d,assetId+'.'+ext),meta=path.join(d,assetId+'.json'),tmp=meta+'.'+crypto.randomUUID()+'.tmp';
  if(fs.existsSync(dest)){if(crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex')!==assetId)fail('MEDIA_CORRUPT','Asset orphan bị lỗi',409)}else fs.writeFileSync(dest,b,{flag:'wx'});
  try{fs.writeFileSync(tmp,JSON.stringify(m,null,2)+'\n',{flag:'wx'});fs.renameSync(tmp,meta)}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
  return publicMeta(get(project,assetId));
 }
 function verify(project,value){let count=0;const seen=new Set();function walk(v){if(!v||typeof v!=='object')return;if(++count>180000)fail('MEDIA_LIMIT','Dữ liệu quá lớn');if(v.format==='TTKM.media.ref'){
   if(v.projectId!==project)fail('MEDIA_PROJECT','Media ref khác project; import lại asset và chọn ref mới',422);
   if(!seen.has(v.assetId)){const m=get(project,v.assetId);seen.add(v.assetId);if(v.mime!==m.mime||v.name!==m.name)fail('MEDIA_REF','Media ref metadata không khớp',422)}else{const m=get(project,v.assetId);if(v.mime!==m.mime||v.name!==m.name)fail('MEDIA_REF','Media ref metadata không khớp',422)}
  }for(const x of Object.values(v))walk(x)}walk(value)}
 return {list,get,upload,verify};
}
module.exports={makeMediaStore,MAX_ASSET};
