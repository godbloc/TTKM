'use strict';
// Single streaming gzip packet: TTKM magic + manifest length + JSON + file contents.
// No external compressor, full path inventory, per-file SHA-256, no execution of archive contents.
const fs=require('node:fs'),f=fs.promises,path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),{Readable}=require('node:stream'),{pipeline}=require('node:stream/promises'),B=require('./storage.cjs');
const format='TTKM.PortableData',magic=Buffer.from('TTKMDATA1\n'),groups=['engine','platform','plugins'],worldGroups=[...groups,'world'],maxEntries=200000,maxManifest=128*1024*1024,lockName='.ttkm-unified-storage.lock';
const guardName=n=>[lockName+'.lease.sqlite','.ttkm-runtime-lease.sqlite'].some(x=>n===x||['-journal','-wal','-shm'].some(ext=>n===x+ext));
const assert=(b,m)=>{if(!b)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function absolute(p){assert(typeof p==='string'&&p.length<=4096,'Enter a server path');p=B.expand(p);assert(path.isAbsolute(p),'Enter an absolute server path');return p}
async function directory(p){const q=absolute(p),st=await f.lstat(q);assert(st.isDirectory()&&!st.isSymbolicLink(),'Select a real directory, not a link: '+q);return f.realpath(q)}
function nameOK(n){assert(n&&n!=='.'&&n!=='..'&&!/[\\/:*?"<>|\x00-\x1f]/.test(n)&&!/[. ]$/.test(n)&&!(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(n)),'Non-portable filename: '+n)}
function locate(roots,rel){const [g,...parts]=rel.split('/');assert(Object.hasOwn(roots,g),'Unknown backup group');for(const n of parts)nameOK(n);return path.join(roots[g],...parts)}
function rootsAt(p,selected=groups){return Object.fromEntries(selected.map(g=>[g,path.join(p,g)]))}
async function hash(file){const h=crypto.createHash('sha256');for await(const b of fs.createReadStream(file))h.update(b);return h.digest('hex')}
async function inventory(roots,{live=false,progress=()=>{}}={}){
 const entries=[];let bytes=0,files=0;const seen=new Set();
 async function walk(abs,rel,depth){
  assert(depth<=64,'Directory nesting exceeds 64 levels');const st=await f.lstat(abs);
  assert(!st.isSymbolicLink()&&(st.isDirectory()||st.isFile()),'Link or special file not supported: '+abs);
  const key=rel.normalize('NFC').toLowerCase();assert(!seen.has(key),'Case/Unicode filename collision: '+rel);seen.add(key);assert(entries.length<maxEntries,'Backup entry limit exceeded');
  if(st.isDirectory()){
   entries.push({path:rel,type:'dir'});let names=(await f.readdir(abs)).sort();
   if(live&&rel==='world'){
    // Inspecting a WAL-mode DB read-only may create empty WAL/SHM even after clean shutdown.
    // Only skip them with writer maintenance lease held AND zero-length WAL. Never discard a live WAL.
    if(names.includes('world.sqlite-wal')){const w=await f.lstat(path.join(abs,'world.sqlite-wal'));assert(w.isFile()&&!w.isSymbolicLink()&&w.size===0,'World WAL is not checkpointed; stop World cleanly before backup')}
    assert(!names.includes('world.sqlite-journal'),'World rollback journal present; check recovery');
    if(names.includes('world.sqlite-shm')){const w=await f.lstat(path.join(abs,'world.sqlite-shm'));assert(w.isFile()&&!w.isSymbolicLink(),'Invalid World SHM')}
    names=names.filter(n=>!['world.sqlite-wal','world.sqlite-shm'].includes(n));
   }
   if(live&&rel==='plugins'){assert(!names.includes('.registry.lock'),'Plugin registry is locked');names=names.filter(n=>['active.json','packages'].includes(n))}
   for(const n of names){if(live&&depth===0&&(n===lockName||n.startsWith(lockName+'.stale-')||n===lockName+'.recovery'||guardName(n)))continue;nameOK(n);await walk(path.join(abs,n),rel+'/'+n,depth+1)}
  }else{
   assert(!rel.endsWith('.json.lock')&&!rel.endsWith('.stage')&&!rel.endsWith('.tmp'),'Pending or stale runtime file; review recovery: '+abs);
   const digest=await hash(abs),after=await f.stat(abs);assert(after.size===st.size&&after.mtimeMs===st.mtimeMs,'File changed during scan: '+rel);
   entries.push({path:rel,type:'file',bytes:st.size,sha256:digest});bytes+=st.size;files++;assert(Number.isSafeInteger(bytes),'Backup too large');progress({phase:'scan',files,bytes,path:rel})
  }
 }
 for(const g of Object.keys(roots))await walk(roots[g],g,0);
 return {entries,files,bytes}
}
function validateManifest(m){
 assert(m?.format===format&&[1,2].includes(m.version)&&Array.isArray(m.entries)&&m.entries.length<=maxEntries&&same(m.groups,m.version===2?worldGroups:groups),'Unsupported backup format');const selected=m.groups;
 assert(m.fingerprints&&(m.version===2?['engine','platform','world']:['engine','platform']).every(k=>/^[a-f0-9]{64}$/.test(m.fingerprints[k])),'Missing runtime fingerprints');
 const seen=new Map(),casefold=new Set();let bytes=0,files=0;
 for(const x of m.entries){assert(x&&typeof x.path==='string'&&x.path.length<=4096&&['dir','file'].includes(x.type),'Invalid manifest entry');const parts=x.path.split('/'),group=parts[0];assert(parts.length<=65&&selected.includes(group),'Invalid backup path');for(const p of parts)nameOK(p);const key=x.path.normalize('NFC').toLowerCase();assert(!casefold.has(key),'Duplicate path');casefold.add(key);
  if(parts.length===1)assert(x.type==='dir','Group must be a directory');else assert(seen.get(parts.slice(0,-1).join('/'))==='dir','Missing parent directory');
  if(group==='world'&&parts.length>1)assert(parts.length===2&&parts[1]==='world.sqlite'&&x.type==='file','Unexpected World data file');
  if(group==='plugins'&&parts.length>1){
   const X=require('../engine/packages/engine/extensions.cjs');
   const active=parts.length===2&&parts[1]==='active.json'&&x.type==='file';
   const packages=parts[1]==='packages'&&(parts.length===2&&x.type==='dir'||parts.length===3&&X.fullId(parts[2])&&parts[2].startsWith('ext.')&&x.type==='dir'||parts.length===4&&X.fullId(parts[2])&&parts[2].startsWith('ext.')&&x.type==='file'&&parts[3].endsWith('.json')&&X.version(parts[3].slice(0,-5)));
   assert(active||packages,'Unexpected plugin registry file: '+x.path)
  }
  assert(!parts.includes(lockName)&&!(parts.length===2&&guardName(parts[1]))&&!x.path.endsWith('.json.lock')&&!x.path.endsWith('.tmp')&&!x.path.endsWith('.stage'),'Unsafe transient file');
  if(x.type==='file'){assert(Number.isSafeInteger(x.bytes)&&x.bytes>=0&&/^[a-f0-9]{64}$/.test(x.sha256),'Invalid file checksum/size');bytes+=x.bytes;files++}
  seen.set(x.path,x.type)
 }
 assert(selected.every(g=>seen.get(g)==='dir')&&(m.version===1||seen.get('world/world.sqlite')==='file')&&seen.get('plugins/active.json')==='file'&&seen.get('plugins/packages')==='dir','Missing backup groups');
 assert(Number.isSafeInteger(bytes)&&bytes===m.bytes&&files===m.files,'Invalid backup totals');return m
}
async function freeSpace(parent,bytes){const st=await f.statfs(parent,{bigint:true});assert(st.bavail*st.bsize>=BigInt(bytes)+1048576n,'Insufficient disk space: '+parent)}
// Streaming exact-length reader; rejects truncated packets and trailing decompressed data.
class Reader{
 constructor(stream){this.it=stream[Symbol.asyncIterator]();this.buf=Buffer.alloc(0)}
 async take(n){if(!this.buf.length){const v=await this.it.next();assert(!v.done,'Truncated backup');this.buf=v.value}const chunk=this.buf.subarray(0,n);this.buf=this.buf.subarray(chunk.length);return chunk}
 async exact(n){const chunks=[];while(n){const c=await this.take(n);chunks.push(c);n-=c.length}return Buffer.concat(chunks)}
 async *file(n,h){while(n){const c=await this.take(n);n-=c.length;h.update(c);yield c}}
 async end(){assert(!this.buf.length,'Trailing backup data');const v=await this.it.next();assert(v.done,'Trailing backup data')}
}
async function readPacket(file,{parent=null,fingerprints=null,progress=()=>{}}={}){
 const src=absolute(file),st=await f.lstat(src);assert(st.isFile()&&!st.isSymbolicLink(),'Select a real backup file');const input=fs.createReadStream(src),gun=zlib.createGunzip();input.on('error',e=>gun.destroy(e));input.pipe(gun);const r=new Reader(gun);let location=null;
 try{
  assert((await r.exact(magic.length)).equals(magic),'Not a TTKM backup');const len=(await r.exact(4)).readUInt32BE(0);assert(len>0&&len<=maxManifest,'Invalid manifest length');const m=validateManifest(JSON.parse((await r.exact(len)).toString('utf8')));
  if(fingerprints)assert((m.version===2?['engine','platform','world']:['engine','platform']).every(k=>m.fingerprints[k]===fingerprints[k]),'Engine/SDK/World source differs; install the matching Studio version before restore');
  let roots=null;
  if(parent!==null){const dest=await directory(parent);await freeSpace(dest,m.bytes);location=path.join(dest,'TTKM-Data-'+stamp());await f.mkdir(location,{mode:0o700});await f.writeFile(path.join(location,'.ttkm-incomplete'),'Restore not complete\n',{flag:'wx',mode:0o600});roots=rootsAt(location,m.groups)}
  let files=0,bytes=0;
  for(const x of m.entries){
   const b=roots&&locate(roots,x.path);
   if(x.type==='dir'){if(b)await f.mkdir(b,{mode:0o700});continue}
   const h=crypto.createHash('sha256'),stream=r.file(x.bytes,h);
   if(b)await pipeline(Readable.from(stream),fs.createWriteStream(b,{flags:'wx',mode:0o600}));else for await(const _ of stream){}
   assert(h.digest('hex')===x.sha256,'Checksum mismatch: '+x.path);files++;bytes+=x.bytes;progress({phase:'verify',files,bytes,path:x.path})
  }
  await r.end();
  if(location){const inspection={engine:B.checkEngine(roots.engine),platform:B.checkPlatform(roots.platform)};validatePlugins(roots.plugins);if(roots.world)inspection.world=require('../world-runtime/store.cjs').inspect(roots.world);await f.unlink(path.join(location,'.ttkm-incomplete'));return {root:location,...roots,inspection,files,bytes}}
  return {files,bytes,manifest:m}
 }catch(e){throw Error(e.message+(location?' | Incomplete copy retained: '+location:''))}
 finally{input.destroy();gun.destroy()}
}
function stamp(){return new Date().toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomUUID().slice(0,8)}
function validatePlugins(p){const mgr=require('../engine/packages/sdk/extensions.cjs').createManager(p);mgr.catalog();assert(mgr.inventory().items.every(x=>!x.error),'Invalid installed plugin package')}
async function create({engine,platform,plugins,world,parent,fingerprints,name='Data',progress=()=>{}}){
 assert(typeof name==='string'&&/^[\p{L}\p{N}_-]{1,64}$/u.test(name),'Invalid backup name');
 const src={engine:await directory(engine),platform:await directory(platform),plugins:await directory(plugins),...(world?{world:await directory(world)}:{})},dest=await directory(parent);
 for(const r of Object.values(src))assert(!B.within(dest,r),'Backup destination is inside a data/source directory');
 const inspection={engine:B.checkEngine(src.engine),platform:B.checkPlatform(src.platform)};validatePlugins(src.plugins);if(src.world)inspection.world=require('../world-runtime/store.cjs').inspect(src.world);
 const plan=await inventory(src,{live:true,progress});await freeSpace(dest,plan.bytes);
 const manifest=validateManifest({format,version:world?2:1,createdAt:new Date().toISOString(),fingerprints,groups:world?worldGroups:groups,files:plan.files,bytes:plan.bytes,entries:plan.entries,inspection});
 const json=Buffer.from(JSON.stringify(manifest));assert(json.length<=maxManifest,'Backup manifest too large');const len=Buffer.alloc(4);len.writeUInt32BE(json.length);
 const target=path.join(dest,'TTKM-Backup-'+name+'-'+stamp()+'.ttkm.gz'),temp=target+'.partial';
 async function* chunks(){yield magic;yield len;yield json;let files=0,bytes=0;for(const x of plan.entries){if(x.type==='dir')continue;const a=locate(src,x.path),st=await f.lstat(a);assert(st.isFile()&&!st.isSymbolicLink(),'Source changed: '+a);const h=crypto.createHash('sha256');let n=0;for await(const b of fs.createReadStream(a)){n+=b.length;h.update(b);yield b}assert(n===x.bytes&&h.digest('hex')===x.sha256,'Source changed: '+x.path);files++;bytes+=n;progress({phase:'compress',files,bytes,path:x.path})}}
 try{
  await pipeline(Readable.from(chunks()),zlib.createGzip({level:6}),fs.createWriteStream(temp,{flags:'wx',mode:0o600}));
  assert(same(await inventory(src,{live:true,progress}),plan),'Source changed while copying; stop all writers');
  await readPacket(temp,{progress});await f.rename(temp,target);
  return {file:target,files:plan.files,bytes:plan.bytes,compressedBytes:(await f.stat(target)).size,inspection}
 }catch(e){throw Error(e.message+' | Partial backup (if present): '+temp)}
}
async function restore({file,parent,fingerprints,progress=()=>{}}){return readPacket(file,{parent,fingerprints,progress})}
// Restore only declarative plugin registry, never executable source from archive.
// Stage the old full folder beside plugins and keep it as rollback copy outside catalog paths.
function stagePlugins(restored,installed){
 validatePlugins(restored);const parent=path.dirname(installed),stage=path.join(parent,'.plugins-stage-'+stamp()),previous=path.join(parent,'.plugins-before-'+stamp());
 try{
  fs.cpSync(installed,stage,{recursive:true,errorOnExist:true,force:false});
  fs.rmSync(path.join(stage,'packages'),{recursive:true});fs.rmSync(path.join(stage,'active.json'));
  fs.cpSync(path.join(restored,'packages'),path.join(stage,'packages'),{recursive:true,errorOnExist:true,force:false});
  fs.copyFileSync(path.join(restored,'active.json'),path.join(stage,'active.json'),fs.constants.COPYFILE_EXCL);validatePlugins(stage);
  fs.renameSync(installed,previous);try{fs.renameSync(stage,installed)}catch(e){fs.renameSync(previous,installed);throw e}
  return {previous,rollback(){const rejected=path.join(parent,'.plugins-rejected-'+stamp());fs.renameSync(installed,rejected);fs.renameSync(previous,installed)}}
 }finally{if(fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true})}
}
module.exports={create,restore,verify:file=>readPacket(file),stagePlugins,directory};
