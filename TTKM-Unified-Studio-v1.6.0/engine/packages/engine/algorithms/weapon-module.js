(function(g){
'use strict';
if(!g.TTKM_WEAPONS && typeof require!=="undefined")require("./weapons-data.js");
const VERSION='4.1', weapons=g.TTKM_WEAPONS;
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
function valid(v,name,min=0,max=100){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new RangeError(name+' ngoài khoảng '+min+'..'+max);return v;}
function rank(score){
 valid(score,'score');
 const row=score>=85?['S',85,100,100,100,3,.8]:score>=70?['A',70,85,85,100,2,.92]:score>=50?['B',50,70,65,85,1,1]:score>=30?['D',30,50,45,65,0,1.2]:['F',0,30,25,45,0,1.45];
 const [r,lo,hi,start,end,latentTier,omega]=row;
 const mobilizationPct=r==='S'?100:Math.min(end-1,Math.floor(start+(end-start)*(score-lo)/(hi-lo)+1e-10));
 return {rank:r,mobilizationPct,eta:mobilizationPct/100,latentTier,omega};
}
function normalize(x,b){valid(x,'point',0,120);return 100*x/(x+b);}
function fromAstro(a){const c=Object.fromEntries(a.combatSystem.attributes.map(v=>[v.key,v.score]));const s=Object.fromEntries(a.octagonVertices.map(v=>[v.key,v.value]));return {S:normalize(c.PWR,24),A:normalize(c.SPD,24),R:normalize(c.WPN,24),E:.4*normalize(s.VIT,15)+.35*normalize(s.SP,15)+.25*normalize(s.MP,15)};}
// Provisional qi model, not a traditional or approved formula. Missing components contribute neutral, not fabricated data.
function qiFromAstro(a,w,meridianMatch=null){
 if(w.route!=='aptitude')throw new Error('Ngoại khí không dùng Psi');
 if(!w.elements||!w.trigrams)return {value:1,status:'missing_mapping',elementTerm:null,trigramTerm:null,meridianTerm:null};
 const e=w.elements, p=(.7*a.pointMap[e[0]]+.3*a.pointMap[e[1]])/120;
 const elementTerm=clamp((p-.2)/.2,-1,1);
 const q=[a.thienMach.trigram,a.cungBanMenh.trigram];
 const trigramTerm=q.some(x=>w.trigrams.includes(x))?1:0;
 const meridianTerm=meridianMatch===null?null:2*valid(meridianMatch,'meridianMatch',0,1)-1;
 return {value:1+.15*elementTerm+.05*trigramTerm+.05*(meridianTerm??0),status:meridianTerm===null?'provisional_no_meridians':'provisional',elementTerm,trigramTerm,meridianTerm};
}
function dot(values,weights){return Number(values.reduce((s,v,i)=>s+v*weights[i],0).toFixed(12));}
function calcAptitude(stats,w,psi=1){if(w.route!=='aptitude')throw new Error('Sai luồng thiên tư');const vals=['S','A','R','E'].map(k=>valid(stats[k],k));valid(psi,'Psi',0,3);const raw=dot(vals,w.aptWeights);const score=clamp(raw*psi);return {raw,psi,score,...rank(score)};}
function calcPhysique(stats,w){if(w.route!=='physique')throw new Error('Sai luồng thể phách');const vals=['force','endurance','compat'].map(k=>valid(stats[k],k));const score=clamp(dot(vals,w.physWeights));return {score,...rank(score)};}
// Inner-matrix / HP-MP physique. Points are innate growth points, not current combat resources.
function physiqueFromAstro(a){
 const [[x,y],[z,t]]=a.matrix2x2;
 const cells=[x,y,z,t].map((v,i)=>valid(v,'matrix2x2['+i+']',0,9));
 const sum=cells.reduce((u,v)=>u+v,0);
 const balance=(diff)=>sum?1-Math.abs(diff)/sum:0;
 const rows=balance(x+y-z-t),columns=balance(x+z-y-t),diagonals=balance(x+t-y-z);
 const matrixBalance=(rows+columns+diagonals)/3;
 const stats=Object.fromEntries(a.octagonVertices.map(v=>[v.key,v.value]));
 const hp=valid(stats.HP,'HP',0,120),mp=valid(stats.MP,'MP',0,120),total=hp+mp;
 const resourceBalance=total?1-Math.abs(hp-mp)/total:0;
 const harmonic=total?2*hp*mp/total:0;
 const hpCapacity=clamp(hp/24*100),jointCapacity=clamp(harmonic/24*100);
 const supply=Math.min(1,total/30);
 const physique={force:hpCapacity*(.6+.4*matrixBalance),endurance:jointCapacity*(.7+.3*matrixBalance),compat:100*matrixBalance*resourceBalance*supply};
 return {physique,details:{formulaVersion:'4.1',matrix2x2:[[x,y],[z,t]],rows,columns,diagonals,matrixBalance,hp,mp,resourceBalance,harmonic,hpCapacity,jointCapacity,supply,capacityTarget:24,supplyTarget:30}};
}
function compute(a,{psiOverrides={},meridianMatches={}}={}){const aptitude=fromAstro(a);const {physique,details:physiqueDetails}=physiqueFromAstro(a);return {version:VERSION,aptitude,physique,physiqueDetails,physiqueSource:'inner_matrix_hp_mp',scoreUnit:'0..100',weapons:weapons.map(w=>{let r,qi=null;if(w.route==='aptitude'){qi=qiFromAstro(a,w,meridianMatches[w.id]??null);if(Object.prototype.hasOwnProperty.call(psiOverrides,w.id))qi={...qi,value:valid(psiOverrides[w.id],'Psi',0,3),status:'manual_override'};r=calcAptitude(aptitude,w,qi.value);}else r=calcPhysique(physique,w);return {id:w.id,name:w.name,group:w.group,route:w.route,...r,qi,latentUnlocked:!w.latent?null:w.latent.slice(0,r.latentTier)};})};}

g.TienThienWeapons={VERSION,weapons,rank,normalize,fromAstro,qiFromAstro,calcAptitude,calcPhysique,physiqueFromAstro,compute};
if(typeof module!=='undefined'&&module.exports)module.exports=g.TienThienWeapons;
})(typeof window!=='undefined'?window:globalThis);
