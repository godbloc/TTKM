'use strict';
// Preloaded by supervised SDK/Platform. Separate child lease survives Hub death
// until the child itself exits. It guards startup before any game DB is opened.
const fs=require('node:fs'),path=require('node:path'),lease=require('../dds/bridge/lease.cjs');
const writerFile=root=>path.join(root,'.ttkm-runtime-lease.sqlite');
function entries(dir){
 try{const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())return [];return fs.readdirSync(dir,{withFileTypes:true})}catch(e){if(e.code==='ENOENT')return [];throw e}
}
function cleanWorld(root){
 for(const p of entries(path.join(root,'projects')))if(p.isDirectory()&&!p.isSymbolicLink()){
  const worlds=path.join(root,'projects',p.name,'worlds');
  if(!entries(path.dirname(worlds)).some(x=>x.name==='worlds'&&x.isDirectory()&&!x.isSymbolicLink()))continue;
  for(const type of ['drafts','runtime']){
   const dir=path.join(worlds,type);
   for(const f of entries(dir))if(/^[A-Za-z0-9_-]+\.json\.lock$/.test(f.name)&&f.isFile())lease.removeMarker(path.join(dir,f.name));
  }
 }
}
function cleanPlugins(root){lease.removeMarker(path.join(root,'.registry.lock'))}
function acquireWriter(root){return lease.acquire(writerFile(root))}
if(process.env.TTKM_CHILD_WRITER_ROOT){
 const root=process.env.TTKM_CHILD_WRITER_ROOT;
 // Keep strong references to handles for full process lifetime; OS releases
 // them on both normal exit and termination. Do not delete the database files.
 globalThis.__ttkmWriterLeases=[acquireWriter(root)];
 if(process.env.TTKM_CHILD_REGISTRY_LEASE){
  globalThis.__ttkmWriterLeases.push(lease.acquire(process.env.TTKM_CHILD_REGISTRY_LEASE));
  cleanPlugins(process.env.TTKM_CHILD_PLUGIN_ROOT);
 }
 if(process.env.TTKM_CHILD_WORLD==='1')cleanWorld(root);
}
module.exports={writerFile,acquireWriter,cleanWorld,cleanPlugins,release:lease.release};
