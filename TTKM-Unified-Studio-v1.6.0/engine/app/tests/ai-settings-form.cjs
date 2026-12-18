const vm=require('node:vm'),A=require('node:assert/strict')
const html=require('node:fs').readFileSync(__dirname+'/../public/ai-builder.html','utf8')
class Node{
 constructor(text='',value=''){this.value=value;this.items=[]}
 add(o){if(!this.items.length)this.value=o.value;this.items.push(o)}
 replaceChildren(...items){this.items=items}
 append(o){this.items.push(o)}
}
const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Node()]))
let saved=[],sent
const context={document:{getElementById:id=>nodes[id],createElement:()=>new Node(),querySelectorAll:()=>[]},Option:Node,fetch:async(url,opts)=>{
 let data=[]
 if(url.endsWith('/providers/save')){
  sent=JSON.parse(opts.body)
  data={...sent,apiKey:undefined,id:'test',keyReady:true}
  saved=[data]
 }else if(url.endsWith('/providers'))data=saved
 return {ok:true,json:async()=>data}
}}
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],context)
setImmediate(async()=>{
 A.equal(nodes.model.value,'gemini-2.5-flash')
 nodes.key.value='test-key'
 await nodes.save.onclick()
 A.equal(sent.apiKey,'test-key')
 A.equal(nodes.provider.value,'test')
 A.equal(nodes.key.value,'')
 A.match(nodes.key.placeholder,/Đã có/)
 nodes.preset.value='1';nodes.preset.onchange()
 A.equal(nodes.endpoint.value,'https://api.openai.com/v1/chat/completions')
 A.equal(nodes.key.placeholder,'Nhập API key')
 console.log('PASS AI settings UI')
})
