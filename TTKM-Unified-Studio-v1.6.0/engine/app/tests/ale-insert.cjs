const A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
let box,receive,approved=false
const events=[],location={origin:'http://127.0.0.1:6969'}
const window={addEventListener(k,f){if(k==='message')receive=f},removeEventListener(){receive=null}}
const document={getElementById(){},addEventListener(){},body:{append(x){box=x}},createElement(){return {contentWindow:{},append(close,frame){this.frame=frame},showModal(){},close(){this.onclose()},remove(){}}}}
vm.runInNewContext(fs.readFileSync(__dirname+'/../public/ale-studio.js','utf8'),{window,document,location,URLSearchParams,Event,confirm:()=>approved})
const field={value:'Bản cũ',isConnected:true,dispatchEvent(e){events.push(e.type)},focus(){}}
window.TTKM_ALE.open(field,'BIO')
A.match(box.frame.src,/mode=BIO/)
const e={origin:location.origin,source:box.frame.contentWindow,data:{ale:'Bản mới'}}
receive(e)
A.equal(field.value,'Bản cũ')
approved=true
receive({...e,origin:'https://example.org'})
receive({...e,source:{}})
A.equal(field.value,'Bản cũ')
receive(e)
A.equal(field.value,'Bản mới')
A.deepEqual(events,['input','change'])
A.equal(receive,null)
console.log('PASS ALE insert')
