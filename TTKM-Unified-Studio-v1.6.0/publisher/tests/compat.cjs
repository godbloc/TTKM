'use strict';
// Optional regression with prior extracted 1.4.1 source folder.
const fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),os=require('node:os'),A=require('node:assert/strict'),c=require('../data-compat.json');
const prior=p.resolve(process.argv[2]||'../TTKM-Unified-Studio-v1.4.1'),root=p.resolve(__dirname,'../..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function stamp(root,dirs,norm=false){const h=crypto.createHash('sha256');function visit(f,rel){const st=fs.lstatSync(f);if(st.isDirectory()){for(const n of fs.readdirSync(f).sort())if(!['node_modules','.git','coverage','dist','build'].includes(n))visit(p.join(f,n),rel+'/'+n)}else if(st.isFile()){const x=sha(fs.readFileSync(f));h.update(JSON.stringify([rel,norm&&rel===c.path&&x===c.reviewedAdapterSha256?c.priorDataEquivalentSha256:x]));h.update('\n')}}for(const d of dirs)visit(p.join(root,'engine',d),d);return h.digest('hex')}
const engineDirs=['packages/engine','packages/sdk','app','conf/web.json'],platformDirs=['packages/engine','packages/sdk','packages/platform','packages/world'];
(async()=>{const old={engine:stamp(prior,engineDirs),platform:stamp(prior,platformDirs)},now={engine:stamp(root,engineDirs),platform:stamp(root,platformDirs,true)};A.deepEqual(old,now);A.equal(require(p.join(prior,'engine/packages/world')).catalogs().world.catalogHash,require('../../engine/packages/world').catalogs().world.catalogHash);
 const t=fs.mkdtempSync(p.join(os.tmpdir(),'ttkm-compat-'));try{
  const engine=p.join(t,'engine'),platform=p.join(t,'platform');fs.mkdirSync(engine);const db=require(p.join(prior,'engine/app/core/db-runtime.cjs')).open(engine,p.join(engine,'core.sqlite'));db.close();require(p.join(prior,'engine/packages/platform/storage.cjs')).createStore(platform);
  const packet=await require(p.join(prior,'hub/portable-data.cjs')).create({engine,platform,plugins:p.join(prior,'engine/plugins'),parent:t,fingerprints:old});
  const result=await require('../../hub/portable-data.cjs').restore({file:packet.file,parent:t,fingerprints:now});A.equal(result.inspection.engine.layout,'split-seed-only');console.log('PASS actual 1.4.1 V1 packet restored with 1.6.0 normalized matching fingerprint; World catalog unchanged');
 }finally{fs.rmSync(t,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
