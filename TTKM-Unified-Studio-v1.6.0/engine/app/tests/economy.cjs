'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ttkm-assets-'));let child,url;
async function start(){child=spawn(process.execPath,['server.cjs','--no-browser'],{cwd:path.join(__dirname,'..'),env:{...process.env,TTKM_DATA_ROOT:root,TTKM_DB:''},stdio:['ignore','pipe','pipe']});url=await new Promise((resolve,reject)=>{let out='',err='';const timer=setTimeout(()=>reject(Error('startup '+err)),20000);child.stdout.on('data',b=>{out+=b;const m=out.match(/TTKM_READY (http:\/\/127\.0\.0\.1:\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.stderr.on('data',b=>err+=b);child.once('exit',c=>{clearTimeout(timer);reject(Error('exit '+c+' '+err));});});}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const p=once(child,'exit');child.kill('SIGKILL');await p;}}
async function api(p,v,code=200){const r=await fetch(url+'/api/assets/'+p,v===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const j=await r.json();A.equal(r.status,code,JSON.stringify(j));return j;}
const crypto=require('node:crypto');const actionId=()=>Date.now()+'_'+crypto.randomUUID();
const call=(p,v,code)=>api(p,{...v,actionId:actionId()},code);
(async()=>{try{await start();A.match(await(await fetch(url+'/assets-manager/')).text(),/Max Supply/);const reg=await api('registry');A.equal(reg.types.length,85);const potion={id:'HOI_THIEN_DAN',typeId:'CONSUMABLE_01',grade:'B',element:'Mộc',name:'Hồi Thiên Đan',mechanism:{resource:'HP',amount:100,value:100},expectedRevision:0};A.match(await(await fetch(url+'/assets-library/')).text(),/Mẫu chủng loại/);const pv=await api('property-variant',{typeId:potion.typeId,seed:'TEST'});A.equal(pv.sourceRevision,0);A.deepEqual(await api('property-variant',{typeId:potion.typeId,seed:'TEST'}),pv);const names=await api('names',{...potion,name:''});A.equal(names.length,10);A.equal(new Set(names).size,10);await api('save',potion);const pg=await call('genesis',{genesisId:potion.id,maxSupply:100000000,maxIdentity:0,originTime:'0000-01-01T00:00:00.000Z',personalLimit:1000,ttl:10});A.equal(pg.matrix.length,16);A.equal(pg.lifecycle,'CONSUMABLE');const act=(id,op,quantity,extra={},code)=>call('action',{genesisId:id,op,quantity,...extra},code);await act(potion.id,'PRODUCE',100000000);await act(potion.id,'PRODUCE',1,{},400);await call('market',{genesisId:potion.id,location:'SHOP:01',stockLimit:100,target:100,normal:10,demand:10});await act(potion.id,'MOVE',101,{from:'SYSTEM',to:'SHOP:01'},400);await act(potion.id,'MOVE',100,{from:'SYSTEM',to:'SHOP:01'});
const base={char:'CHAR:01',shop:'SHOP:01'},pay=(x,c)=>call('economy',{...base,...x},c),view=x=>api('estimate',{...base,...x})
A.match(await(await fetch(url+'/economy/')).text(),/Ngân sách/)
await pay({op:'OPEN'});await pay({op:'OPEN'},400);await pay({op:'OPEN',merchant:true})
const order={op:'BUY',genesisId:potion.id,quantity:2}
await act(potion.id,'MOVE',999,{from:'SYSTEM',to:'CHAR:01'})
const inspectId=potion.id
const inspect=async char=>(await view({inspectId,char,path:'Thương Đạo',skill:true})).inspection
A.equal((await inspect(base.char)).report,undefined)
async function hero(path,name){
 const resp=await fetch(url+'/api/character-engine/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:{name,birthDate:'2000-01-01',gender:'nam',createdAtUtc:'2026-12-12T00:00:00.000Z'},options:{path,rank:'E',seed:27}})})
 const json=await resp.json();A.ok(resp.ok,json.error)
 return 'CHAR:'+json.state.identity.id
}
const trader=await hero('Thương Đạo','Tô An'),other=await hero('Văn Đạo','Thương Hải')
A.ok((await api('viewers')).some(x=>x.char===trader))
A.equal((await inspect(other)).report,undefined)
A.equal((await inspect(trader)).report,undefined)
A.match(await(await fetch(url+'/awakening/')).text(),/Căn Thức · Ngũ Đạo/);const id=trader.slice(5)
for(let step=0;step<3;step++){
const answer=require('../core/awakening.cjs').challenge(id,'THUONG',step).answer
await api('awakening',{op:'answer',step,key:'THUONG',id,answer})
}
const seen=await inspect(trader)
A.ok(seen.report.title&&seen.report.collector>0&&!seen.owned)
A.equal((await api('population?id='+inspectId)).rarity,undefined)
const exam={op:'APPRAISE',genesisId:inspectId}
await pay({...exam,char:other},400)
await pay(exam)
await pay(exam,400)
A.equal((await inspect(base.char)).report.title,seen.report.title)
A.equal((await inspect(other)).report,undefined)
const q=(await view(order)).quote
await pay({...order,expected:q.net},400)
const unchanged=await view(order)
A.equal(unchanged.wallet,300);A.equal(unchanged.merchant,10000);A.equal(unchanged.treasury,0);A.equal(unchanged.quote.stock,100)
await act(potion.id,'MOVE',999,{from:'CHAR:01',to:'SYSTEM'})
const big={...order,quantity:20}
await pay({...big,expected:(await view(big)).quote.net},400)
A.equal((await view()).wallet,300)
await pay({...order,expected:0},400)
const req={...base,...order,expected:q.net,actionId:actionId()}
const a=await api('economy',req);A.deepEqual(await api('economy',req),a)
A.equal(a.balance,300-q.net)
const sale={...order,op:'SELL'},b=(await view(sale)).quote
A.ok(b.net<q.net);await pay({...sale,expected:b.net})
const t=await view();A.equal(t.wallet+t.merchant+t.treasury,10300)
A.equal(t.treasury,q.tax+b.tax)
await pay({op:'SERVICE',index:0});await pay({op:'REWARD',amount:200})
await stop();await start();A.equal((await view()).wallet,t.wallet+185)
A.equal((await view(order)).quote.stock,100)
A.equal((await inspect(base.char)).report.title,seen.report.title);A.ok((await inspect(trader)).report);console.log('PASS economy HTTP and insight')
}finally{await stop();fs.rmSync(root,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
