'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/assets/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const crypto=require('node:crypto');const actionId=()=>Date.now()+'_'+crypto.randomUUID();
const call=(p,v,code)=>api(p,{...v,actionId:actionId()},code);
const vm=require('node:vm'),U=require('../core/assets/population.cjs')
;(async()=>{try{
 await start()
 const base=url+'/api/v1/',sdk=url+'/html/sdk/ttkm.js'
 const globals={fetch,URL,AbortController,setTimeout,clearTimeout,document:{currentScript:{src:sdk,dataset:{}}},location:{href:url+'/html/'}}
 vm.runInNewContext(await (await fetch(sdk)).text(),globals)
 const t=globals.TTKM
 A.equal(t.baseURL,base)
 const info=await t.info()
 for(const r of info.routes){
  const x=await t[r.name](r.example)
  A.ok(x);console.log(r.name,x.total??'ok')
 }
 // Phase 3: verify the HTTP SDK registry contract and errors.
 const reg=await t.registry(),nodes=await t['node-catalog'](),example=info.routes.find(r=>r.name==='execute').example;
 A.equal(reg.functionCount,30);A.equal(nodes.catalogHash,reg.catalogHash);
 A.equal((await t.functions({id:example.functionId})).id,example.functionId);
 const calc=await t.execute(example);A.equal(calc.outputs.damage,100*(20/30));
 A.equal((await t.validate(example)).validation,'structural-only');
 await A.rejects(t.execute({...example,catalogHash:'stale'}),e=>e.status===409&&e.code==='CATALOG_MISMATCH');
 await A.rejects(t.execute({...example,inputs:{P:'100',A:20,R:10}}),e=>e.status===400&&e.code==='INVALID_INPUT');
 await A.rejects(t.functions({id:'missing'}),e=>e.status===404&&e.code==='FUNCTION_NOT_FOUND');
 const create={functionId:'ttkm.character.create',functionVersion:1,catalogHash:reg.catalogHash,context:{now:'0620-01-01T00:00:00.000Z',seed:1,id:'HTTP-REGISTRY'},inputs:{input:{name:'Lý An',birthDate:'0600-01-01',gender:'nu'}},select:['state']};
 const created=await t.execute(create);A.equal(created.outputs.state.identity.id,'HTTP-REGISTRY');
 const snap=await t.execute({...create,functionId:'ttkm.character.snapshot',inputs:{state:created.outputs.state},select:['stats']});
 A.ok(snap.outputs.stats.HP>0);
 console.log('PASS HTTP Registry, pinned catalog, typed requests, connected state, error codes')
 // Phase 2.2: canonical algorithm URLs must remain byte-identical and available.
 const engine=require('../core/engine.cjs')
 for(const f of engine.files){
  const rsp=await fetch(url+'/ttkm/'+f)
  A.equal(rsp.status,200,f)
  A.equal(await rsp.text(),fs.readFileSync(path.join(__dirname,'../../packages/engine/algorithms',f),'utf8'),f)
 }
 A.equal((await fetch(url+'/ttkm/')).status,200)
 console.log('PASS 34 legacy algorithm URLs')
 const pages=await t.pages()
 A.ok(pages.length>=5)
 for(const p of [{url:'/html/'},...pages]){
  const res=await fetch(url+p.url);A.equal(res.status,200)
  const html=await res.text()
  for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])
  for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g))A.ok((await fetch(new URL(m[1],res.url))).ok,m[1])
 }
 A.equal((await t.assets()).total,85)
 A.equal((await t.skills()).total,96)
 A.equal((await t.tuong()).total,60)
 A.equal((await t.cultivation()).total,60)
 A.equal((await t.assets({q:'ARMOR_01'})).total,1)
 A.equal((await t.score({typeId:'ARMOR_01',mechanism:{weight:4,durability:100}})).value,4021)
 for(let n=0;n<5;n++){
  const {seed,matrix,cells}=await t.roll()
  const c=U.culs(U.pack(matrix))
  A.equal(cells.length,19)
  const m=await t.matrix({matrix,base:4021})
  A.deepEqual(m.culs,c)
  const high=Math.max(...c.map(r=>r.sum))
  for(const [i,indices] of cells.entries()){
   const hit=await t.judge({seed,indices})
   A.equal(hit.sum,c[i].sum);A.equal(hit.best,high);A.equal(hit.points,Math.round(100*c[i].sum/high))
  }
 }
 const other=t.create({baseURL:base})
 A.equal((await other.info()).version,info.version)
 await A.rejects(t.judge({seed:'a',indices:[0,0,0,0]}),e=>e.status===400)
 await A.rejects(t.assets({limit:200}),e=>e.status===400)
 await A.rejects(t.matrix({matrix:[1,2]}),e=>e.status===400)
 A.equal((await fetch(base+'character',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({s:'a'.repeat(71000)})})).status,413)
 A.equal((await fetch(base+'missing')).status,404)
 A.equal((await fetch(base+'judge')).status,405)
 A.equal((await fetch(url+'/html/..%2Fconf%2Fsettings.json')).status,404)
 A.equal((await fetch(base+'assets',{headers:{Origin:'https://invalid.example'}})).status,403)
 const cors=await fetch(base+'roll',{method:'OPTIONS',headers:{Origin:'https://ttkm.xnest.info'}})
 A.equal(cors.status,204);A.equal(cors.headers.get('access-control-allow-origin'),'https://ttkm.xnest.info')
 A.equal((await(await fetch(url+'/api/drafts')).json()).length,0)
 console.log('PASS SDK, HTML, isolated previews, 95 Cục, CORS, input errors')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
