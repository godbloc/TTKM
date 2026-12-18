(function(g){'use strict';
const fields=Object.freeze({power:[0,20],hpCostRate:[0,.25],mpCost:[0,100000],spCost:[0,100000],physicalWeight:[0,1],cooldown:[0,30],penetration:[0,1],guard:[0,.95],evade:[0,1],mpRecoveryRate:[0,1],spRecoveryRate:[0,1],criticalBonus:[0,1],accuracyBonus:[0,1]});
const top=['power','hpCostRate','mpCost','spCost','physicalWeight'];
function values(k){return Object.fromEntries(Object.keys(fields).map(f=>[f,top.includes(f)?k[f]:k.combat[f]]));}
function validate(overrides){if(!overrides||typeof overrides!=='object'||Array.isArray(overrides))throw Error('Profile không hợp lệ');const ids=new Set(g.TTKMSkillRegistry.map(k=>k.id));const out={};for(const [id,row] of Object.entries(overrides)){if(!ids.has(id)||!row||typeof row!=='object'||Array.isArray(row))throw Error('ID / dữ liệu chiêu không hợp lệ: '+id);const v={};for(const [f,x] of Object.entries(row)){if(!Object.hasOwn(fields,f)||typeof x!=='number'||!Number.isFinite(x)||x<fields[f][0]||x>fields[f][1]||(['cooldown','mpCost','spCost'].includes(f)&&!Number.isInteger(x)))throw Error(id+' · '+f+' ngoài phạm vi');v[f]=x;}out[id]=v;}return out;}
function apply(k,overrides){const v=overrides[k.id]||{},a={...k,combat:{...k.combat}};for(const [f,x] of Object.entries(v)){if(top.includes(f))a[f]=x;else a.combat[f]=x;}a.elementalWeight=1-a.physicalWeight;return a;}
function roster(overrides={}){const v=validate(overrides);return g.TTKMSkillRegistry.map(k=>apply(k,v));}
function fighter(f,overrides={}){const v=validate(overrides);return {...f,skills:(f.skills||[]).map(k=>apply(k,v))};}
g.TTKMSkillProfiles=Object.freeze({fields,values,validate,apply,roster,fighter});})(globalThis);
