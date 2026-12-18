'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const Registry=require('../../packages/sdk/index.cjs')
const E=require('./engine.cjs'),D=require('./destiny/engine.cjs'),U=require('./assets/population.cjs')
const price=require('./assets/matrix-price.cjs'),score=require('./assets/score.cjs')
const conf=require('../../conf/web.json'),root=path.resolve(__dirname,'../../html')
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.wasm':'application/wasm'}
function fail(status,message){throw Object.assign(Error(message),{status})}
function resolve(name){
 if(!name||name.split('/').some(x=>!x||x.startsWith('.')||/[\\:\x00-\x1f]/.test(x)))return
 let f=root
 for(const part of name.split('/')){
  f=path.join(f,part)
  const st=fs.lstatSync(f,{throwIfNoEntry:false})
  if(!st||st.isSymbolicLink())return
 }
 if(fs.statSync(f).isFile()&&Object.hasOwn(types,path.extname(f).toLowerCase()))return f
}
function pages(){
 const result=[]
 function walk(prefix,depth){
  for(const entry of fs.readdirSync(path.join(root,prefix),{withFileTypes:true})){
   const n=entry.name,k=prefix+n
   if(n.startsWith('.')||entry.isSymbolicLink())continue
   if(entry.isDirectory()&&depth<5)walk(k+'/',depth+1)
   if(!entry.isFile()||k==='index.html'||!k.endsWith('.html')||!resolve(k))continue
   const file=fs.openSync(path.join(root,k),'r'),b=Buffer.alloc(4096)
   try{fs.readSync(file,b,0,b.length,0)}finally{fs.closeSync(file)}
   const s=b.toString()
   result.push({path:k,url:'/html/'+k.split('/').map(encodeURIComponent).join('/'),title:s.match(/<title>([^<]+)<\/title>/i)?.[1]||k,description:s.match(/<meta name="description" content="([^"]+)"/i)?.[1]||''})
  }
 }
 walk('',0);return result
}
const catalog={
 assets:()=>require('./assets/catalog.cjs').types.map(t=>({...t,fields:require('./assets/profiles.cjs')[t.id]?.fields||[]})),
 skills:()=>E.skillRegistry(),
 cultivation:()=>E.masters().cultivation,
 tuong:()=>E.masters().tuong,
 koan:()=>E.masters().koan,
 npcs:db=>require('./npc-registry.cjs').registry(db).npcs.filter(x=>x.status==='APPROVED').map(({id,name,category,role,sect,dao,level})=>({id,name,category,role,sect,dao,level}))
}
function listing(db,name,q){
 const all=catalog[name](db),search=(q.get('q')||'').trim().toLowerCase()
 const limit=Number(q.get('limit')??50),offset=Number(q.get('offset')??0)
 if(!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>100||search.length>100)fail(400,'Kiểm tra q, offset và limit (1–100)')
 const matches=all.filter(x=>!search||Object.values(x).some(v=>['string','number'].includes(typeof v)&&String(v).toLowerCase().includes(search)))
 return {total:matches.length,limit,offset,items:matches.slice(offset,offset+limit)}
}
const seedOf=s=>{
 if(s===undefined)return crypto.randomUUID()
 if(typeof s!=='string'||s.length<1||s.length>96)fail(400,'Seed cần 1–96 ký tự')
 return s
}
const make=seed=>D.matrix('ttkm-html-v1',[seed])
function preview(v){
 if(!v?.input?.name||!v.input.birthDate)fail(400,'Cần tên và ngày sinh')
 return require('./character-engine.cjs').generate(v.input,v.options)
}
const api={
 info:['GET','Phiên bản và danh sách API',{},()=>({version:require('../package.json').version,engineHash:E.engineHash,api:'v1',sdkRegistry:Registry.registry(),routes:Object.entries(api).map(([name,[method,label,example]])=>({name,method,label,example}))})],
 pages:['GET','Các trang HTML',{},pages],
 calculate:['POST','Tính chỉ số nhân vật',{birthDate:'2000-01-01',gender:'nam',level:24,layer:10},v=>E.calculate(v)],
 character:['POST','Tạo thử nhân vật, không lưu',{input:{name:'Lý An',birthDate:'0600-01-01',gender:'nu',createdAtUtc:'0618-01-01T00:00:00.000Z'},options:{rank:'E',seed:27}},preview],
 trial:['POST','Thí luyện giữa hai nhân vật tạo thử',{
  left:{input:{name:'Lý An',birthDate:'0600-01-01',gender:'nu',createdAtUtc:'0618-01-01T00:00:00.000Z'},options:{rank:'E',seed:27}},
  right:{input:{name:'Tô Minh',birthDate:'0598-10-03',gender:'nam',createdAtUtc:'0618-01-01T00:00:00.000Z'},options:{rank:'E',seed:38}},
  seed:72,maxRounds:10
 },v=>{
  const {seed=72,maxRounds=10}=v
  if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(maxRounds)||maxRounds<1||maxRounds>30)fail(400,'Seed 0–4294967295, số vòng 1–30')
  return E.trial(preview(v.left).state,preview(v.right).state,{seed,maxRounds})
 }],
 score:['POST','Thẩm định thiết kế vật phẩm',{typeId:'ARMOR_01',mechanism:{weight:4,durability:100,params:{defense:90}}},v=>score(v.typeId,v.mechanism||{})],
 matrix:['POST','Tính 19 Cục trên ma trận tự nhập',{matrix:[[7,8,9,9],[9,8,1,4],[7,4,7,1],[3,9,4,6]],base:4021},v=>{
  const valuation=price(v.matrix,v.base??0),culs=U.culs(U.pack(v.matrix))
  return {valuation,culs,rarity:require('./assets/rarity.cjs')(culs.map(c=>c.numbers.join('')),valuation.full.value)}
 }],
 roll:['POST','Sinh ma trận theo seed',{seed:'LuuLy'},v=>{const seed=seedOf(v.seed);return {seed,matrix:make(seed),cells:U.cells}}],
 judge:['POST','Chấm tổ hợp bốn ô',{seed:'LuuLy',indices:[0,1,4,5]},v=>{
  if(!v.seed||!Array.isArray(v.indices)||v.indices.length!==4||new Set(v.indices).size!==4||v.indices.some(x=>!Number.isInteger(x)||x<0||x>15))fail(400,'Chọn 4 ô khác nhau')
  const list=U.culs(U.pack(make(seedOf(v.seed)))),best=Math.max(...list.map(c=>c.sum)),i=U.cells.findIndex(row=>row.every(x=>v.indices.includes(x)))
  const sum=list[i]?.sum??0
  return {valid:i>=0,index:i+1,sum,best,points:Math.round(100*sum/best),solution:U.cells[list.findIndex(c=>c.sum===best)]}
 }]
}
for(const name of Object.keys(catalog))api[name]=['GET',({assets:'Chủng vật',skills:'Võ học',cultivation:'Công pháp',tuong:'Tượng',koan:'Công án',npcs:'Danh nhân đã duyệt'})[name],{limit:10,offset:0},(_,db,q)=>listing(db,name,q)]
// Phase 3: pure SDK Registry routes (no DB handle passed into the SDK).
Object.assign(api,{
 registry:['GET','SDK Registry manifest',{},()=>Registry.registry()],
 functions:['GET','SDK Function descriptors',{},(_,db,q)=>Registry.functions({id:q.get('id'),category:q.get('category')})],
 schemas:['GET','SDK shared type schemas',{},()=>Registry.schemas()],
 'node-catalog':['GET','Node Editor catalog',{},()=>Registry.nodeCatalog()],
 validate:['POST','Kiểm tra cấu trúc lời gọi',Registry.example(),v=>Registry.validate(v)],
 execute:['POST','Thực thi function thuần',Registry.example(),v=>Registry.execute(v)],
 'execute-batch':['POST','Thực thi các lời gọi độc lập',{calls:[Registry.example()]},v=>Registry.executeBatch(v)],
 'extensions/catalog':['GET','Extension Catalog',{},()=>Registry.extensions.catalog()],
 'extensions/inventory':['GET','Installed extension packages',{},()=>Registry.extensions.inventory()],
 'extensions/install':['POST','Install declarative package',{},v=>Registry.extensions.install(v)],
 'extensions/enable':['POST','Activate package version',{},v=>{require('../../packages/engine/extensions.cjs').exact(v,['id','version']);return Registry.extensions.activate(v.id,v.version)}],
 'extensions/disable':['POST','Disable package',{},v=>{require('../../packages/engine/extensions.cjs').exact(v,['id']);return Registry.extensions.disable(v.id)}],
 'extensions/execute':['POST','Evaluate pure plugin function',{},v=>Registry.extensions.execute(v)],
 'extensions/dispatch':['POST','Evaluate event proposals',{},v=>Registry.extensions.dispatch(v)]
})
async function read(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))fail(415,'Cần application/json')
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>conf.maxBodyBytes)fail(413,'Dữ liệu vượt giới hạn');chunks.push(chunk)}
 let data
 try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{fail(400,'JSON không hợp lệ')}
 if(!data||Array.isArray(data)||typeof data!=='object')fail(400,'Cần đối tượng JSON')
 return data
}
module.exports=async function web(req,res,u,db,port){
 const reply=(status,o)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o))}
 res.setHeader('X-Content-Type-Options','nosniff')
 try{
 const p=u.pathname,origin=req.headers.origin
 if(p==='/html'||p.startsWith('/html/')){
  if(!['GET','HEAD'].includes(req.method))fail(405,'Chỉ đọc')
  let name
  try{name=decodeURIComponent(p.slice(6))}catch{fail(400,'Đường dẫn không hợp lệ')}
  if(!name||name.endsWith('/')){
   if(!p.endsWith('/')){res.writeHead(308,{Location:p+'/'});return res.end()}
   name+='index.html'
  }
  const file=resolve(name)
  if(!file)fail(404,'Không tìm thấy trang')
  res.writeHead(200,{'Content-Type':types[path.extname(file).toLowerCase()],'Cache-Control':'no-cache'})
  if(req.method==='HEAD')return res.end()
  return fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 }
 res.setHeader('Vary','Origin')
 if(origin){
  if(!['http://localhost:'+port,'http://127.0.0.1:'+port,...conf.allowedOrigins].includes(origin))fail(403,'Nguồn trang chưa được cấp quyền')
  res.setHeader('Access-Control-Allow-Origin',origin)
 }
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
 const key=p.slice('/api/v1/'.length)||'info'
 if(!Object.hasOwn(api,key))fail(404,'Không có API này')
 if(key.startsWith('extensions/')) {
  const localOrigin=['http://localhost:'+port,'http://127.0.0.1:'+port];
  const localHost=['localhost:'+port,'127.0.0.1:'+port];
  if(!localHost.includes(req.headers.host)||(origin&&!localOrigin.includes(origin)))fail(403,'Extension API chỉ chạy local');
  if(['extensions/install','extensions/enable','extensions/disable'].includes(key)&&!localOrigin.includes(origin))fail(403,'Cần local origin cho thay đổi registry');
 }
 const [method,,,fn]=api[key]
 if(req.method!==method)fail(405,'Dùng '+method)
 const input=method==='POST'?await read(req):{}
 let data
 try{data=fn(input,db,u.searchParams)}catch(err){if(err.status||err.code)throw err;fail(400,err.message)}
 reply(200,{ok:true,data})
 }catch(e){reply(e.status||500,{ok:false,error:e.status?e.message:'Lỗi nội bộ TTKM',...(e.status&&e.code?{code:e.code,path:e.path}: {})})}
}
