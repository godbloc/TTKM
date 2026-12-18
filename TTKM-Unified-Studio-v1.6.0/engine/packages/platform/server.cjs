'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),P=require('./index.cjs'),{createStore}=require('./storage.cjs');
const {makeMediaStore,MAX_ASSET}=require('./media.cjs');
const web=path.join(__dirname,'web'),MAX=2*1024*1024,store=createStore();
const media=makeMediaStore(store.root,store.getProject);
const W=require('../world'),worldStore=require('../world/store.cjs').createWorldStore(store);
const worldAuthor=process.env.TTKM_WORLD_URL?require('../../../world-runtime/platform-client.cjs').author(store):null;
const args=process.argv.slice(2),flag=args.indexOf('--port');
if(flag>=0){const p=Number(args[flag+1]);store.saveSettings({port:p})}
const configured=store.settings(),port=configured.port,origin='http://127.0.0.1:'+port;
const publisher=process.env.TTKM_PUBLISHER_ROOT?require('../../../publisher/platform-assets.cjs'):null;
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
function fail(code,message,status=400){throw new P.PlatformError(code,message,status)}
async function body(req){
 if(!String(req.headers['content-type']).startsWith('application/json'))fail('CONTENT_TYPE','Cần application/json',415);
 const chunks=[];let n=0;for await(const b of req){n+=b.length;if(n>MAX)fail('BODY_LIMIT','Request vượt 2 MiB',413);chunks.push(b)}
 let v;try{v=JSON.parse(Buffer.concat(chunks).toString('utf8'));P.Graph.jsonSafe(v)}catch(e){fail('INVALID_JSON',e.message)}if(!v||typeof v!=='object'||Array.isArray(v))fail('BAD_REQUEST','Cần JSON object');return v;
}
const server=http.createServer(async(req,res)=>{
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))fail('HOST','Host không được phép',403);
  const ownOrigin='http://'+req.headers.host;
  if(req.headers.origin&&req.headers.origin!==ownOrigin)fail('ORIGIN','Origin không được phép',403);
  const u=new URL(req.url,origin),p=u.pathname;
  if(req.method==='GET'){
   if(publisher&&publisher.serve(req,res,u))return;
   const file=p==='/'?'index.html':p.slice(1);
   if(['index.html','style.css','app.js','graph-core.js','game-nodes.js','content-preview.js','preview.html','preview.js','world-editor.html','world-viewer.html','world.css','world-editor.js','world-viewer.js','world-ui.js'].includes(file)){res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",'X-Content-Type-Options':'nosniff'});return res.end(fs.readFileSync(path.join(web,file)))}
   if(p==='/api/world/info')return send(200,{ok:true,data:W.catalogs().world});
   if(p==='/api/world/catalog')return send(200,{ok:true,data:W.catalogs()});
   if(p==='/api/world/demo')return send(200,{ok:true,data:(worldAuthor?require('../../../world-runtime/building-contract.cjs').demoGraph():require('../world/demo.cjs').demo())});
   if(p==='/api/world/list'){const project=u.searchParams.get('project');if(worldAuthor){const local=worldStore.list(project);let worlds=[],worldError=null;try{worlds=await worldAuthor.call('list',undefined,{project})}catch(e){worldError=e.message}return send(200,{ok:true,data:{drafts:local.drafts,worlds,worldError,legacy:worldAuthor.legacy(project)}})}return send(200,{ok:true,data:worldStore.list(project)})}
   if(worldAuthor&&p==='/api/world/building/read')return send(200,{ok:true,data:worldAuthor.read(u.searchParams.get('project'),u.searchParams.get('id'))});
   if(worldAuthor&&p==='/api/world/building/example')return send(200,{ok:true,data:require('../../../world-runtime/building-contract.cjs').example(u.searchParams.get('project'),u.searchParams.get('id'))});
   if(worldAuthor&&['/api/world/runtime','/api/world/event','/api/world/entities','/api/world/domains'].includes(p))return send(200,{ok:true,data:await worldAuthor.call(p.slice('/api/world/'.length),undefined,Object.fromEntries(u.searchParams))});
   if(p==='/api/world/draft')return send(200,{ok:true,data:worldStore.readDraft(u.searchParams.get('project'),u.searchParams.get('id'))});
   if(p==='/api/world/runtime')return send(200,{ok:true,data:worldStore.readRuntime(u.searchParams.get('project'),u.searchParams.get('id'),{offset:Number(u.searchParams.get('offset')||0),limit:Number(u.searchParams.get('limit')||50)})});
   if(p==='/api/world/event')return send(200,{ok:true,data:worldStore.event(u.searchParams.get('project'),u.searchParams.get('id'),u.searchParams.get('eventId'))});
   if(p==='/api/platform/info')return send(200,{ok:true,data:{version:P.version,catalogHash:P.catalog().catalogHash,activePort:port,settings:store.settings(),storageRoot:store.root,mode:'local-sdk-package'}});
   if(p==='/api/platform/templates')return send(200,{ok:true,data:{version:1,nodes:P.Graph.gameNodes,templates:[...require('./templates.cjs').list(),...(u.searchParams.has('project')?store.listTemplates(u.searchParams.get('project')):[])]}});
   if(p==='/api/platform/media/list')return send(200,{ok:true,data:media.list(u.searchParams.get('project'))});
   if(p==='/api/platform/media/content'){
    const m=media.get(u.searchParams.get('project'),u.searchParams.get('id')),headers={'Content-Type':m.mime,'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'private, max-age=3600','Accept-Ranges':'bytes'};
    const range=req.headers.range;
    if(range){const r=/^bytes=(\d*)-(\d*)$/.exec(range);let start,end;if(r&&(r[1]||r[2])){start=r[1]?Number(r[1]):Math.max(0,m.size-Number(r[2]));end=r[1]&&r[2]?Math.min(m.size-1,Number(r[2])):m.size-1}
     if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||start>=m.size){res.writeHead(416,{'Content-Range':'bytes */'+m.size});return res.end()}
     res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+m.size,'Content-Length':end-start+1});return fs.createReadStream(m.dataPath,{start,end}).pipe(res)}
    res.writeHead(200,{...headers,'Content-Length':m.size});return fs.createReadStream(m.dataPath).pipe(res)
   }
   if(p==='/api/platform/catalog')return send(200,{ok:true,data:P.catalog()});
   if(p==='/api/platform/projects')return send(200,{ok:true,data:store.listProjects()});
   if(p==='/api/platform/graphs')return send(200,{ok:true,data:store.listGraphs(u.searchParams.get('project'))});
   if(p==='/api/platform/graph')return send(200,{ok:true,data:store.getGraph(u.searchParams.get('project'),u.searchParams.get('id'))});
  }
  if(req.method==='POST'){
   if(req.headers.origin!==ownOrigin)fail('ORIGIN','POST yêu cầu same-origin',403);
   if(p==='/api/platform/media/upload'){
    const chunks=[];let size=0;for await(const b of req){size+=b.length;if(size>MAX_ASSET)fail('MEDIA_SIZE','Media vượt 16 MiB',413);chunks.push(b)}
    return send(201,{ok:true,data:media.upload(u.searchParams.get('project'),u.searchParams.get('name'),Buffer.concat(chunks))})
   }
   const v=await body(req);
   if(publisher&&p==='/api/simulation/run'){try{return send(200,{ok:true,data:await require('../../../publisher/simulation-service.cjs').run(v)})}catch(e){fail('SIMULATION_INVALID',e.message,400)}}
   if(p==='/api/world/compile')return send(200,{ok:true,data:W.publicPlan(W.compile(v.graph))});
   if(p==='/api/world/draft/save')return send(200,{ok:true,data:worldStore.save(v.project,v.graph,v.expectedRevision??null)});
   if(worldAuthor&&p==='/api/world/deploy'){const d=worldStore.readDraft(v.project,v.id);if(d.revision!==v.revision)fail('REVISION_CONFLICT','Draft changed',409);return send(201,{ok:true,data:await worldAuthor.call('deploy',{project:v.project,graph:d.graph,revision:d.revision})})}
   if(worldAuthor&&p==='/api/world/building/save')return send(200,{ok:true,data:worldAuthor.save(v.project,v.id,v.package,v.expectedRevision)});
   if(worldAuthor&&p==='/api/world/building/deploy')return send(200,{ok:true,data:await worldAuthor.deploy(v.project,v.id,v.revision)});
   if(worldAuthor&&p==='/api/world/legacy/import')return send(200,{ok:true,data:await worldAuthor.importLegacy(v.project,v.id)});
   if(worldAuthor&&['/api/world/enqueue','/api/world/step','/api/world/start','/api/world/pause'].includes(p))return send(200,{ok:true,data:await worldAuthor.call(p.slice('/api/world/'.length),v)});
   if(p==='/api/world/deploy')return send(201,{ok:true,data:worldStore.deploy(v.project,v.id,v.revision)});
   if(p==='/api/world/enqueue')return send(200,{ok:true,data:worldStore.enqueue(v.project,v.id,v.event)});
   if(p==='/api/world/step')return send(200,{ok:true,data:worldStore.step(v.project,v.id,v.count??1)});
   if(p==='/api/world/start')return send(200,{ok:true,data:worldStore.start(v.project,v.id,v.intervalMs??1000)});
   if(p==='/api/world/pause')return send(200,{ok:true,data:worldStore.pause(v.project,v.id)});
   if(p==='/api/platform/template/save'){media.verify(v.project,v.graph);return send(201,{ok:true,data:store.saveTemplate(v.project,v)})}
   if(p==='/api/platform/project/create')return send(201,{ok:true,data:store.createProject(v)});
   if(p==='/api/platform/graph/save'){media.verify(v.project,v.graph);return send(200,{ok:true,data:store.saveGraph(v.project,v.graph,v.expectedRevision??null)})}
   if(p==='/api/platform/compile')return send(200,{ok:true,data:P.compile(v.graph)});
   if(p==='/api/platform/run'){media.verify(v.project,v.graph);media.verify(v.project,v.parameters);const data=P.run(v.graph,v.parameters||{},{debug:true,...(v.context===undefined?{}:{context:v.context})});media.verify(v.project,data);return send(200,{ok:true,data})}
   if(p==='/api/runtime/graph/run'){const {graph}=store.getGraph(v.project,v.id);media.verify(v.project,graph);media.verify(v.project,v.parameters);const data=P.run(graph,v.parameters||{},{debug:false,...(v.context===undefined?{}:{context:v.context})});media.verify(v.project,data);return send(200,{ok:true,data})}
   if(p==='/api/platform/settings')return send(200,{ok:true,data:{settings:store.saveSettings(v),restartRequired:v.port!==port}});
  }
  fail('NOT_FOUND','Endpoint không tồn tại',404);
 }catch(e){const status=e.status||((e.code==='ENOENT')?404:((req.url||'').startsWith('/api/world/')&&!e.code?400:500));send(status,{ok:false,code:e.code||'PLATFORM_ERROR',error:status===500?'Lỗi nội bộ: '+e.message:e.message,...(e.detail?{detail:e.detail}:{})})}
});
server.on('error',e=>{console.error('TTKM_PLATFORM_ERROR '+e.message+' — dùng node start-platform.cjs --port 6981 để đổi port');process.exitCode=1});
server.listen(port,'127.0.0.1',()=>{console.log('TTKM_PLATFORM_READY '+origin+'/');console.log('PLATFORM_DATA '+store.root);require('./open.cjs').open(origin+'/')});
for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>{worldStore.close();server.close(()=>process.exit(0))});
