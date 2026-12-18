const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),D=require('../core/dialogue.cjs')
class Element{
 constructor(text='',value=text){this.children=[];this.value=value;this.textContent=text}
 append(e){this.children.push(e)}
 add(e){if(!this.children.length)this.value=e.value;this.append(e)}
 replaceChildren(){this.children=[]}
}
const src=fs.readFileSync(__dirname+'/../public/dialogue.html','utf8')
const els=Object.fromEntries([...src.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]))
els.budget.value=18;els.trust0.value=35;els.slot.value='A'
const mem=new Map(),ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new Element()},Option:Element,URLSearchParams,location:{search:''},localStorage:{setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)},fetch:async(p,o)=>{
 const v=o?.body&&JSON.parse(o.body)
 return {ok:true,json:()=>v?D.play(null,v):p.includes('history')?[]:[{id:'sample',name:'Lận'}]}
}})
;(async()=>{
 await vm.runInContext(src.split('<script>')[1].split('</script>')[0],ctx)
 A.ok(els.choices.children.length>5,els.notice.textContent)
 await els.cases.children[2].onclick()
 A.match(els.hint.textContent,/Đã có hẹn/)
 els.save.onclick();await els.reset.onclick();els.load.onclick();await new Promise(r=>setImmediate(r))
 A.match(els.hint.textContent,/Đã có hẹn/)
 await els.undo.onclick()
 A.match(els.hint.textContent,/giới thiệu/)
 await els.cases.children[1].onclick()
 A.match(els.problem.textContent,/Thất hứa/)
 await els.cases.children[0].onclick()
 A.match(els.problem.textContent,/nhận đủ/)
 console.log('PASS Dialogue UI')
})()
