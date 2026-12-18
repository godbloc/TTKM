const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const s=fs.readFileSync(__dirname+'/../public/atlas.html','utf8').split('<script type="text/javascript">').pop().split('</script>')[0]
const elements={},get=id=>elements[id]??={value:'',addEventListener(){},append(){},replaceChildren(){},querySelector(){return get('save')}}
const ctx={document:{getElementById:get,createElement:()=>({})},location:{hash:'#siteEditor',hostname:'localhost'},confirm:()=>true,api:async(p,v)=>{
 if(!v)return []
 return {name:'Phong Nguyệt U Minh Động',glossary:[],prompt:'prompt',values:v.action==='preview'?null:{result:'Lời giải'}}
}}
vm.runInNewContext(s,ctx)
;(async()=>{
 assert.ok(get('siteEditor').open)
 get('part').value='result';get('history').value='Tích cũ'
 await get('sitePreview').onclick()
 assert.equal(get('name').value,'Phong Nguyệt U Minh Động')
 assert.equal(get('sitePrompt').textContent,'prompt')
 get('writer').value='mock'
 await get('writeSite').onclick()
 assert.equal(get('result').value,'Lời giải')
 assert.equal(get('history').value,'Tích cũ')
 get('undoSite').onclick()
 assert.equal(get('result').value,'')
 console.log('PASS site UI simulation')
})()
