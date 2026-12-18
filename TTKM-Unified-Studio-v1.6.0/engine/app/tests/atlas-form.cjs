const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),D=require('../core/atlas.cjs'),db=require('../core/database.cjs').open(':memory:')
class Element{
 constructor(text='',value=text){this.children=[];this.value=value;this.textContent=text;this.classList={add(){}}}
 append(e){this.children.push(e)}
 add(e){if(!this.children.length)this.value=e.value;this.append(e)}
 replaceChildren(){this.children=[]}
}
const src=fs.readFileSync(__dirname+'/../public/atlas.html','utf8')
const els=Object.fromEntries([...src.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]))
let mem=null
const ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new Element()},Option:Element,URLSearchParams,location:{search:''},localStorage:{setItem:(k,v)=>mem=v,getItem:()=>mem},fetch:async(p,o)=>{
 const v=o?.body&&JSON.parse(o.body)
 return {ok:true,json:()=>v?D.trial(db,v):p.includes('portraits')?[]:D.catalog(db)}
}})
const tick=()=>new Promise(r=>setImmediate(r)),run=s=>vm.runInContext(s,ctx)
;(async()=>{
 await run(src.split('<script>')[1].split('</script>')[0]);await tick()
 A.equal(els.list.children.length,24,els.notice.textContent)
 for(let i=0;i<6;i++){els.menu.children[i].onclick();await tick();A.equal(els.list.children.length,[24,5,8,5,30,30][i])}
 for(const key of ['ask','practice','verify','reflect']){
  const idx=run('latest.options').findIndex(t=>t[0]===key);await els.choices.children[idx].onclick()
 }
 A.match(els.meter.textContent,/1\/30/)
 await els.back.onclick();await els.choices.children[0].onclick()
 A.match(els.meter.textContent,/1\/30/)
 els.paths.children[0].onclick();await tick();A.match(els.meter.textContent,/0\/30/)
 console.log('PASS atlas form')
})()
