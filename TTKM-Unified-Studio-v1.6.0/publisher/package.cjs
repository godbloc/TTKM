'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Z=require('./zip.cjs'),C=require('./contract.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),A=(ok,msg)=>{if(!ok)throw Error(msg)};
const idOK=s=>typeof s==='string'&&/^ttkm\.[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(s)&&s.length<=100;
const verOK=s=>typeof s==='string'&&/^\d{1,3}\.\d{1,3}\.\d{1,3}(?:-[a-z0-9.-]{1,24})?$/.test(s);
const assetOK=s=>Z.nameOK(s)&&s.startsWith('ui/')&&/\.(html|css|js|json|png|svg|webp|jpg)$/.test(s);
function parse(buf){
 const files=Z.unpack(buf),raw=files['manifest.json'];A(raw&&raw.length<=65536,'Missing module manifest');const m=JSON.parse(raw);
 A(m.format==='TTKM.ModulePackage'&&m.version===1&&m.type==='frontend'&&idOK(m.id)&&verOK(m.release)&&typeof m.title==='string'&&m.title.length>0&&m.title.length<=100&&typeof m.description==='string'&&m.description.length<=500,'Invalid frontend manifest');
 A(Object.keys(m).length===11&&['format','version','id','release','type','title','description','entry','requires','apis','files'].every(k=>Object.hasOwn(m,k)),'Unknown manifest fields');
 C.validate(m.requires);A(Array.isArray(m.apis)&&m.apis.length<=C.apis.length&&m.apis.every(x=>C.apis.includes(x))&&new Set(m.apis).size===m.apis.length,'Unknown API declaration');
 A(assetOK(m.entry)&&m.entry.endsWith('.html')&&Array.isArray(m.files)&&m.files.length>0&&m.files.length<=79,'Invalid entry/assets');
 const seen=new Set();for(const f of m.files){A(f&&Object.keys(f).length===3&&assetOK(f.path)&&!seen.has(f.path.toLowerCase())&&files[f.path]&&f.bytes===files[f.path].length&&f.sha256===hash(files[f.path]),'Asset SHA-256/size mismatch or invalid path');seen.add(f.path.toLowerCase())}
 A(m.files.some(f=>f.path===m.entry)&&Object.keys(files).length===m.files.length+1,'Unlisted assets or missing entry');return {manifest:m,files,packageHash:hash(buf)}
}
function build(source){
 const m=JSON.parse(fs.readFileSync(path.join(source,'module.json'),'utf8')),files=Object.create(null);function walk(d,rel){for(const x of fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=path.join(d,x.name),r=rel+'/'+x.name;A(!x.isSymbolicLink(),'Module links forbidden');if(x.isDirectory())walk(p,r);else{A(x.isFile()&&assetOK(r),'Unsupported module asset: '+r);files[r]=fs.readFileSync(p)}}}
 walk(path.join(source,'ui'),'ui');const manifest={format:'TTKM.ModulePackage',version:1,id:m.id,release:m.release,type:'frontend',title:m.title,description:m.description,entry:m.entry,requires:C.contract(),apis:m.apis,files:Object.keys(files).map(p=>({path:p,bytes:files[p].length,sha256:hash(files[p])}))};
 const buf=Z.pack({'manifest.json':Buffer.from(JSON.stringify(manifest,null,2)+'\n'),...files});parse(buf);return buf
}
module.exports={parse,build,hash,idOK,verOK,assetOK};
