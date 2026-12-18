(function(g){'use strict';
// Synthetic, session-only fighters. No destiny seals or persisted progression.
function generate({count=20,minLevel=1,maxLevel=120,seed=1,mode="random",school=""}={}){
 if(!["random","specialist"].includes(mode))throw Error("Chế độ tạo không hợp lệ");
 if(!Number.isInteger(count)||count<1||count>500||!Number.isInteger(minLevel)||!Number.isInteger(maxLevel)||minLevel<1||maxLevel>120||minLevel>maxLevel||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Số lượng 1–500, Level 1–120, seed uint32');
 let rng=seed>>>0;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;},integer=(a,b)=>a+Math.floor(random()*(b-a+1)),pick=a=>a[integer(0,a.length-1)];
 const C=g.TBMind.config,sects=Object.keys(C.affiliation.sects).filter(k=>C.affiliation.sects[k].group==='Bát Môn'),paths=Object.keys(C.affiliation.paths),out=[];
 if(school&&!sects.includes(school))throw Error("Môn phái thử không hợp lệ");
 for(let i=0;i<count;i++){
 const level=count===1?integer(minLevel,maxLevel):i===0?minLevel:i===count-1?maxLevel:Math.round(minLevel+(maxLevel-minLevel)*(i+(random()-.5)*.9)/(count-1));
 const matrix=Array.from({length:4},()=>Array.from({length:4},()=>integer(1,9))),gender=pick(['nam','nu']),a=g.TienThienEngine.calculateCharacterAstro(integer(1,28),integer(1,12),integer(1970,2010),gender,matrix),mind=g.TBMind.fresh();mind.level=level;mind.path=pick(paths);mind.pathRank=integer(0,Math.floor(level/4));mind.sect=level>=5?pick(sects):'';mind.sectRank=mind.sect?integer(0,Math.floor(level/4)):0;
 let preferred=integer(0,7);
 if(mode==='specialist'&&level>=5){const candidates=g.TTKMSkills.skills.filter(k=>k.rank===12&&sects.includes(k.sectProposed)&&(!school||k.sectProposed===school));const score=k=>a.pointMap[k.element]+.35*a.pointMap[k.requirements.supportElement];const high=Math.max(...candidates.map(score));const tied=candidates.filter(k=>score(k)===high);const best=tied.length?pick(tied):null;if(best){mind.sect=best.sectProposed;mind.sectRank=Math.min(30,Math.floor(level/4));preferred=best.requirements.meridianIndex;mind.points[preferred]=Math.min(30,level-1);}}
 const weights=Array.from({length:8},(_,j)=>random()+.15+(j===preferred?2:0));
 for(let p=mind.points.reduce((a,b)=>a+b,0);p<level-1;p++){const available=weights.map((w,j)=>mind.points[j]<30?w:0);let r=random()*available.reduce((s,v)=>s+v,0);let j=available.findIndex(w=>(r-=w)<0);if(j<0)j=available.findIndex(w=>w>0);mind.points[j]++;}
 const cultivationLevel=integer(0,Math.floor(level/2)),tuViMax=Math.max(g.TBTuVi.levelTarget(level),cultivationLevel?g.TBTuVi.req(cultivationLevel):100),elements=g.TBMind.elements(mind,a.pointMap),base=Object.fromEntries(a.octagonVertices.map(v=>[v.key,v.value])),growth=g.TBCultivation.simulate(base,cultivationLevel,a.pointMap,elements.add),stats=g.TTKMRuntimeStats.convert(growth.stats,elements.effective),basis={elements,tuVi:{max:tuViMax}},eligible=g.TTKMSkills.inspect({mind,learnedSkills:[]},basis).filter(k=>k.eligible),skills=eligible.filter(()=>mode==='specialist'||random()<.8).map(k=>({...k,learned:true,usable:true}));
 out.push({id:`trial-pool-${seed}-${i+1}`,name:`Thí Luyện ${String(i+1).padStart(3,'0')} · ${mind.sect||'Tán tu'}`,level,cultivationLevel,stats,effects:g.TTKMEffects.aggregate({cultivationLevel}),batDo:growth.stats,elements:elements.effective,skills,synthetic:true,seed,mode,eligibleSkills:eligible.length,tuViMax,points:mind.points,sect:mind.sect,sectRank:mind.sectRank,path:mind.path,pathRank:mind.pathRank,gender,matrix});
 }
 return out;
}
g.TTKMTrialPool=Object.freeze({generate});
})(globalThis);
