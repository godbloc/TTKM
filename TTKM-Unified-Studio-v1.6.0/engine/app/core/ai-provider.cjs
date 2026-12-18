'use strict';
const crypto=require('node:crypto');
const vault=require('./ai-settings.cjs');
function init(db){require('./db-layout.cjs').ddl(db,'CREATE TABLE IF NOT EXISTS ai_providers(id TEXT PRIMARY KEY,body TEXT NOT NULL CHECK(json_valid(body))); CREATE TABLE IF NOT EXISTS character_source_batches(id TEXT PRIMARY KEY,body TEXT NOT NULL CHECK(json_valid(body)));');}
function text(v,n,required=false){if(v==null&&!required)return '';if(typeof v!=='string'||v.length>n||required&&!v.trim())throw Error('Trường văn bản không hợp lệ');return v.trim();}
function get(db,id){init(db);const row=db.prepare('SELECT body FROM ai_providers WHERE id=?').get(id);if(!row)throw Error('Không tìm thấy AI Provider');return JSON.parse(row.body);}
function key(p){return vault.read(p)||(p.keyEnv?process.env[p.keyEnv]:'')||''}
function list(db){
 init(db)
 return db.prepare('SELECT body FROM ai_providers ORDER BY id').all().map(r=>{
  const p=JSON.parse(r.body)
  try{return {...p,keyReady:!!key(p)}}catch{return {...p,keyReady:false,keyError:true}}
 })
}
function prepare(db,v){init(db);const id=v.id||crypto.randomUUID();if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id))throw Error('Provider ID không hợp lệ');const type=v.type||'openai';if(!['openai','anthropic'].includes(type))throw Error('Adapter không hỗ trợ');const u=new URL(text(v.endpoint,500,true));if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))throw Error('Endpoint cần HTTPS hoặc HTTP localhost, không chứa key/query');const keyEnv='';if(keyEnv&&!/^[A-Z_][A-Z0-9_]*$/.test(keyEnv))throw Error('Tên biến môi trường không hợp lệ');const p={id,name:text(v.name,80,true),type,endpoint:u.href,model:text(v.model,150,true),keyEnv,tokenField:v.tokenField==='max_tokens'?'max_tokens':'max_completion_tokens',allowNoKey:v.allowNoKey===true};const old=db.prepare('SELECT body FROM ai_providers WHERE id=?').get(id);
 const prev=old&&JSON.parse(old.body)
 let k=text(v.apiKey,2000)
 if(!k&&prev&&prev.endpoint===p.endpoint&&prev.type===p.type)k=key(prev)
 if(!k&&!p.allowNoKey)throw Error('Nhập API key cho địa chỉ này')
 return {p,k,before:old?.body}
}
function commit(db,{p,k,before}){
 if(db.prepare('SELECT body FROM ai_providers WHERE id=?').get(p.id)?.body!==before)throw Error('Provider đã đổi. Hãy tải lại.')
 vault.update(p,k,()=>db.prepare('INSERT INTO ai_providers VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body').run(p.id,JSON.stringify(p)))
 return {...p,keyReady:!!k}
}
function save(db,v){return commit(db,prepare(db,v))}
async function verifySave(db,v){
 const draft=prepare(db,v)
 await request(draft.p,draft.k,'Reply with OK only.',512)
 draft.p.verifiedAt=new Date().toISOString()
 return commit(db,draft)
}
function remove(db,id){
 const p=get(db,id)
 vault.update(p,'',()=>db.prepare('DELETE FROM ai_providers WHERE id=?').run(id))
 return {ok:true}
}
async function complete(db,id,prompt,max=4000){const p=get(db,id);return request(p,key(p),prompt,max)}
async function request(p,k,prompt,max){if(!k&&!p.allowNoKey)throw Error('Chưa cấu hình API key');const headers={'Content-Type':'application/json'};let body;if(p.type==='anthropic'){if(k)headers['x-api-key']=k;headers['anthropic-version']='2023-06-01';body={model:p.model,max_tokens:max,messages:[{role:'user',content:prompt}]};}else{if(k)headers.Authorization='Bearer '+k;body={model:p.model,messages:[{role:'user',content:prompt}],[p.tokenField||'max_completion_tokens']:max};}let r;try{r=await fetch(p.endpoint,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(90000)});}catch{throw Error('Không kết nối được Provider hoặc hết thời gian chờ');}if(!r.ok)throw Error('Provider HTTP '+r.status+'; kiểm tra endpoint, model, key hoặc quota');const raw=await r.text();if(raw.length>2e6)throw Error('Phản hồi quá lớn');let j;try{j=JSON.parse(raw);}catch{throw Error('Provider không trả JSON hợp lệ');}const output=p.type==='anthropic'?j.content?.filter(x=>x.type==='text').map(x=>x.text).join('\n'):j.choices?.[0]?.message?.content;if(typeof output!=='string'||!output.trim())throw Error('Model không trả nội dung văn bản');return {output,provider:{id:p.id,name:p.name,model:p.model},usage:j.usage||null};}
function normalize(rows,max=100){if(!Array.isArray(rows)||rows.length<1||rows.length>max)throw Error('Danh sách cần 1–'+max+' nhân vật');const E=require('./engine.cjs');const now=new Date().toISOString();return rows.map((r,i)=>{if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Hồ sơ '+(i+1)+' không hợp lệ');const input={name:text(r.name,80,true),birthDate:text(r.birthDate,10,true),birthTime:text(r.birthTime,5)||null,gender:r.gender,createdAtUtc:r.createdAtUtc||now,background:text(r.background,500),worldEventId:text(r.worldEventId,100),locationId:text(r.locationId,100)};E.destinyPreview(input);const local=new Date(Date.parse(input.createdAtUtc)+7*3600000).toISOString().slice(0,10);const age=Number(local.slice(0,4))-Number(input.birthDate.slice(0,4))-(local.slice(5)<input.birthDate.slice(5)?1:0);const rank=r.rank||'B';if(!['S','A','B','D','E'].includes(rank))throw Error('Phẩm cấp không hợp lệ ở '+(i+1));return {...input,age,rank,traits:text(r.traits,500),role:text(r.role,120),faction:text(r.faction,120),motivation:text(r.motivation,500)};});}
async function propose(db,v){const n=Number(v.count);if(!Number.isInteger(n)||n<1||n>20)throw Error('AI tạo 1–20 hồ sơ mỗi yêu cầu');const theme=text(v.theme,3000,true);const p=await complete(db,v.providerId,`Bạn là biên kịch TTKM, võ hiệp fantasy Tùy–Đường. Tạo chính xác ${n} nhân vật hư cấu, khác tên nhau. Ngày sinh là ngày ISO hợp lệ theo lịch mô phỏng Engine (0001–9999), được phép thuộc quá khứ hoặc tương lai, phù hợp niên đại truyện. Chỉ trả JSON array, mỗi object có name,birthDate (YYYY-MM-DD),birthTime (HH:mm),gender (nam hoặc nu),rank (S/A/B/D/E),role,traits,faction,motivation,background. Viết tiếng Việt; background tối đa 500 ký tự. Không tạo HP, MP, chỉ số, Đạo Quả hay Huyền Công. Bối cảnh: ${theme}`,Math.min(12000,1200+n*500));let rows;try{rows=JSON.parse(p.output.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));}catch{throw Error('AI không trả mảng JSON đúng định dạng');}if(!Array.isArray(rows)||rows.length!==n)throw Error('AI trả sai số lượng, chưa lưu dữ liệu');const clean=normalize(rows,20);if(new Set(clean.map(x=>x.name.normalize('NFC').toLowerCase())).size!==n)throw Error('AI trả tên trùng, hãy tạo lại hoặc nhập nguồn thủ công');return {rows:clean,provider:p.provider,usage:p.usage};}
function batches(db){init(db);return db.prepare('SELECT body FROM character_source_batches ORDER BY rowid DESC').all().map(x=>{const b=JSON.parse(x.body);return {id:b.id,name:b.name,created:b.created,count:b.items.length,createdCount:b.items.filter(i=>i.status==='CREATED').length};});}
function loadBatch(db,id){init(db);const r=db.prepare('SELECT body FROM character_source_batches WHERE id=?').get(id);if(!r)throw Error('Không tìm thấy nhóm nguồn');return JSON.parse(r.body);}
function writeBatch(db,b){db.prepare('INSERT INTO character_source_batches VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body').run(b.id,JSON.stringify(b));}
function saveBatch(db,v){init(db);const rows=normalize(v.rows),seed=Number(v.seed??1);if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Seed không hợp lệ');const ratio=Number(v.chanRatio??.5);if(!Number.isFinite(ratio)||ratio<0||ratio>1)throw Error('Tỷ trọng Chân không hợp lệ');const b={id:crypto.randomUUID(),name:text(v.name||'Nhóm nhân vật',100,true),created:new Date().toISOString(),providerId:text(v.providerId,80),items:rows.map((r,i)=>({source:r,options:{rank:r.rank,seed:(seed+i)>>>0,chanRatio:ratio,claim:false},status:'PENDING'}))};writeBatch(db,b);return b;}
function createBatch(db,id){const b=loadBatch(db,id),C=require('./character-engine.cjs'),D=require('./database.cjs');for(const i of b.items){if(i.status==='CREATED')continue;try{if(!i.state){const r=C.generate(i.source,i.options);i.state=r.state;i.report=r.report;writeBatch(db,b);}const result=D.importCharacter(db,{profile:{format:'TTKM.character',schemaVersion:1,state:i.state}});if(!['IMPORTED','EXISTING'].includes(result.action))throw Error('ID trùng; không ghi đè');i.status='CREATED';i.characterId=result.state.identity.id;delete i.state;delete i.error;}catch(e){i.status='ERROR';i.error=e.message;}writeBatch(db,b);}return b;}
module.exports={verifySave,init,list,save,remove,complete,propose,batches,loadBatch,saveBatch,createBatch};
