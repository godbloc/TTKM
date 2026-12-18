'use strict';
// DDS receives API declarations and version metadata, not JS, CSS or HTML code.
const fs=require('node:fs'),path=require('node:path'),{atomic}=require('./manager.cjs'),{hash}=require('./package.cjs'),lease=require('../dds/bridge/lease.cjs');
function publish(manager,dds){
 const l=lease.acquire(path.join(dds,'bridge-data','build.lock.lease.sqlite'));
 try{
  const d=path.join(dds,'modules'),reg=path.join(d,'registry.json');fs.mkdirSync(d,{recursive:true});
  const old=fs.existsSync(reg)?JSON.parse(fs.readFileSync(reg,'utf8')):{entries:[]};
  const result=manager.list(),entries=[];
  for(const m of result.items){const p=m.id+'.json',body=Buffer.from(JSON.stringify({format:'TTKM.PublisherModuleDeclaration',version:1,id:m.id,title:m.title,active:m.active,releases:m.releases.map(r=>({release:r.release,compatible:r.compatible,packageHash:r.packageHash,requires:r.requires,apis:r.apis,description:r.description,assetCount:r.assets,error:r.error}))},null,2)+'\n'),sha256=hash(body),prior=old.entries.find(e=>e.path===p);
   atomic(path.join(d,p),body);entries.push({id:'dds.publisher.module.'+m.id,title:m.title,kind:'module.declaration',summary:'Installed frontend releases and active selection; API declarations only.',path:p,revision:prior?prior.revision+(prior.sha256===sha256?0:1):1,documentationStatus:'declared',implementationStatus:'implemented',references:[],provenance:'TTKM Hub Publisher live registry; trusted frontend packages; not gameplay approval.',sha256});
  }
  atomic(reg,Buffer.from(JSON.stringify({format:'TTKM.dds.registry',schemaVersion:'2.0.0',id:'dds.registry.publisher.modules',title:'Publisher Module Registry',summary:'Installed frontend module declarations; no implementation code.',children:[],entries},null,2)+'\n'));
 }finally{lease.release(l)}
}
module.exports={publish};
