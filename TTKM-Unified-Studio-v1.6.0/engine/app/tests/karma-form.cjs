const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),K=require('../core/karma.cjs')
class Element{
 constructor(text='',value=text){this.children=[];this.value=value;this.textContent=text;this.style={}}
 add(el){if(!this.children.length)this.value=el.value;this.children.push(el)}
 append(el){this.add(el)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 set selectedIndex(i){this.value=this.children[i]?.value}
 getContext(){return new Proxy({},{get:()=>()=>{}})}
}
const src=fs.readFileSync(__dirname+'/../public/karma.html','utf8')
const els=Object.fromEntries([...src.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]))
const ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new Element()},Option:Element,structuredClone,URLSearchParams,location:{search:''},clearInterval,fetch:async(p,o)=>{
 const v=o?.body&&JSON.parse(o.body)
 return {ok:true,json:()=>p.endsWith('/pair')?K.pair(v.a,v.b):v?K.run(v.scenario,[],v.enabled):p.includes('history')?[]:{sample:K.sample,rules:K.rules,actors:[],assets:[],revision:0}}
}})
;(async()=>{
 await vm.runInContext(src.split('<script>')[1].split('</script>')[0],ctx)
 await new Promise(r=>setImmediate(r))
 A.equal(els.events.children.length,2,els.notice.textContent)
 A.equal(els.pair.children[0].children.length,16)
 await els.off.onclick();A.equal(els.events.children.length,0)
 await els.go.onclick();A.equal(els.threads.children.length,6)
 console.log('PASS Karma form')
})()
