'use strict';
// Run against an extracted trusted SDK catalog; all mutation is on synthetic JSON in a temporary DDS copy.
const fs=require('node:fs'),p=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{createHash}=require('node:crypto'),{spawnSync,spawn}=require('node:child_process');
const root=p.resolve(__dirname,'../..'),input=p.resolve(process.argv[2]||'');
if(!fs.statSync(input).isFile())throw Error('Pass public SDK Catalog JSON as argument');
const tmp=fs.mkdtempSync(p.join(os.tmpdir(),'ttkm-dds-test-')),repo=p.join(tmp,'dds'),catalog=p.join(tmp,'catalog.json');
fs.cpSync(root,repo,{recursive:true,filter:src=>!src.startsWith(p.join(root,'bridge-data'))});
const sha=x=>createHash('sha256').update(x).digest('hex'),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const original=read(input);
function save(c){delete c.catalogHash;c.functionCount=c.nodes.length;c.catalogHash=sha(JSON.stringify(c));fs.writeFileSync(catalog,JSON.stringify(c,null,2)+'\n')}
function current(){return read(p.join(repo,'bridge-data/current.json'))}
function build(success=true){let r=spawnSync(process.execPath,[p.join(repo,'bridge/build.cjs'),'--catalog',catalog],{encoding:'utf8'});assert.equal(r.status,success?0:1,r.stderr);return success?JSON.parse(r.stdout):r.stderr}
function report(){return read(p.join(repo,'bridge-data/snapshots',current().releaseId,'releases/live-sdk.json'))}
function registry(cat){return read(p.join(repo,'bridge-data/snapshots',current().releaseId,'reference/sdk/functions',cat,'registry.json'))}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let watcher;try{
  const originalResearch=fs.readFileSync(p.join(repo,'research/gameplay/GD-01.md'));
  save(structuredClone(original));let first=build();assert.equal(first.status,'published');let firstId=current().releaseId;assert.equal(build().status,'unchanged');assert.equal(current().releaseId,firstId);
  const changed=structuredClone(original);changed.nodes.find(n=>n.id==='ttkm.character.calculate').description+=' — synthetic change';save(changed);build();
  assert.equal(registry('character').entries.find(e=>e.id==='ttkm.character.calculate').revision,2);
  assert(report().delta.changed.includes('ttkm.character.calculate'));assert.equal(report().delta.changed.length,1);
  assert(fs.readFileSync(p.join(repo,'bridge-data/snapshots',current().releaseId,'research/gameplay/GD-01.md')).equals(originalResearch));
  assert.equal(read(p.join(repo,'bridge-data/snapshots',current().releaseId,'reference/api/registry.json')).entries[0].documentationStatus,'review');
  assert(fs.readFileSync(p.join(repo,'research/gameplay/GD-01.md')).equals(originalResearch));
  const old=current().releaseId;fs.writeFileSync(catalog,'{"bad":true}');build(false);assert.equal(current().releaseId,old);
  const bad=structuredClone(changed);bad.nodes[0].inputs[0].schema.$ref='#/$defs/DOES_NOT_EXIST';save(bad);assert(build(false).includes('schema reference'));assert.equal(current().releaseId,old);
  const removed=structuredClone(changed);removed.nodes=removed.nodes.filter(n=>n.id!=='ttkm.journey.entry');save(removed);assert(build(false).includes('Unresolved document references'));assert.equal(current().releaseId,old);
  const newCatalog=structuredClone(changed),n=structuredClone(newCatalog.nodes[0]);n.id='ttkm.synthetic.test';n.category='synthetic';n.title='Synthetic fixture only';newCatalog.nodes.push(n);save(newCatalog);build();assert(report().delta.added.includes(n.id));assert(registry('synthetic').entries[0].id===n.id);
  let newId=current().releaseId;const watcherCatalog=structuredClone(newCatalog);watcherCatalog.nodes[0].description+=' watched update';
  let watcherLog='';watcher=spawn(process.execPath,[p.join(repo,'bridge/build.cjs'),'--catalog',catalog,'--watch'],{stdio:['ignore','pipe','pipe']});watcher.stdout.on('data',s=>watcherLog+=s);watcher.stderr.on('data',s=>watcherLog+=s);
  await wait(2800);save(watcherCatalog);
  for(let i=0;i<12;i++){await wait(500);if(current().releaseId!==newId)break}
  assert.notEqual(current().releaseId,newId,watcherLog);assert(report().delta.changed.includes(watcherCatalog.nodes[0].id));
  const release=read(p.join(repo,'bridge-data/snapshots',current().releaseId,'manifest.json'));assert.equal(release.functionCount,original.nodes.length+1);
  console.log('PASS original export, no-op, revision, delta, manual preservation, historical review, bad catalog and bad schema rejected, dangling research ref blocked, addition, watcher auto-publication');
 }finally{if(watcher){watcher.kill();await new Promise(r=>watcher.once('exit',r))}fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
