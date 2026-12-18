'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),S=require('./store.cjs');
const port=Number(process.env.TTKM_WORLD_PORT),root=process.env.TTKM_WORLD_ROOT,secret=process.env.TTKM_WORLD_SECRET,origin='http://127.0.0.1:'+port;
if(!Number.isInteger(port)||port<1024||port>65535||!root||!secret||secret.length<32||!process.env.TTKM_CHILD_WRITER_ROOT)throw Error('Start World through Hub to acquire storage lease');
const store=S.open(root),web=path.join(__dirname,'web'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const A=(b,m,status=400)=>{if(!b){const e=Error(m);e.status=status;throw e}};
async function body(req,limit=2*1024*1024){A(String(req.headers['content-type']||'').startsWith('application/json'),'JSON required',415);const parts=[];let n=0;for await(const c of req){n+=c.length;A(n<=limit,'Request too large',413);parts.push(c)}const x=JSON.parse(Buffer.concat(parts).toString('utf8'));A(x&&typeof x==='object'&&!Array.isArray(x),'JSON object required');return x}
const server=http.createServer(async(req,res)=>{
 const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 try{
  A(req.headers.host==='127.0.0.1:'+port,'Local host required',403);
  const u=new URL(req.url,origin),p=u.pathname,m=req.method;
  const send=data=>reply(200,{ok:true,data});
  if(m==='GET'&&['/','/client.html','/client.js','/client.css'].includes(p)){const f=path.join(web,p==='/'?'client.html':p.slice(1));res.writeHead(200,{'Content-Type':types[path.extname(f)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});return res.end(fs.readFileSync(f))}
  if(m==='GET'&&p==='/health')return send({service:'TTKM.WorldRuntimeService',version:1,root,worlds:store.list().length});
  if(p.startsWith('/api/client/')){
   A(!req.headers.origin||req.headers.origin===origin,'Same origin required',403);
   const bearer=String(req.headers.authorization||'').replace(/^Bearer /,'');
   if(m==='GET'&&p==='/api/client/worlds')return send(store.publicWorlds());
   if(m==='GET'&&p==='/api/client/characters')return send(store.characters(bearer));
   if(m==='POST'){A(req.headers.origin===origin,'Same origin required',403);const v=await body(req,32768);if(p==='/api/client/session')return send(store.session());if(p==='/api/client/join')return send(store.join(bearer,v))}
   return reply(404,{ok:false,error:'Unknown client endpoint'})
  }
  A(req.headers['x-ttkm-world-secret']===secret,'Internal World access required',403);
  if(m==='GET'){
   const project=u.searchParams.get('project'),id=u.searchParams.get('id');
   if(p==='/api/world/list')return send(store.list(project));
   if(p==='/api/world/runtime')return send(store.readRuntime(project,id,Number(u.searchParams.get('offset')||0),Number(u.searchParams.get('limit')||50)));
   if(p==='/api/world/event')return send(store.event(project,id,u.searchParams.get('eventId')));
   if(p==='/api/world/entities')return send(store.entities(project,id));
   if(p==='/api/world/domains')return send(store.domains(project,id));
  }
  if(m==='POST'){
   const v=await body(req,p==='/api/world/legacy/import'?18*1024*1024:2*1024*1024),{project,id}=v;
   if(p==='/api/world/deploy')return send(store.deploy(project,v.graph,v.revision));
   if(p==='/api/world/legacy/import')return send(store.importLegacy(project,v.snapshot));
   if(p==='/api/world/building/deploy')return send(store.build(project,id,v.package,v.revision));
   if(p==='/api/world/enqueue')return send(store.enqueue(project,id,v.event));
   if(p==='/api/world/step')return send(store.step(project,id,v.count??1));
   if(p==='/api/world/start')return send(store.start(project,id,v.intervalMs??1000));
   if(p==='/api/world/pause')return send(store.pause(project,id));
  }
  return reply(404,{ok:false,error:'Unknown World endpoint'});
 }catch(e){if(!res.headersSent)reply(e.status||400,{ok:false,code:e.code||'WORLD_SERVICE',error:String(e.message).slice(0,1000)});else res.destroy()}
});
server.on('error',e=>{console.error(e.message);store.close();process.exit(1)});server.listen(port,'127.0.0.1',()=>{store.resume();console.log('TTKM_WORLD_READY '+origin+' '+root)});
let stopping=false;process.once('SIGTERM',()=>{if(stopping)return;stopping=true;server.close(()=>{try{store.close();process.exit(0)}catch(e){console.error(e.message);process.exit(1)}});server.closeAllConnections?.()});
