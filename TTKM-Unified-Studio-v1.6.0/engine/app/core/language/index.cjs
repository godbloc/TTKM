'use strict';
const crypto=require('node:crypto'), lex=require('../../../data/language/lexicon.json');
const grades=['E','D','B','A','S'], elements=['Kim','Mộc','Thủy','Hỏa','Thổ','Vô hành'];
const hash=(...v)=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
function generate({typeId,grade='E',element='Vô hành',effectIds=[],seed='42',mode='RELIC'}={}){
 const suffix=lex.types[String(typeId)]; if(!suffix||!grades.includes(grade)||!elements.includes(element)||!['RELIC','FRESH'].includes(mode)||!Array.isArray(effectIds)||effectIds.length>100||effectIds.some(x=>typeof x!=='string'||!Object.hasOwn(lex.effectGroups,x))||!['string','number'].includes(typeof seed)||String(seed).length>128)throw Error('Tham số Cổ Phong Ngữ Hệ không hợp lệ');
 const ids=[...new Set(effectIds)].sort(), motifs=[...new Set(ids.map(x=>lex.effectGroups[x]))].sort();
 const key=[lex.version,String(typeId),grade,element,ids,String(seed),mode];
 const pick=(group,slot)=>{const arr=lex.groups[group];return {...arr[parseInt(hash(key,slot).slice(0,8),16)%arr.length],group};};
 const tokens=[]; const add=t=>{const existing=tokens.flatMap(x=>x.term.toLowerCase().split(' '));if(!t.term.toLowerCase().split(' ').some(x=>existing.includes(x)))tokens.push(t);};
 // Avoid elemental contradictions in the imagery; nonmatching burn stays a real secondary effect, not the dominant element.
 if(['A','S'].includes(grade)&&mode==='RELIC')add(pick(grade,'rank'));
 add(pick(element,'element'));
 const eligible=motifs.filter(m=>m!=='BURN'||element==='Hỏa'||element==='Vô hành');
 if(eligible.length&&grade!=='E'){const m=eligible[parseInt(hash(key,'motif').slice(0,8),16)%eligible.length];add(pick(m,'effect'));}
 if(grade==='B'&&tokens.length===1&&element==='Vô hành')add(pick('B','rank'));
 if(grade==='E'||grade==='D')tokens.splice(grade==='E'?1:2);
 return {name:[...tokens.map(t=>t.term),suffix].join(' '),version:lex.version,typeId:Number(typeId),grade,element,effectIds:ids,seed:String(seed),mode,tokens, suffix};
}
function forWeapon(w,plan){const q=w.qi||[],max=Math.max(0,...q);const element=max>0&&q.filter(x=>x===max).length===1?elements[q.indexOf(max)]:'Vô hành';const effects=plan?.groups?.flatMap(g=>g.package.effects.filter(e=>e.id===g.rows[0].effectId).flatMap(e=>e.operations.map(o=>o.status||o.type)))||[];const ids=(effects.length?effects:(w.seal?.effects||[]).map(e=>e.id)).filter(x=>Object.hasOwn(lex.effectGroups,x));const grade=plan?.grade|| (w.origin?.mode==='RELIC'?require('../addons/forge-combat.cjs').gradeFor(w.origin.initialMatrixScores):grades[Math.min(4,Math.floor(w.quality/20))]);return generate({typeId:w.typeId,grade,element,effectIds:ids,seed:w.id,mode:w.origin?.mode||'FRESH'});}
function nameEntity(input={}){
 const {domain='WEAPON',subtype,grade='E',element='Vô hành',effectIds=[],seed='42',mode='RELIC',theme='',surname=''}=input;
 if(domain==='CHARACTER'&&input.identity)return {...require('./identity.cjs').generate(input.identity),domain};
 if(domain==='WEAPON')return {...generate(input),domain};
 const spec=Object.hasOwn(lex.domains,domain)&&lex.domains[domain];
 if(!spec||!grades.includes(grade)||!elements.includes(element)||!Array.isArray(effectIds)||effectIds.length>100||effectIds.some(x=>typeof x!=='string'||!Object.hasOwn(lex.effectGroups,x))||!['string','number'].includes(typeof seed)||String(seed).length>128||typeof theme!=='string'||(theme&&!['virtue','landscape','movement','mystic','creature','material'].includes(theme))||typeof surname!=='string'||(surname&&!lex.groups.surname.some(x=>x.term===surname)))throw Error('Tham số ALE không hợp lệ');
 const sub=subtype??spec.subtypes[0];if(!spec.subtypes.includes(sub))throw Error('Chủng danh không hợp lệ');
 const ids=[...new Set(effectIds)].sort(), key=[lex.version,domain,sub,grade,element,ids,String(seed),theme,surname];
 const pick=(group,slot)=>{const a=lex.groups[group];return {...a[parseInt(hash(key,slot).slice(0,8),16)%a.length],group};};
 const tokens=[];const add=t=>{if(!t.term.toLowerCase().split(' ').some(w=>tokens.flatMap(x=>x.term.toLowerCase().split(' ')).includes(w)))tokens.push(t);};
 let suffix=sub;
 if(domain==='CHARACTER'&&sub==='Danh tính'){add(surname?{...lex.groups.surname.find(x=>x.term===surname),group:'surname'}:pick('surname','surname'));add(pick('person','given'));suffix='';}
 else if(domain==='CHARACTER'){add(pick(theme||'virtue','title'));suffix=sub==='Đạo hiệu'?'Chân Nhân':'Cư Sĩ';}
 else {const preferred={PLACE:'landscape',SECT:'virtue',SKILL:'movement',EFFECT:'mystic',CULTIVATION:'virtue',FORMATION:'mystic',TALISMAN:'mystic',ITEM:'material',REALM:'landscape',BEAST:'creature'}[domain]; const motif=ids.map(x=>lex.effectGroups[x]).filter(m=>m!=='BURN'||element==='Hỏa'||element==='Vô hành');
 if(domain==='BEAST'){if(element!=='Vô hành')add(pick(element,'element'));add(pick('creature','creature'));}
 else if(domain==='PLACE'){add(pick(theme||preferred,'place'));}
 else {if(['A','S'].includes(grade))add(pick(grade,'rank'));if(element!=='Vô hành')add(pick(element,'element'));if(motif.length)add(pick(motif[parseInt(hash(key,'motif').slice(0,8),16)%motif.length],'effect'));else add(pick(theme||preferred,'theme'));}
 }
 return {domain,subtype:sub,name:[...tokens.map(t=>t.term),suffix].filter(Boolean).join(' '),version:lex.version,grade,element,effectIds:ids,seed:String(seed),tokens,suffix};
}
module.exports={identity:require('./identity.cjs'),generate,forWeapon,nameEntity,registry:()=>structuredClone(lex)};
