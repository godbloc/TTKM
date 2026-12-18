'use strict';
const createRuntime=require('./runtime.cjs');
const crypto=require('node:crypto');
const manifest=require('./manifest.json');
const allowed=Object.freeze(['calculate','masters','snapshot','destinyPreview','createCharacter','validateProfile','spiritAction','entryContext','journey','entryResponses','koanResolve','hiddenForms','koanInspect','cultivationEffects','cultivationEffectRegistry','celestialRegistry','celestialInspect','recoverSimulator','sudden','validateSkillProfile','skillRegistry','trialPool','skillTransition','skillInspect','trial','resolveElementalDamage','resolveElementalHit','huyenResonance','cancelHuyen','claimHuyen']);
function execute(name,args=[],context={}){
 if(!allowed.includes(name)||!Array.isArray(args))throw Error('Invalid function or arguments');
 const {now,seed=1,id}=context;
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now)))throw Error('Explicit clock required');
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid seed');
 if(name==='createCharacter'&&(typeof id!=='string'||!id||id.length>100))throw Error('Explicit character id required');
 const input=JSON.parse(JSON.stringify(args));
 if(name==='trial'&&input[2]?.addonHook)throw Error('Addon hooks belong to host adapter');
 let x=seed>>>0;const random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};
 const runtime=createRuntime({engineHash:manifest.legacyEngineHash,now,random,uuid:()=>id});
 return JSON.parse(JSON.stringify(runtime[name](...input)));
}
module.exports=Object.freeze({execute,functions:allowed,manifest});
