'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),P=require('./index.cjs'),G=P.Graph;
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
function err(code,message,status=400){throw new P.PlatformError(code,message,status)}
function atomic(p,v){const t=p+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(t,JSON.stringify(v,null,2)+'\n',{flag:'wx'});fs.renameSync(t,p)}finally{if(fs.existsSync(t))fs.unlinkSync(t)}}
function read(p){try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){if(e.code==='ENOENT')err('NOT_FOUND','Không tìm thấy dữ liệu',404);throw e}}
function validId(v){if(!G.idOK(v)||['__proto__','constructor','prototype'].includes(v))err('BAD_ID','ID chỉ chứa chữ, số, _ và -');return v}
function validName(v){if(!G.nameOK(v))err('BAD_NAME','Tên cần 1–120 ký tự');return v.trim()}
function settingsCheck(v){if(!Number.isInteger(v?.port)||v.port<1024||v.port>65535)err('BAD_PORT','Port cần 1024–65535');return {schema:1,host:'127.0.0.1',port:v.port}}
function createStore(root=process.env.TTKM_PLATFORM_ROOT||path.join(process.env.ProgramData||process.env.PROGRAMDATA||(process.platform==='win32'?'C:\\ProgramData':process.env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share')),'TTKM-Platform')){
 root=path.resolve(root);const projects=path.join(root,'projects'),settingsFile=path.join(root,'settings.json');
 fs.mkdirSync(projects,{recursive:true});if(!fs.existsSync(settingsFile))atomic(settingsFile,{schema:1,host:'127.0.0.1',port:6980});
 settingsCheck(read(settingsFile));
 const projectPath=id=>path.join(projects,validId(id)),projectFile=id=>path.join(projectPath(id),'project.json'),graphDir=id=>path.join(projectPath(id),'graphs');
 function getProject(id){return read(projectFile(id))}
 function graphFile(project,id){getProject(project);return path.join(graphDir(project),validId(id)+'.json')}
 function createProject({id,name}){validId(id);validName(name);const dir=projectPath(id);if(fs.existsSync(dir))err('CONFLICT','Project ID đã tồn tại',409);fs.mkdirSync(dir);fs.mkdirSync(graphDir(id));const p={format:'TTKM.platform.project',version:1,id,name:name.trim(),createdAt:new Date().toISOString()};atomic(projectFile(id),p);return p}
 function listProjects(){return fs.readdirSync(projects,{withFileTypes:true}).filter(d=>d.isDirectory()&&G.idOK(d.name)&&fs.existsSync(projectFile(d.name))).map(d=>getProject(d.name)).sort((a,b)=>a.name.localeCompare(b.name))}
 function getGraph(project,id){const raw=fs.readFileSync(graphFile(project,id),'utf8');return {graph:JSON.parse(raw),revision:sha(raw)}}
 function listGraphs(project){getProject(project);return fs.readdirSync(graphDir(project),{withFileTypes:true}).filter(d=>d.isFile()&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}\.json$/.test(d.name)).map(d=>{const {graph,revision}=getGraph(project,d.name.slice(0,-5));return {id:graph.id,name:graph.name,nodes:graph.nodes.length,revision,catalogHash:graph.catalogHash}}).sort((a,b)=>a.name.localeCompare(b.name))}
 function saveGraph(project,graph,expectedRevision=null){
  G.jsonSafe(graph);if(!graph||graph.format!==G.FORMAT||graph.graphVersion!==G.VERSION||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges)||graph.nodes.length>G.MAX_NODES||graph.edges.length>G.MAX_EDGES||typeof graph.catalogHash!=='string'||graph.catalogHash.length!==64)err('BAD_GRAPH','Graph format/version hoặc giới hạn không hợp lệ');
  validName(graph.name);const dest=graphFile(project,graph.id);
  if(Buffer.byteLength(JSON.stringify(graph))>1024*1024)err('GRAPH_LIMIT','Graph vượt 1 MiB',413);
  if(fs.existsSync(dest)){const current=getGraph(project,graph.id);if(current.revision!==expectedRevision)err('REVISION_CONFLICT','Graph đã thay đổi; mở lại hoặc Save As',409)}else if(expectedRevision!==null)err('REVISION_CONFLICT','Graph không còn tồn tại',409);
  atomic(dest,graph);return getGraph(project,graph.id);
 }

 function templateDir(project){getProject(project);const d=path.join(projectPath(project),'templates');fs.mkdirSync(d,{recursive:true});return d}
 function listTemplates(project){return fs.readdirSync(templateDir(project),{withFileTypes:true}).filter(d=>d.isFile()&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}\.json$/.test(d.name)).map(d=>read(path.join(templateDir(project),d.name))).sort((a,b)=>a.name.localeCompare(b.name))}
 function saveTemplate(project,{id,name,description='',graph}){
  validId(id);validName(name);G.jsonSafe(graph);if(typeof description!=='string'||description.length>1000||!graph||graph.format!==G.FORMAT||graph.graphVersion!==G.VERSION||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges)||graph.nodes.length>G.MAX_NODES||graph.edges.length>G.MAX_EDGES||graph.catalogHash!==P.catalog().catalogHash)err('BAD_TEMPLATE','Template graph không hợp lệ hoặc catalog không khớp');
  const copy=G.clone(graph);copy.id=id;copy.name=name.trim();if(Buffer.byteLength(JSON.stringify(copy))>1024*1024)err('GRAPH_LIMIT','Template vượt 1 MiB',413);
  const dest=path.join(templateDir(project),id+'.json');if(fs.existsSync(dest))err('CONFLICT','Template ID đã tồn tại',409);
  if(listTemplates(project).length>=100)err('TEMPLATE_LIMIT','Project tối đa 100 template',413);
  const v={id,version:1,name:name.trim(),description,graph:copy,projectId:project};atomic(dest,v);return v
 }

 if(!listProjects().length){createProject({id:'ttkm-demo',name:'TTKM Demo'});for(const graph of require('./samples.cjs').samples())saveGraph('ttkm-demo',graph)}
 return {root,settingsFile,settings:()=>settingsCheck(read(settingsFile)),saveSettings:v=>{const cfg=settingsCheck(v);atomic(settingsFile,cfg);return cfg},listProjects,getProject,createProject,listGraphs,getGraph,saveGraph,listTemplates,saveTemplate};
}
module.exports={createStore};
