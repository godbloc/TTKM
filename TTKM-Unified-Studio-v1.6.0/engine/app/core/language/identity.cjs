'use strict';
const crypto=require('node:crypto'), data=require('../../../data/language/identity-data.json');
const registry=()=>structuredClone(data);
function generate(v={}){
 const {seed='42',surnameId='',clanId='',placeId='',regionId='',generation=null,style='neutral',tradition='NONE',role='',religiousRank='',givenLength=2}=v;
 if(!['string','number'].includes(typeof seed)||String(seed).length>128||!Object.hasOwn(data.syllables,style)||!['NONE','DAO','BUDDHIST'].includes(tradition)||! [1,2].includes(givenLength)|| (generation!==null&&(!Number.isInteger(generation)||generation<1||generation>12))|| (role&&!Object.hasOwn(data.roles,role)))throw Error('Tham số nhân danh không hợp lệ');
 const lookup=(arr,id)=>{if(!id)return null;const x=arr.find(a=>a.id===id);if(!x)throw Error('ID không tồn tại: '+id);return x};
 const s0=lookup(data.surnames,surnameId), c0=lookup(data.clans,clanId), p0=lookup(data.places,placeId), r0=lookup(data.regions,regionId);
 const key=JSON.stringify([data.version,String(seed),surnameId,clanId,placeId,regionId,generation,style,tradition,role,religiousRank,givenLength]);
 const pick=(arr,slot)=>{if(!arr.length)throw Error('Không có dữ liệu phù hợp: '+slot);return arr[crypto.createHash('sha256').update(key+'|'+slot).digest().readUInt32BE(0)%arr.length]};
 let c=c0,p=p0,s=s0;
 if(c){if(s&&s.id!==c.surnameId||p&&p.id!==c.placeId)throw Error('Họ tộc và quê quán không khớp');s=lookup(data.surnames,c.surnameId);p=lookup(data.places,c.placeId)}
 if(p&&r0&&p.regionId!==r0.id)throw Error('Địa danh không thuộc vùng');
 if(!c){let choices=data.clans.filter(x=>(!s||x.surnameId===s.id)&&(!p||x.placeId===p.id)&&(!r0||lookup(data.places,x.placeId).regionId===r0.id));if(choices.length){c=pick(choices,'clan');s=lookup(data.surnames,c.surnameId);p=lookup(data.places,c.placeId)}else {if(generation!==null)throw Error('Không có chi tộc phù hợp để dùng chữ thế hệ');s=s||pick(data.surnames,'surname');p=p||pick(data.places.filter(x=>!r0||x.regionId===r0.id),'place')}}
 const region=lookup(data.regions,p.regionId);if(generation!==null&&!c)throw Error('Cần chi tộc');if(generation!==null&&givenLength!==2)throw Error('Tên theo thế hệ cần hai âm');
 const pool=data.syllables[style], first=generation!==null?c.generationWords[generation-1]:pick(pool,'first');const second=pick(pool.filter(x=>x!==first),'second');const given=givenLength===1?first:first+' '+second;
 const courtesyFirst=pick(data.courtesyMotifs.filter(x=>!given.split(' ').includes(x)),'courtesy');const courtesy=courtesyFirst+' '+pick(pool.filter(x=>x!==courtesyFirst&&!given.split(' ').includes(x)),'courtesy2');
 const religious=tradition==='DAO'?pick(data.daoNames,'dao'):tradition==='BUDDHIST'?pick(data.dharmaNames,'dharma'):null;
 const ranks=tradition==='DAO'?['Đạo Nhân','Đạo Trưởng','Cư Sĩ']:tradition==='BUDDHIST'?['Sa Môn','Thiền Sư','Pháp Sư','Cư Sĩ']:[];
 if(religiousRank&&!ranks.includes(religiousRank))throw Error('Danh vị không tương thích truyền thống');
 const title=role?pick(data.roles[role],'role'):null;
 return {version:data.version,seed:String(seed),name:s.name+' '+given,surname:s,givenName:given,courtesyName:courtesy,clan:c,origin:p,region,generation,generationWord:generation!==null?first:null,tradition,dharmaName:tradition==='BUDDHIST'?religious:null,daoName:tradition==='DAO'?religious:null,religiousTitle:religiousRank?religious+' '+religiousRank:null,roleTitle:title,displayTitle:title?s.name+' '+title:null,provenance:'fictional_candidate'};
}
// Fictional world context, independent of historical calendar canon. Stable named slots.
function characterContext(v={}){
 const {seed=42,worldYear=618,minAge=18,maxAge=75,gender='auto'}=v;
 if(!['string','number'].includes(typeof seed)||String(seed).length>128||!Number.isInteger(worldYear)||worldYear<101||worldYear>9999||!Number.isInteger(minAge)||!Number.isInteger(maxAge)||minAge<1||maxAge>100||minAge>maxAge||!['auto','nam','nu'].includes(gender))throw Error('Bối cảnh sinh nhân vật không hợp lệ');
 const pick=(n,slot)=>crypto.createHash('sha256').update(JSON.stringify(['ALE_CONTEXT_V1',String(seed),worldYear,minAge,maxAge,slot])).digest().readUInt32BE(0)%n;
 const age=minAge+pick(maxAge-minAge+1,'age'),year=worldYear-age,month=1+pick(12,'month'),day=1+pick(28,'day');
 const birthDate=[String(year).padStart(4,'0'),String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
 const createdAtUtc=String(worldYear).padStart(4,'0')+'-12-31T00:00:00.000Z';
 return {version:'ALE_CONTEXT_V1',seed:String(seed),worldYear,age,birthDate,createdAtUtc,gender:gender==='auto'?['nam','nu'][pick(2,'gender')]:gender};
}
module.exports={registry,generate,characterContext};
