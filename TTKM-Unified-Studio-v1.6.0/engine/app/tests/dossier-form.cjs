const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm')
const D=require('../core/database.cjs'),N=require('../core/npc-editor.cjs'),H=require('../core/portraits.cjs'),db=D.open(':memory:')
const source=fs.readFileSync(__dirname+'/../public/chan-nhan.html','utf8')
class Field{
 constructor(){this.value='';this.parentElement={};this.options=[]}
 add(o){this.options.push(o);if(this.options.length===1)this.value=o.value}
 addEventListener(){}
 append(){}
 replaceChildren(){this.options=[]}
}
const fields=Object.fromEntries([...source.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Field()]))
const globals={document:{getElementById:id=>fields[id],createElement:()=>new Field(),querySelectorAll:()=>[],querySelector:()=>new Field()},window:new Field(),location:{pathname:'/danh-nhan/'},confirm:()=>true,Option:class{constructor(n,v){this.value=v}},fetch:async(p,o)=>{
 const v=o?.body&&JSON.parse(o.body)
 const routes={'/api/chan-nhan/reference':()=>N.ref(),'/api/chan-nhan':()=>N.registry?N.registry(db):require('../core/npc-registry.cjs').registry(db),'/api/portraits':()=>H.list(db),'/api/chan-nhan/preview':()=>N.preview(db,v),'/api/chan-nhan/save':()=>N.save(db,v),'/api/portraits/save':()=>H.save(db,v)}
 return {ok:true,json:routes[p]}
}}
const script=source.split('<script>')[1].split('</script>')[0].replace('load().catch(e=>$('+"'message'"+').textContent=e.message);','')
vm.runInNewContext(script+`
;(async()=>{
 await load()
 for(const kind of ['NPC','PLAYER']){
 edit(null);set('kind',kind);mode();set('biography','Tiểu sử');set('clan','Lý');set('name','Lý An');$('autoIdentity').checked=false
 await $('preview').onclick()
 if(!request)throw Error(val('kind')+' '+$('message').textContent)
 await persist(false)
 if(!current?.id)throw Error($('message').textContent)
 set('familyHistory','Gia sử');await persist(true)
 if(current.familyHistory!=='Gia sử'||current.biography!=='Tiểu sử')throw Error($('message').textContent)
 }
})()`,globals).then(()=>console.log('PASS form bindings, preview, two destinations, update')).catch(e=>{console.error(e);process.exitCode=1})
