const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict')
const S=require('../core/narrative.cjs')
const src=fs.readFileSync(__dirname+'/../public/narrative.html','utf8')
class Element{
 constructor(text='',value=text){this.children=[];this.value=value;this.textContent=text;this.selectedIndex=0}
 add(el){this.children.push(el)}
 append(el){this.add(el)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 get selectedOptions(){return [this.children[this.selectedIndex]]}
}
const els=Object.fromEntries([...src.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]))
const context=vm.createContext({window:{},document:{getElementById:k=>els[k],createElement:()=>new Element(),querySelector:()=>new Element()},Option:Element,structuredClone,URLSearchParams,location:{search:''},fetch:async(p,o)=>{
 const v=o?.body&&JSON.parse(o.body)
 return {ok:true,json:()=>p.endsWith('/save')?{...S.sample,epic:v.epic}:v?S.build(S.sample,v.epic,v.sim):p.endsWith('narrative')?S:p.endsWith('portraits')?[]:{npcs:[]}}
}})
const run=s=>vm.runInContext(s,context)
const tick=()=>new Promise(r=>setImmediate(r))
;(async()=>{
 await run(src.split('<script>')[1].split('</script>')[0]);await tick()
 A.equal(run('result.player.chapter.id'),'chapter_2')
 for(let i=0;i<S.layers.length;i++){els.layer.selectedIndex=i;els.layer.onchange();A.ok(els.work.children.length)}
 els.rep.value='40';els.quests.value='quest_moon_03';await els.reset.onclick()
 A.equal(run('result.player.revealed.length'),2)
 await run("run(['solo'])");A.equal(run('result.player.chapter.id'),'chapter_4')
 await els.undo.onclick();A.equal(run('result.player.chapter.id'),'chapter_2')
 els.use.onclick();await tick();await els.save.onclick();await tick()
 A.equal(run('r.epic.story_arc[1].ally_next'),'chapter_3')
 console.log('PASS Narrative form')
})()
